import { apiClient } from "./api.client";
import type {
  Career,
  Area,
  Course,
  Professor,
  Room,
  ProfessorCourseEligibility,
  CourseRoomPreference,
  CourseTimePreference,
  EntityType,
} from "@/types/entities";
import type {
  ApiResponse,
  PaginatedResponse,
  ManualOverrideSlot,
  ManualOverrideWarning,
} from "@/types/api";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function unwrapData<T>(payload: unknown): T {
  if (isRecord(payload) && "data" in payload) {
    return payload.data as T;
  }
  return payload as T;
}

function unwrapList<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  const firstLevel = unwrapData<unknown>(payload);
  if (Array.isArray(firstLevel)) {
    return firstLevel as T[];
  }

  if (
    isRecord(firstLevel) &&
    "items" in firstLevel &&
    Array.isArray(firstLevel.items)
  ) {
    return firstLevel.items as T[];
  }

  return [];
}

function unwrapPaginated<T>(payload: unknown): PaginatedResponse<T> {
  const raw = unwrapData<unknown>(payload);

  if (isRecord(raw)) {
    const data = Array.isArray(raw.data) ? (raw.data as T[]) : [];
    const total = typeof raw.total === "number" ? raw.total : data.length;
    const page = typeof raw.page === "number" ? raw.page : 1;
    const limit = typeof raw.limit === "number" ? raw.limit : data.length;

    return { data, total, page, limit };
  }

  return { data: [], total: 0, page: 1, limit: 0 };
}

