import { apiClient } from "./api.client";
import type {
  StudentSchedule,
  StudentScheduleCourse,
  AlternativeGroup,
  GenerateScheduleDto,
} from "@/types/student-schedule";

function unwrapData<T>(payload: unknown): T {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as Record<string, unknown>).data as T;
  }
  return payload as T;
}

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  const inner = unwrapData<unknown>(payload);
  if (Array.isArray(inner)) return inner as T[];
  return [];
}

// Map a course entry from the schedule API.
// The API returns a flat shape; nested course/gene objects are supported as fallback.
function mapScheduleCourse(raw: unknown): StudentScheduleCourse {
  const c = raw as Record<string, unknown>;
  // Nested shapes (fallback for future API changes)
  const course = (c.course ?? {}) as Record<string, unknown>;
  const gene = (c.gene ?? {}) as Record<string, unknown>;
  const room = (gene.room ?? {}) as Record<string, unknown>;
  const professor = (gene.professor ?? {}) as Record<string, unknown>;
  return {
    courseId: (c.courseId ?? course.id ?? 0) as number,
    courseCode: (c.courseCode ?? course.code ?? "") as string,
    courseName: (c.courseName ?? course.name ?? "") as string,
    section: (c.section ?? gene.sectionName ?? gene.section ?? "") as string,
    dayOfWeek: (c.dayOfWeek ?? gene.dayOfWeek ?? 0) as number,
    startTime: (c.startTime ?? gene.startTime ?? "") as string,
    duration: (c.durationMinutes ?? c.duration ?? gene.duration ?? 0) as number,
    professorName: (c.professorName ?? professor.name ?? "") as string,
    roomName: (c.roomName ?? room.name ?? "") as string,
    wasUserSelected: (c.wasUserSelected ?? false) as boolean,
  };
}

function mapSchedule(raw: unknown): StudentSchedule {
  const s = raw as Record<string, unknown>;
  const courses = Array.isArray(s.courses)
    ? (s.courses as unknown[]).map(mapScheduleCourse)
    : [];
  return {
    id: s.id as number,
    studentId: s.studentId as number,
    baseScheduleId: s.baseScheduleId as number,
    semester: s.semester as string,
    // API may return fitness as a numeric string — parse to number
    fitness: Number(s.fitness),
    isActive: s.isActive as boolean,
    invalidatedAt: (s.invalidatedAt as string | null) ?? null,
    createdAt: s.createdAt as string,
    courses,
  };
}

export const studentSchedulerService = {
  generateSchedule(
    dto: GenerateScheduleDto,
  ): Promise<{ studentId: number; status: string }> {
    return apiClient
      .post("/v2/student-scheduler/generate", dto)
      .then((r) => r.data);
  },

  getStudentSchedules(studentId: number): Promise<StudentSchedule[]> {
    return apiClient
      .get(`/v2/student-scheduler/${studentId}/schedules`)
      .then((r) => unwrapList<unknown>(r.data).map(mapSchedule));
  },

  getScheduleById(scheduleId: number): Promise<StudentSchedule> {
    return apiClient
      .get(`/v2/student-scheduler/schedules/${scheduleId}`)
      .then((r) => mapSchedule(unwrapData<unknown>(r.data)));
  },

  deleteSchedule(scheduleId: number): Promise<void> {
    return apiClient
      .delete(`/v2/student-scheduler/schedules/${scheduleId}`)
      .then(() => undefined);
  },

  getAlternatives(
    scheduleId: number,
    courseId: number,
  ): Promise<AlternativeGroup> {
    return apiClient
      .get(
        `/v2/student-scheduler/schedules/${scheduleId}/alternatives/${courseId}`,
      )
      .then((r) => unwrapData<AlternativeGroup>(r.data));
  },

  exportSchedulePdf(scheduleId: number): Promise<Blob> {
    return apiClient
      .get(`/v2/student-scheduler/schedules/${scheduleId}/pdf`, {
        responseType: "blob",
      })
      .then((r) => r.data as Blob);
  },
};
