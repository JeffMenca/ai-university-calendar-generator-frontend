export interface AvailableCourse {
  courseId: number;
  courseCode: string;
  courseName: string;
  semester: number;
  credits: number;
  isMandatory: boolean;
  bottleneckScore: number;
  status: "passed" | "available" | "blocked";
  sections?: AvailableSection[];
}

export interface AvailableSection {
  geneId: number;
  section: string;
  dayOfWeek: number;
  startTime: string;
  duration: number;
  professorName: string;
  roomName: string;
}

export interface StudentSchedule {
  id: number;
  studentId: number;
  baseScheduleId: number;
  semester: string;
  fitness: number;
  isActive: boolean;
  invalidatedAt: string | null;
  createdAt: string;
  courses: StudentScheduleCourse[];
}

export interface StudentScheduleCourse {
  courseId: number;
  courseCode: string;
  courseName: string;
  section: string;
  dayOfWeek: number;
  startTime: string;
  duration: number;
  professorName: string;
  roomName: string;
  wasUserSelected: boolean;
}

export interface AlternativeGroup {
  courseId: number;
  courseName: string;
  conflictsWith: number[];
  alternatives: AvailableSection[];
}

export interface GenerationResult {
  schedule: StudentSchedule;
  fitness: number;
  totalCourses: number;
  totalCredits: number;
  totalGenerations: number;
  elapsedMs: number;
  warnings: string[];
}

export interface StudentGAProgressPayload {
  studentId: number;
  currentGeneration: number;
  bestFitness: number;
  memoryUsageMb: number;
  elapsedMs: number;
  coursesIncluded: number;
}

export interface StudentFitnessDataPoint {
  generation: number;
  bestFitness: number;
  memoryUsageMb: number;
  coursesIncluded: number;
}

export type StudentSchedulerStatus =
  | "idle"
  | "selecting"
  | "generating"
  | "completed"
  | "error";

export interface StudentSchedulerState {
  status: StudentSchedulerStatus;
  progress: StudentGAProgressPayload | null;
  history: StudentGAProgressPayload[];
  result: GenerationResult | null;
  errorMessage: string | null;
  errorCode: string | null;
}

export interface CoursePreference {
  courseId: number;
  preferredGeneId?: number;
}

export interface GenerateScheduleDto {
  studentId: number;
  courses: CoursePreference[];
  semester?: string;
  maxGenerations?: number;
  populationSize?: number;
}
