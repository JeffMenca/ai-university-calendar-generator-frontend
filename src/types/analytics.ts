import type { RepetitionSummary } from "./student";

export interface DashboardPayload {
  progress: ProgressData;
  averages: AveragesData;
  semesterBreakdown: SemesterBreakdown[];
  hardestCourses: HardestCourse[];
  repetitionAlerts: RepetitionSummary[];
}

export interface ProgressData {
  creditsAccumulated: number;
  creditsRemaining: number;
  totalCredits: number;
  progressPercent: number;
  coursesWonTotal: number;
  coursesLostTotal: number;
  approvalRate: number;
}

export interface AveragesData {
  generalAverage: number | null;
  cleanAverage: number | null;
}

export interface SemesterBreakdown {
  semester: string;
  coursesWon: number;
  coursesLost: number;
  creditsEarned: number;
}

export interface HardestCourse {
  courseId: number;
  courseCode: string;
  courseName: string;
  totalAttempts: number;
  bestGrade: number | null;
  worstGrade: number | null;
  passed: boolean;
}
