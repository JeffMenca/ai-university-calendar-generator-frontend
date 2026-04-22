import { apiClient } from "./api.client";
import type {
  DashboardPayload,
  ProgressData,
  AveragesData,
  HardestCourse,
  SemesterBreakdown,
} from "@/types/analytics";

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

export const analyticsService = {
  getDashboard(studentId: number): Promise<DashboardPayload> {
    return apiClient.get(`/v2/analytics/${studentId}/dashboard`).then((r) => {
      // Real API shape: { wonLost: {...}, progress: {...}, averages, hardestCourses, semesterBreakdown }
      // ProgressData type expects coursesWonTotal/coursesLostTotal/approvalRate
      // which are actually in wonLost, not in progress.
      const raw = r.data as Record<string, unknown>;
      const wonLost = (raw.wonLost ?? {}) as Record<string, unknown>;
      const progress = (raw.progress ?? {}) as Record<string, unknown>;

      return {
        progress: {
          creditsAccumulated: (progress.creditsAccumulated ?? 0) as number,
          creditsRemaining: (progress.creditsRemaining ?? 0) as number,
          totalCredits: (progress.totalCredits ?? 0) as number,
          progressPercent: (progress.progressPercent ?? 0) as number,
          coursesWonTotal: (wonLost.totalWon ?? 0) as number,
          coursesLostTotal: (wonLost.totalLost ?? 0) as number,
          approvalRate: (wonLost.approvalRate ?? 0) as number,
        } as ProgressData,
        averages: (raw.averages ?? {
          generalAverage: 0,
          cleanAverage: 0,
        }) as AveragesData,
        semesterBreakdown: (
          (raw.semesterBreakdown ?? []) as Array<Record<string, unknown>>
        ).map((s) => ({
          semester: String(s.semesterTaken ?? s.semester ?? ""),
          coursesWon: (s.won ?? s.coursesWon ?? 0) as number,
          coursesLost: (s.lost ?? s.coursesLost ?? 0) as number,
          creditsEarned: (s.creditsEarned ?? 0) as number,
        })) as SemesterBreakdown[],
        hardestCourses: (
          (raw.hardestCourses ?? []) as Array<Record<string, unknown>>
        ).map(
          (c): HardestCourse => ({
            courseId: c.courseId as number,
            courseCode: c.courseCode as string,
            courseName: c.courseName as string,
            totalAttempts: c.totalAttempts as number,
            bestGrade:
              c.bestGrade !== null && c.bestGrade !== undefined
                ? Number(c.bestGrade)
                : null,
            worstGrade:
              c.worstGrade !== null && c.worstGrade !== undefined
                ? Number(c.worstGrade)
                : null,
            passed: c.passed as boolean,
          }),
        ),
        repetitionAlerts: [],
      } as DashboardPayload;
    });
  },

  getProgress(studentId: number): Promise<ProgressData> {
    return apiClient
      .get(`/v2/analytics/${studentId}/progress`)
      .then((r) => unwrapData<ProgressData>(r.data));
  },

  getAverages(studentId: number): Promise<AveragesData> {
    return apiClient
      .get(`/v2/analytics/${studentId}/averages`)
      .then((r) => unwrapData<AveragesData>(r.data));
  },

  getHardestCourses(studentId: number, limit = 10): Promise<HardestCourse[]> {
    return apiClient
      .get(`/v2/analytics/${studentId}/hardest`, { params: { limit } })
      .then((r) => unwrapList<HardestCourse>(r.data));
  },

  getSemesterBreakdown(studentId: number): Promise<SemesterBreakdown[]> {
    return apiClient
      .get(`/v2/analytics/${studentId}/semester-breakdown`)
      .then((r) => unwrapList<SemesterBreakdown>(r.data));
  },
};
