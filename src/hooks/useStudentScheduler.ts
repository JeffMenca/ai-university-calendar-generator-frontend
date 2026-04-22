"use client";

import { useEffect, useReducer, useCallback, useRef } from "react";
import {
  getSocket,
  connectSocket,
  connectSocketWithStudent,
} from "@/services/socket.client";
import { studentSchedulerService } from "@/services/student-scheduler.service";
import { STUDENT_SCHEDULE_EVENTS } from "@/types/notification";
import type {
  StudentSchedulerState,
  StudentGAProgressPayload,
  StudentFitnessDataPoint,
  GenerationResult,
  CoursePreference,
} from "@/types/student-schedule";

const POLL_INTERVAL_MS = 400;
// Minimum ms the "generating" animation is shown before revealing results.
const MIN_DISPLAY_MS = 3500;

type SchedulerAction =
  | { type: "START_GENERATING" }
  | { type: "PROGRESS"; payload: StudentGAProgressPayload }
  | {
      type: "COMPLETED";
      payload: {
        scheduleId: number;
        fitness: number;
        totalGenerations: number;
        elapsedMs: number;
        coursesIncluded: number;
      };
    }
  | { type: "SET_RESULT"; result: GenerationResult }
  | { type: "ERROR"; message: string; code?: string }
  | { type: "RESET" };

const initialState: StudentSchedulerState = {
  status: "idle",
  progress: null,
  history: [],
  result: null,
  errorMessage: null,
  errorCode: null,
};

