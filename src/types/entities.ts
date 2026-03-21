// Domain entity types that mirror the PostgreSQL schema (see CLAUDE_BACKEND.md §4)

export interface Career {
  id: number;
  name: string;
}

export interface Area {
  id: number;
  name: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  careerId: number;
  areaId: number;
  semester: number;
  section: string;
  isMandatory: boolean;
  morningEligible: boolean;
  afternoonEligible: boolean;
  hasLab: boolean;
  maxSections: number;
  assignedStudents: number;
  enabledForScheduling?: boolean;
}

export interface Professor {
  id: number;
  name: string;
  staffId: string;
  entryTime: string;
  exitTime: string;
  enabledForScheduling?: boolean;
}

export interface Room {
  id: number;
  name: string;
  capacity: number;
  morningEligible: boolean;
  afternoonEligible: boolean;
  labEnabledForTheory: boolean;
  isLab: boolean;
}

export interface ProfessorCourseEligibility {
  professorId: number;
  courseId: number;
  isFixedAssignment: boolean;
  professor?: Professor;
  course?: Course;
}

export interface CourseRoomPreference {
  courseId: number;
  roomId: number;
  isFixedAssignment: boolean;
}

export interface CourseTimePreference {
  courseId: number;
  startTime: string;
  endTime: string;
  isFixed: boolean;
}

export interface SystemConfig {
  id: number;
  key: string;
  value: string;
  description: string;
}

export type EntityType =
  | "careers"
  | "areas"
  | "courses"
  | "professors"
  | "rooms"
  | "professor_course_eligibility";
