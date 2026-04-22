export type CourseState = "passed" | "available" | "blocked" | "failed";

export interface Pensum {
  id: number;
  careerId: number;
  careerName?: string;
  name: string;
  totalCredits: number;
  year: number;
  isActive: boolean;
}

export interface PensumCourse {
  id: number;
  courseId: number;
  courseCode: string;
  courseName: string;
  semester: number;
  credits: number;
  isMandatory: boolean;
  prerequisites: number[];
}

export interface PensumVisualization {
  pensumId: number;
  pensumName: string;
  totalCredits: number;
  creditsAccumulated: number;
  progressPercent: number;
  semesters: PensumSemester[];
}

export interface PensumSemester {
  semester: number;
  courses: PensumCourseWithState[];
}

export interface PensumCourseWithState extends PensumCourse {
  state: CourseState;
  grade?: number;
  attemptCount?: number;
}

export interface PrerequisiteEdge {
  fromCourseId: number;
  toCourseId: number;
}

export interface PensumDetail {
  id: number;
  careerId: number;
  name: string;
  totalCredits: number;
  year: number;
  isActive: boolean;
  courses: PensumCourse[];
  prerequisites: Array<{
    id: number;
    pensumCourseId: number;
    prerequisiteCourseId: number;
    minCreditsRequired: number;
    course: { id: number; code: string; name: string };
    prerequisiteCourse: { id: number; code: string; name: string };
  }>;
}
