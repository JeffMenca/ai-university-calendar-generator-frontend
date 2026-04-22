import { apiClient } from "./api.client";
import type {
  CourseState,
  Pensum,
  PensumCourseWithState,
  PensumDetail,
  PensumVisualization,
} from "@/types/pensum";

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

export const pensumService = {
  getPensums(): Promise<Pensum[]> {
    return apiClient.get("/v2/pensum").then((r) => unwrapList<Pensum>(r.data));
  },

  getPensum(pensumId: number): Promise<PensumDetail> {
    return apiClient
      .get(`/v2/pensum/${pensumId}`)
      .then((r) => unwrapData<PensumDetail>(r.data));
  },

  createPensum(data: {
    careerId: number;
    name: string;
    year: number;
    totalCredits: number;
  }): Promise<Pensum> {
    return apiClient
      .post("/v2/pensum", data)
      .then((r) => unwrapData<Pensum>(r.data));
  },

  uploadPensumCsv(file: File): Promise<{
    pensumId: number;
    created: number;
    skipped: number;
    errors: string[];
  }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post("/v2/pensum/upload-csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  uploadPrerequisitesCsv(
    pensumId: number,
    file: File,
  ): Promise<{ created: number; skipped: number; errors: string[] }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post(`/v2/pensum/${pensumId}/upload-prerequisites-csv`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  getPensumVisualization(
    pensumId: number,
    studentId: number,
  ): Promise<PensumVisualization> {
    return apiClient
      .get(`/v2/pensum/${pensumId}/student/${studentId}`)
      .then((r) => {
        // Real API shape: { pensum: {...}, student: {...}, accumulatedCredits, totalCredits, progressPercent, semesters }
        const d = r.data as Record<string, unknown>;
        const pensum = (d.pensum ?? {}) as Record<string, unknown>;
        const rawSemesters =
          (d.semesters as Array<{ semester: number; courses: unknown[] }>) ??
          [];

        return {
          pensumId: pensum.id as number,
          pensumName: pensum.name as string,
          totalCredits: (d.totalCredits ?? pensum.totalCredits ?? 0) as number,
          creditsAccumulated: (d.accumulatedCredits ?? 0) as number,
          progressPercent: (d.progressPercent ?? 0) as number,
          semesters: rawSemesters.map((s) => ({
            semester: s.semester,
            courses: (s.courses ?? []).map((c) => {
              const course = c as Record<string, unknown>;
              const prereqs =
                (course.prerequisites as Array<{ courseId: number }>) ?? [];
              return {
                id: course.courseId as number,
                courseId: course.courseId as number,
                courseCode: course.courseCode as string,
                courseName: course.courseName as string,
                semester: course.semester as number,
                credits: course.credits as number,
                isMandatory: (course.isMandatory ?? false) as boolean,
                prerequisites: prereqs.map((p) => p.courseId),
                state: (course.status as CourseState) ?? "blocked",
                grade:
                  course.grade != null ? (course.grade as number) : undefined,
                attemptCount:
                  typeof course.totalAttempts === "number"
                    ? course.totalAttempts
                    : undefined,
              } as PensumCourseWithState;
            }),
          })),
        } as PensumVisualization;
      });
  },

  updatePensum(
    pensumId: number,
    data: Partial<{ name: string; totalCredits: number; isActive: boolean }>,
  ): Promise<Pensum> {
    return apiClient
      .put(`/v2/pensum/${pensumId}`, data)
      .then((r) => unwrapData<Pensum>(r.data));
  },

  deletePensum(pensumId: number): Promise<void> {
    return apiClient.delete(`/v2/pensum/${pensumId}`).then(() => undefined);
  },
};
