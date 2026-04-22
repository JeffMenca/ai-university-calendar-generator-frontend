export interface Student {
  id: number;
  carnet: string;
  name: string;
  careerId: number;
  careerName?: string;
  pensumId: number;
  pensumName?: string;
  entryYear: number;
  email?: string;
  createdAt: string;
}

export interface CreateStudentDto {
  carnet: string;
  name: string;
  careerId: number;
  pensumId: number;
  entryYear: number;
  email?: string;
}

export interface AddRecordDto {
  courseId: number;
  semesterTaken: string;
  grade: number | null;
  passed: boolean;
  isVacationSchool: boolean;
}

export interface AcademicRecord {
  id: number;
  studentId: number;
  courseId: number;
  courseCode?: string;
  courseName?: string;
  semesterTaken: string;
  grade: number | null;
  passed: boolean;
  isVacationSchool: boolean;
  attemptNumber: number;
  createdAt: string;
}

export interface RepetitionSummary {
  courseId: number;
  courseName: string;
  courseCode: string;
  regularAttempts: number;
  vacationAttempts: number;
  regularLimitReached: boolean;
  vacationLimitReached: boolean;
  lastGrade: number | null;
  passed: boolean;
}