export const dataService = {
  getCareers(): Promise<Career[]> {
    return apiClient
      .get<
        Career[] | PaginatedResponse<Career> | ApiResponse<Career[]>
      >("/data/careers")
      .then((r) => unwrapList<Career>(r.data));
  },

  getAreas(): Promise<Area[]> {
    return apiClient
      .get<
        Area[] | PaginatedResponse<Area> | ApiResponse<Area[]>
      >("/data/areas")
      .then((r) => unwrapList<Area>(r.data));
  },

  getCourses(): Promise<Course[]> {
    return apiClient
      .get<
        Course[] | PaginatedResponse<Course> | ApiResponse<Course[]>
      >("/data/courses")
      .then((r) => unwrapList<Course>(r.data));
  },

  getProfessors(): Promise<Professor[]> {
    return apiClient
      .get<
        Professor[] | PaginatedResponse<Professor> | ApiResponse<Professor[]>
      >("/data/professors")
      .then((r) => unwrapList<Professor>(r.data));
  },

  getRooms(): Promise<Room[]> {
    return apiClient
      .get<
        Room[] | PaginatedResponse<Room> | ApiResponse<Room[]>
      >("/data/rooms")
      .then((r) => unwrapList<Room>(r.data));
  },

  deleteCareer(id: number): Promise<void> {
    return apiClient.delete(`/data/careers/${id}`).then(() => undefined);
  },

  deleteArea(id: number): Promise<void> {
    return apiClient.delete(`/data/areas/${id}`).then(() => undefined);
  },

  deleteCourse(id: number): Promise<void> {
    return apiClient.delete(`/data/courses/${id}`).then(() => undefined);
  },

  deleteProfessor(id: number): Promise<void> {
    return apiClient.delete(`/data/professors/${id}`).then(() => undefined);
  },

  deleteRoom(id: number): Promise<void> {
    return apiClient.delete(`/data/rooms/${id}`).then(() => undefined);
  },

  getEntity<T>(
    entity: EntityType,
    page = 1,
    limit = 50,
  ): Promise<PaginatedResponse<T>> {
    return apiClient
      .get<PaginatedResponse<T> | ApiResponse<PaginatedResponse<T>>>(
        `/data/${entity}`,
        {
          params: { page, limit },
        },
      )
      .then((r) => unwrapPaginated<T>(r.data));
  },

  uploadCsv(entity: EntityType, file: File): Promise<{ inserted: number }> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("entity", entity);
    return apiClient
      .post<{ inserted: number }>("/upload/csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  createCareer(data: Omit<Career, "id">): Promise<Career> {
    return apiClient
      .post<Career | ApiResponse<Career>>("/data/careers", data)
      .then((r) => unwrapData<Career>(r.data));
  },

  updateCareer(id: number, data: Partial<Omit<Career, "id">>): Promise<Career> {
    return apiClient
      .patch<Career | ApiResponse<Career>>(`/data/careers/${id}`, data)
      .then((r) => unwrapData<Career>(r.data));
  },

  createArea(data: Omit<Area, "id">): Promise<Area> {
    return apiClient
      .post<Area | ApiResponse<Area>>("/data/areas", data)
      .then((r) => unwrapData<Area>(r.data));
  },

  updateArea(id: number, data: Partial<Omit<Area, "id">>): Promise<Area> {
    return apiClient
      .patch<Area | ApiResponse<Area>>(`/data/areas/${id}`, data)
      .then((r) => unwrapData<Area>(r.data));
  },

  createCourse(data: Omit<Course, "id">): Promise<Course> {
    return apiClient
      .post<Course | ApiResponse<Course>>("/data/courses", data)
      .then((r) => unwrapData<Course>(r.data));
  },

  updateCourse(id: number, data: Partial<Omit<Course, "id">>): Promise<Course> {
    return apiClient
      .patch<Course | ApiResponse<Course>>(`/data/courses/${id}`, data)
      .then((r) => unwrapData<Course>(r.data));
  },

  createProfessor(data: Omit<Professor, "id">): Promise<Professor> {
    return apiClient
      .post<Professor | ApiResponse<Professor>>("/data/professors", data)
      .then((r) => unwrapData<Professor>(r.data));
  },

  updateProfessor(
    id: number,
    data: Partial<Omit<Professor, "id">>,
  ): Promise<Professor> {
    return apiClient
      .patch<Professor | ApiResponse<Professor>>(`/data/professors/${id}`, data)
      .then((r) => unwrapData<Professor>(r.data));
  },

  createRoom(data: Omit<Room, "id">): Promise<Room> {
    return apiClient
      .post<Room | ApiResponse<Room>>("/data/rooms", data)
      .then((r) => unwrapData<Room>(r.data));
  },

  updateRoom(id: number, data: Partial<Omit<Room, "id">>): Promise<Room> {
    return apiClient
      .patch<Room | ApiResponse<Room>>(`/data/rooms/${id}`, data)
      .then((r) => unwrapData<Room>(r.data));
  },

  getProfessorCourseEligibilities(): Promise<ProfessorCourseEligibility[]> {
    return apiClient
      .get<
        | ProfessorCourseEligibility[]
        | PaginatedResponse<ProfessorCourseEligibility>
        | ApiResponse<ProfessorCourseEligibility[]>
      >("/data/relations/professor-course-eligibility")
      .then((r) => unwrapList<ProfessorCourseEligibility>(r.data));
  },

  addProfessorCourseEligibility(
    professorId: number,
    courseId: number,
    isFixed: boolean,
  ): Promise<ProfessorCourseEligibility> {
    return apiClient
      .post<ProfessorCourseEligibility>(
        "/data/relations/professor-course-eligibility",
        { professorId, courseId, isFixedAssignment: isFixed },
      )
      .then((r) => r.data);
  },

  updateProfessorCourseEligibility(
    courseId: number,
    professorId: number,
    isFixed: boolean,
  ): Promise<ProfessorCourseEligibility> {
    return apiClient
      .patch<ProfessorCourseEligibility>(
        `/data/relations/professor-course-eligibility/${courseId}/${professorId}`,
        { isFixedAssignment: isFixed },
      )
      .then((r) => r.data);
  },

  removeProfessorCourseEligibility(
    courseId: number,
    professorId: number,
  ): Promise<void> {
    return apiClient
      .delete(
        `/data/relations/professor-course-eligibility/${courseId}/${professorId}`,
      )
      .then(() => undefined);
  },

  getCourseRoomPreferences(): Promise<CourseRoomPreference[]> {
    return apiClient
      .get<
        | CourseRoomPreference[]
        | PaginatedResponse<CourseRoomPreference>
        | ApiResponse<CourseRoomPreference[]>
      >("/data/relations/course-room-preferences")
      .then((r) => unwrapList<CourseRoomPreference>(r.data));
  },

  createCourseRoomPreference(
    courseId: number,
    roomId: number,
    isFixed: boolean,
  ): Promise<CourseRoomPreference> {
    return apiClient
      .post<CourseRoomPreference>("/data/relations/course-room-preferences", {
        courseId,
        roomId,
        isFixedAssignment: isFixed,
      })
      .then((r) => r.data);
  },

  updateCourseRoomPreference(
    courseId: number,
    roomId: number,
    isFixed: boolean,
  ): Promise<CourseRoomPreference> {
    return apiClient
      .patch<CourseRoomPreference>(
        `/data/relations/course-room-preferences/${courseId}/${roomId}`,
        { isFixedAssignment: isFixed },
      )
      .then((r) => r.data);
  },

  removeCourseRoomPreference(courseId: number, roomId: number): Promise<void> {
    return apiClient
      .delete(`/data/relations/course-room-preferences/${courseId}/${roomId}`)
      .then(() => undefined);
  },

  getCourseTimePreferences(): Promise<CourseTimePreference[]> {
    return apiClient
      .get<
        | CourseTimePreference[]
        | PaginatedResponse<CourseTimePreference>
        | ApiResponse<CourseTimePreference[]>
      >("/data/relations/course-time-preferences")
      .then((r) => unwrapList<CourseTimePreference>(r.data));
  },

  createCourseTimePreference(
    courseId: number,
    startTime: string,
    endTime: string,
    isFixed: boolean,
  ): Promise<CourseTimePreference> {
    return apiClient
      .post<CourseTimePreference>("/data/relations/course-time-preferences", {
        courseId,
        startTime,
        endTime,
        isFixed,
      })
      .then((r) => r.data);
  },

  updateCourseTimePreference(
    courseId: number,
    startTime: string,
    endTime: string,
    isFixed: boolean,
  ): Promise<CourseTimePreference> {
    return apiClient
      .patch<CourseTimePreference>(
        `/data/relations/course-time-preferences/${courseId}/${encodeURIComponent(startTime)}/${encodeURIComponent(endTime)}`,
        { isFixed },
      )
      .then((r) => r.data);
  },

  removeCourseTimePreference(
    courseId: number,
    startTime: string,
    endTime: string,
  ): Promise<void> {
    return apiClient
      .delete(
        `/data/relations/course-time-preferences/${courseId}/${encodeURIComponent(startTime)}/${encodeURIComponent(endTime)}`,
      )
      .then(() => undefined);
  },

  setSchedulingStatus(
    entity: "courses" | "professors",
    id: number,
    enabled: boolean,
  ): Promise<void> {
    return apiClient
      .patch(`/data/${entity}/${id}/scheduling-status`, {
        enabledForScheduling: enabled,
      })
      .then(() => undefined);
  },

  bulkSetSchedulingStatus(
    entity: "courses" | "professors",
    ids: number[],
    enabled: boolean,
  ): Promise<void> {
    return apiClient
      .patch(`/data/${entity}/scheduling-status/bulk`, {
        ids,
        enabledForScheduling: enabled,
      })
      .then(() => undefined);
  },

  manualOverride(
    geneId: number,
    slot: ManualOverrideSlot,
  ): Promise<{ warnings: ManualOverrideWarning[] }> {
    return apiClient
      .put<{ warnings: ManualOverrideWarning[] }>("/data/manual-override", {
        geneId,
        roomId: slot.roomId,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
      })
      .then((r) => r.data);
  },
};
