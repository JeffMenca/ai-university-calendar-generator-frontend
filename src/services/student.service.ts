import { apiClient } from "./api.client";
import type {
  Student,
  CreateStudentDto,
  AcademicRecord,
  AddRecordDto,
  RepetitionSummary,
} from "@/types/student";
import type { AvailableCourse } from "@/types/student-schedule";
import type { PaginatedResponse } from "@/types/api";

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

// The API returns { data: [...], total, page, limit } at top level — no extra wrapping
function unwrapPaginated<T>(payload: unknown): PaginatedResponse<T> {
  if (typeof payload === "object" && payload !== null) {
    const r = payload as Record<string, unknown>;
    if (Array.isArray(r.data)) {
      const data = r.data as T[];
      const total = typeof r.total === "number" ? r.total : data.length;
      const page = typeof r.page === "number" ? r.page : 1;
      const limit = typeof r.limit === "number" ? r.limit : data.length;
      return { data, total, page, limit };
    }
  }
  return { data: [], total: 0, page: 1, limit: 0 };
}

// API returns career/pensum as nested objects; map to flat careerName/pensumName
function mapStudent(raw: unknown): Student {
  const s = raw as Record<string, unknown>;
  const career = s.career as { name?: string } | undefined;
  const pensum = s.pensum as { name?: string } | undefined;
  return {
    id: s.id as number,
    carnet: s.carnet as string,
    name: s.name as string,
    careerId: s.careerId as number,
    pensumId: s.pensumId as number,
    entryYear: s.entryYear as number,
    email: s.email as string | undefined,
    createdAt: s.createdAt as string,
    careerName: career?.name,
    pensumName: pensum?.name,
  };
}

// PostgreSQL NUMERIC fields (grade) come as strings; coerce to number | null.
function mapAcademicRecord(rec: Record<string, unknown>): AcademicRecord {
  return {
    id: rec.id as number,
    studentId: rec.studentId as number,
    courseId: rec.courseId as number,
    courseCode: (rec.courseCode ??
      (rec.course as Record<string, unknown> | undefined)?.code) as
      | string
      | undefined,
    courseName: (rec.courseName ??
      (rec.course as Record<string, unknown> | undefined)?.name) as
      | string
      | undefined,
    semesterTaken: rec.semesterTaken as string,
    grade:
      rec.grade !== null && rec.grade !== undefined ? Number(rec.grade) : null,
    passed: rec.passed as boolean,
    isVacationSchool: rec.isVacationSchool as boolean,
    attemptNumber: rec.attemptNumber as number,
    createdAt: rec.createdAt as string,
  };
}

export const studentService = {
  getStudents(page = 1, limit = 50): Promise<PaginatedResponse<Student>> {
    return apiClient
      .get("/v2/students", { params: { page, limit } })
      .then((r) => {
        const paged = unwrapPaginated<unknown>(r.data);
        return { ...paged, data: paged.data.map(mapStudent) };
      });
  },

  getStudent(id: number): Promise<Student> {
    return apiClient
      .get(`/v2/students/${id}`)
      .then((r) => mapStudent(unwrapData<unknown>(r.data)));
  },

  createStudent(data: CreateStudentDto): Promise<Student> {
    return apiClient
      .post("/v2/students", data)
      .then((r) => mapStudent(unwrapData<unknown>(r.data)));
  },

  updateStudent(id: number, data: Partial<CreateStudentDto>): Promise<Student> {
    return apiClient
      .put(`/v2/students/${id}`, data)
      .then((r) => mapStudent(unwrapData<unknown>(r.data)));
  },

  deleteStudent(id: number): Promise<void> {
    return apiClient.delete(`/v2/students/${id}`).then(() => undefined);
  },

  uploadStudentsCsv(
    file: File,
  ): Promise<{ created: number; skipped: number; errors: string[] }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post("/v2/students/upload-csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  uploadHistoryCsv(
    file: File,
  ): Promise<{ created: number; skipped: number; errors: string[] }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post("/v2/students/upload-history-csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  getAcademicHistory(studentId: number): Promise<AcademicRecord[]> {
    return apiClient
      .get(`/v2/students/${studentId}/history`)
      .then((r) =>
        unwrapList<Record<string, unknown>>(r.data).map(mapAcademicRecord),
      );
  },

  addAcademicRecord(
    studentId: number,
    data: AddRecordDto,
  ): Promise<AcademicRecord> {
    return apiClient
      .post(`/v2/students/${studentId}/history`, data)
      .then((r) =>
        mapAcademicRecord(unwrapData<Record<string, unknown>>(r.data)),
      );
  },

  updateAcademicRecord(
    studentId: number,
    recordId: number,
    data: Partial<AddRecordDto>,
  ): Promise<AcademicRecord> {
    return apiClient
      .put(`/v2/students/${studentId}/history/${recordId}`, data)
      .then((r) =>
        mapAcademicRecord(unwrapData<Record<string, unknown>>(r.data)),
      );
  },

  deleteAcademicRecord(studentId: number, recordId: number): Promise<void> {
    return apiClient
      .delete(`/v2/students/${studentId}/history/${recordId}`)
      .then(() => undefined);
  },

  getAvailableCourses(studentId: number): Promise<AvailableCourse[]> {
    return apiClient
      .get(`/v2/students/${studentId}/available-courses`)
      .then((r) => unwrapList<AvailableCourse>(r.data));
  },

  getRepetitions(studentId: number): Promise<RepetitionSummary[]> {
    return apiClient
      .get(`/v2/students/${studentId}/repetitions`)
      .then((r) => unwrapList<RepetitionSummary>(r.data));
  },
};