function schedulerReducer(
  state: StudentSchedulerState,
  action: SchedulerAction,
): StudentSchedulerState {
  switch (action.type) {
    case "START_GENERATING":
      return { ...initialState, status: "generating" };
    case "PROGRESS":
      return {
        ...state,
        status: "generating",
        progress: action.payload,
        history: [...state.history, action.payload],
      };
    case "COMPLETED":
      return {
        ...state,
        status: "completed",
        progress: state.progress
          ? {
              ...state.progress,
              bestFitness: action.payload.fitness,
              currentGeneration: action.payload.totalGenerations,
              elapsedMs: action.payload.elapsedMs,
            }
          : state.progress,
      };
    case "SET_RESULT":
      return {
        ...state,
        status: "completed",
        result: action.result,
      };
    case "ERROR":
      return {
        ...state,
        status: "error",
        errorMessage: action.message,
        errorCode: action.code ?? null,
      };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export function useStudentScheduler() {
  const [state, dispatch] = useReducer(schedulerReducer, initialState);
  const mountedRef = useRef(true);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastGenRef = useRef(-1);
  const generationStartRef = useRef(0);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connectSocket();
    const socket = getSocket();

    socket.on(
      STUDENT_SCHEDULE_EVENTS.PROGRESS,
      (payload: StudentGAProgressPayload) => {
        if (!mountedRef.current) return;
        if (payload.currentGeneration > lastGenRef.current) {
          lastGenRef.current = payload.currentGeneration;
          dispatch({ type: "PROGRESS", payload });
        }
      },
    );

    socket.on(
      STUDENT_SCHEDULE_EVENTS.COMPLETED,
      (payload: {
        studentId: number;
        scheduleId: number;
        fitness: number;
        totalGenerations: number;
        totalCourses: number;
        totalCredits: number;
        elapsedMs: number;
      }) => {
        if (!mountedRef.current) return;
        stopPolling();
        dispatch({
          type: "COMPLETED",
          payload: {
            scheduleId: payload.scheduleId,
            fitness: payload.fitness,
            totalGenerations: payload.totalGenerations,
            elapsedMs: payload.elapsedMs,
            coursesIncluded: payload.totalCourses,
          },
        });
        // Fetch the full schedule, then wait until MIN_DISPLAY_MS has elapsed
        void studentSchedulerService
          .getScheduleById(payload.scheduleId)
          .then((schedule) => {
            if (!mountedRef.current) return;
            const elapsed = Date.now() - generationStartRef.current;
            const delay = Math.max(0, MIN_DISPLAY_MS - elapsed);
            setTimeout(() => {
              if (!mountedRef.current) return;
              dispatch({
                type: "SET_RESULT",
                result: {
                  schedule,
                  fitness: payload.fitness,
                  totalCourses: payload.totalCourses,
                  totalCredits: 0,
                  totalGenerations: payload.totalGenerations,
                  elapsedMs: payload.elapsedMs,
                  warnings: [],
                },
              });
            }, delay);
          });
      },
    );

    socket.on(
      STUDENT_SCHEDULE_EVENTS.ERROR,
      (payload: { studentId: number; message: string; code: string }) => {
        if (!mountedRef.current) return;
        stopPolling();
        dispatch({
          type: "ERROR",
          message: payload.message,
          code: payload.code,
        });
      },
    );

    return () => {
      mountedRef.current = false;
      stopPolling();
      socket.off(STUDENT_SCHEDULE_EVENTS.PROGRESS);
      socket.off(STUDENT_SCHEDULE_EVENTS.COMPLETED);
      socket.off(STUDENT_SCHEDULE_EVENTS.ERROR);
    };
  }, [stopPolling]);

  // Tracks how many schedules existed before the current generation run.
  // Used by the polling fallback to detect when a new one appears.
  const initialScheduleCountRef = useRef(0);

  const generateSchedule = useCallback(
    async (
      studentId: number,
      courses: CoursePreference[],
      semester?: string,
      maxGenerations?: number,
      populationSize?: number,
    ) => {
      lastGenRef.current = -1;
      generationStartRef.current = Date.now();
      dispatch({ type: "START_GENERATING" });

      // Snapshot the current schedule count so the poll fallback can detect
      // when a new schedule is saved (covers missed WebSocket events).
      try {
        const existing =
          await studentSchedulerService.getStudentSchedules(studentId);
        initialScheduleCountRef.current = existing.length;
      } catch {
        initialScheduleCountRef.current = 0;
      }

      // Connect with studentId and WAIT until the socket is actually in the
      // student room before posting — eliminates the event-miss race condition.
      await connectSocketWithStudent(studentId);

      // Polling fallback: mirrors the GA dashboard pattern.
      // Every 2 s, check if a new schedule appeared in the DB.
      // This catches completions when the WebSocket event is still missed.
      const pollStart = Date.now();
      const POLL_TIMEOUT_MS = 120_000;
      stopPolling();
      pollTimerRef.current = setInterval(() => {
        if (!mountedRef.current) {
          stopPolling();
          return;
        }
        if (Date.now() - pollStart > POLL_TIMEOUT_MS) {
          stopPolling();
          dispatch({
            type: "ERROR",
            message: "Tiempo de espera agotado. Intenta de nuevo.",
          });
          return;
        }
        void studentSchedulerService
          .getStudentSchedules(studentId)
          .then((schedules) => {
            if (!mountedRef.current) return;
            if (schedules.length > initialScheduleCountRef.current) {
              stopPolling();
              const newest = schedules[0];
              const elapsed = Date.now() - generationStartRef.current;
              const delay = Math.max(0, MIN_DISPLAY_MS - elapsed);
              setTimeout(() => {
                if (!mountedRef.current) return;
                dispatch({
                  type: "SET_RESULT",
                  result: {
                    schedule: newest,
                    fitness: newest.fitness,
                    totalCourses: newest.courses.length,
                    totalCredits: newest.courses.reduce(
                      (sum, c) => sum + (c.duration ?? 0),
                      0,
                    ),
                    totalGenerations: 0,
                    elapsedMs: 0,
                    warnings: [],
                  },
                });
              }, delay);
            }
          })
          .catch(() => {
            // Ignore transient poll errors
          });
      }, 2000);

      try {
        await studentSchedulerService.generateSchedule({
          studentId,
          courses,
          semester,
          maxGenerations,
          populationSize,
        });
      } catch (err) {
        stopPolling();
        const message =
          err instanceof Error
            ? err.message
            : "Failed to start schedule generation";
        dispatch({ type: "ERROR", message });
      }
    },
    [stopPolling],
  );

  const reset = useCallback(() => {
    stopPolling();
    dispatch({ type: "RESET" });
  }, [stopPolling]);

  const chartData: StudentFitnessDataPoint[] = state.history.map((p) => ({
    generation: p.currentGeneration,
    bestFitness: p.bestFitness,
    memoryUsageMb: p.memoryUsageMb,
    coursesIncluded: p.coursesIncluded,
  }));

  return { state, chartData, generateSchedule, reset };
}
