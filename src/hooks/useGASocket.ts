"use client";

import { useEffect, useReducer, useCallback, useRef } from "react";
import {
  getSocket,
  connectSocket,
  disconnectSocket,
} from "@/services/socket.client";
import { gaService } from "@/services/ga.service";
import { SOCKET_EVENTS } from "@/types/socket";
import type {
  GAStartDto,
  GAExecutionState,
  FitnessDataPoint,
  GAProgressPayload,
} from "@/types/ga";
import type { GACompletedPayload, GAStoppedPayload } from "@/types/socket";

// Poll GET /api/ga/status this often while running.
// This is the primary live-update mechanism because the backend runs the GA
// synchronously (blocking Node's event loop), which prevents socket.io from
// flushing individual progress events until the GA finishes.
const POLL_INTERVAL_MS = 400;

type GAAction =
  | { type: "START" }
  | { type: "PROGRESS"; payload: GAProgressPayload }
  | { type: "COMPLETED"; payload: GACompletedPayload }
  | { type: "STOPPED"; payload: GAStoppedPayload }
  | { type: "ERROR"; message: string }
  | { type: "RESET" };

const initialState: GAExecutionState = {
  status: "idle",
  progress: null,
  history: [],
  errorMessage: null,
};

function gaReducer(
  state: GAExecutionState,
  action: GAAction,
): GAExecutionState {
  switch (action.type) {
    case "START":
      return { ...initialState, status: "running" };
    case "PROGRESS":
      return {
        ...state,
        status: "running",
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
              bestFitness: action.payload.finalFitness,
              currentGeneration: action.payload.totalGenerations,
              elapsedMs: action.payload.elapsedMs,
            }
          : state.progress,
      };
    case "STOPPED":
      return {
        ...state,
        status: "stopped",
        progress: state.progress
          ? {
              ...state.progress,
              bestFitness: action.payload.bestFitness,
              currentGeneration: action.payload.currentGeneration,
              elapsedMs: action.payload.elapsedMs,
            }
          : state.progress,
      };
    case "ERROR":
      return { ...state, status: "error", errorMessage: action.message };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export function useGASocket() {
  const [state, dispatch] = useReducer(gaReducer, initialState);
  const mountedRef = useRef(true);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Track last seen generation to avoid duplicate history points
  const lastGenRef = useRef(-1);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    lastGenRef.current = -1;
    pollTimerRef.current = setInterval(() => {
      if (!mountedRef.current) {
        stopPolling();
        return;
      }
      void gaService.getStatus().then((res) => {
        if (!mountedRef.current) return;
        if (res.currentGeneration > lastGenRef.current) {
          lastGenRef.current = res.currentGeneration;
          const payload: GAProgressPayload = {
            currentGeneration: res.currentGeneration,
            bestFitness: res.bestFitness,
            memoryUsageMb: 0,
            elapsedMs: 0,
          };
          dispatch({ type: "PROGRESS", payload });
        }
      });
    }, POLL_INTERVAL_MS);
  }, [stopPolling]);

  useEffect(() => {
    mountedRef.current = true;
    connectSocket();
    const socket = getSocket();

    // Keep socket progress listener as a bonus — fires in real-time on backends
    // that don't block the event loop. Deduplicated by lastGenRef.
    socket.on(SOCKET_EVENTS.GA_PROGRESS, (payload) => {
      if (!mountedRef.current) return;
      if (payload.currentGeneration > lastGenRef.current) {
        lastGenRef.current = payload.currentGeneration;
        dispatch({ type: "PROGRESS", payload });
      }
    });

    socket.on(SOCKET_EVENTS.GA_COMPLETED, (payload) => {
      if (mountedRef.current) {
        stopPolling();
        dispatch({ type: "COMPLETED", payload });
      }
    });

    socket.on(SOCKET_EVENTS.GA_ERROR, ({ message }) => {
      if (mountedRef.current) {
        stopPolling();
        dispatch({ type: "ERROR", message });
      }
    });

    socket.on(SOCKET_EVENTS.GA_STOPPED, (payload) => {
      if (mountedRef.current) {
        stopPolling();
        dispatch({ type: "STOPPED", payload });
      }
    });

    return () => {
      mountedRef.current = false;
      stopPolling();
      socket.off(SOCKET_EVENTS.GA_PROGRESS);
      socket.off(SOCKET_EVENTS.GA_COMPLETED);
      socket.off(SOCKET_EVENTS.GA_ERROR);
      socket.off(SOCKET_EVENTS.GA_STOPPED);
    };
  }, [stopPolling]);

  const startGA = useCallback(
    async (dto: GAStartDto) => {
      lastGenRef.current = -1;
      dispatch({ type: "START" });
      connectSocket();
      // Start polling before the HTTP call so we capture progress immediately
      startPolling();
      try {
        await gaService.startGA(dto);
      } catch (err) {
        stopPolling();
        const message =
          err instanceof Error ? err.message : "Failed to start GA";
        dispatch({ type: "ERROR", message });
      }
    },
    [startPolling, stopPolling],
  );

  const stopGA = useCallback(async () => {
    try {
      await gaService.stopGA();
    } catch {
      // state will be updated by the ga-stopped socket event
    }
  }, []);

  const reset = useCallback(() => {
    stopPolling();
    dispatch({ type: "RESET" });
    disconnectSocket();
  }, [stopPolling]);

  const chartData: FitnessDataPoint[] = state.history.map((p) => ({
    generation: p.currentGeneration,
    bestFitness: p.bestFitness,
    memoryUsageMb: p.memoryUsageMb,
  }));

  return { state, chartData, startGA, stopGA, reset };
}
