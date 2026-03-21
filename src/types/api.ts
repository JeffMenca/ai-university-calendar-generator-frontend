// Standard API response wrappers and error types

export interface ApiResponse<T> {
  data: T;
  message: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
}

export interface AboutInfo {
  projectName: string;
  course: string;
  semester: string;
  year: number;
  professor: string;
  students: string[];
  version: string;
}

export interface ShiftConfig {
  afternoonStartTime: string;
  timeslotDurationMinutes: number;
  morningStartTime: string;
  morningEndTime: string;
  afternoonEndTime: string;
}

export interface ExecutionStats {
  executionTimeMs: number;
  totalGenerations: number;
  conflictLogs: ConflictLog[];
  consecutiveSchedulingPercent: number;
  peakMemoryMb: number;
  bestFitness: number;
}

export interface ConflictLog {
  type:
    | "PROFESSOR_OVERLAP"
    | "SEMESTER_OVERLAP"
    | "ROOM_UNAVAILABLE"
    | "TIME_RESTRICTION";
  message: string;
  relatedGeneId?: number;
}

export interface ExecutionHistoryEntry {
  id: number;
  runAt: string; // ISO date string
  totalGenerations: number;
  bestFitness: number;
  executionTimeMs: number;
  peakMemoryMb: number;
  conflictCount: number;
  consecutiveSchedulingPercent: number;
  selectionMethod: string;
  crossoverMethod: string;
  mutationMethod: string;
}

export interface ScheduleMatrixFilter {
  year?: number;
  semester?: number;
  careerId?: number;
  type?: "courses" | "labs" | "both";
  dayOfWeek?: number; // 1 = Monday … 6 = Saturday
}

export interface ManualOverrideSlot {
  roomId: number;
  dayOfWeek: number;
  startTime: string;
}

export interface ManualOverrideWarning {
  type:
    | "professor_overlap"
    | "semester_overlap"
    | "room_unavailable"
    | "time_restriction";
  description: string;
}
