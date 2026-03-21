// Genetic Algorithm types — mirrors backend Strategy Pattern interfaces

export type SelectionMethod = "TOURNAMENT" | "ROULETTE";
export type CrossoverMethod = "SINGLE_POINT" | "UNIFORM";
export type MutationMethod = "RANDOM_RESET" | "SWAP";

export interface GAStartDto {
  populationSize: number;
  maxGenerations: number;
  targetFitness: number;
  selectionMethod: SelectionMethod;
  crossoverMethod: CrossoverMethod;
  mutationMethod: MutationMethod;
  mutationRate: number;
  elitismCount: number;
  progressInterval: number;
}

// Chromosome gene — one scheduled class
export interface ScheduleGene {
  courseId: number;
  section: string;
  isLab: boolean;
  professorId: number;
  roomId: number;
  dayOfWeek: number; // 1 = Monday ... 6 = Saturday
  startTime: string; // "HH:mm" format
  duration: number; // in minutes
}

export interface Schedule {
  id: string;
  genes: ScheduleGene[];
  fitness: number;
}

// Real-time GA progress payload emitted via WebSocket
export interface GAProgressPayload {
  currentGeneration: number;
  bestFitness: number;
  memoryUsageMb: number;
  elapsedMs: number;
  population?: number;
}

export type GAStatus = "idle" | "running" | "completed" | "stopped" | "error";

export interface GAExecutionState {
  status: GAStatus;
  progress: GAProgressPayload | null;
  history: GAProgressPayload[];
  errorMessage: string | null;
}

// Fitness chart data point
export interface FitnessDataPoint {
  generation: number;
  bestFitness: number;
  memoryUsageMb: number;
}

// Enriched gene for schedule matrix display (includes resolved display names)
export interface MatrixScheduleGene extends ScheduleGene {
  id: string;
  courseName: string;
  courseCode: string;
  professorName: string;
  roomName: string;
  hasConflict: boolean;
  conflictDescription?: string;
}

// One cell inside a matrix row (keyed by roomId as string)
export interface ScheduleMatrixCell {
  roomId: number;
  roomName: string;
  courseId: number;
  courseCode: string;
  courseName: string;
  professorId: number;
  professorName: string;
  section: string;
  isLab: boolean;
  durationMinutes: number;
}

// One row in the schedule matrix
export interface ScheduleMatrixRow {
  dayOfWeek: number; // 1 = Monday, 6 = Saturday
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  cells: Record<string, ScheduleMatrixCell | null>; // key = roomId as string; null = empty slot
}

// Full payload returned by GET /reports/schedule?format=json
export interface ScheduleMatrixData {
  scheduleId: number;
  generatedAt: string; // ISO date
  format: string;
  filters: {
    type: string;
    year?: number;
    semester?: number;
    careerId?: number;
  };
  rooms: Array<{ id: number; name: string }>;
  rows: ScheduleMatrixRow[];
}

// Internal view model used by ScheduleMatrix component (adapted from backend response)
export interface ScheduleMatrixViewRoom {
  id: number;
  name: string;
  isLab: boolean;
  capacity: number;
}

export interface ScheduleMatrixViewData {
  rooms: ScheduleMatrixViewRoom[];
  timeSlots: string[]; // unique "HH:mm" sorted ascending
  availableDays: number[]; // 1 = Monday … 6 = Saturday
  genes: MatrixScheduleGene[];
}

/** Transforms the backend JSON schedule response into the internal view model */
export function adaptScheduleMatrix(
  data: ScheduleMatrixData,
  dayOfWeekFilter?: number,
): ScheduleMatrixViewData {
  const rows = dayOfWeekFilter
    ? data.rows.filter((r) => r.dayOfWeek === dayOfWeekFilter)
    : data.rows;

  const availableDays = [...new Set(data.rows.map((r) => r.dayOfWeek))].sort(
    (a, b) => a - b,
  );
  const timeSlots = [...new Set(rows.map((r) => r.startTime))].sort();

  const genes: MatrixScheduleGene[] = [];
  for (const row of rows) {
    for (const [roomIdStr, cell] of Object.entries(row.cells)) {
      if (cell === null) continue;
      genes.push({
        id: `${roomIdStr}-${row.dayOfWeek}-${row.startTime}`,
        courseId: cell.courseId,
        courseCode: cell.courseCode,
        courseName: cell.courseName,
        professorId: cell.professorId,
        professorName: cell.professorName,
        roomId: cell.roomId,
        roomName: cell.roomName,
        section: cell.section,
        isLab: cell.isLab,
        dayOfWeek: row.dayOfWeek,
        startTime: row.startTime,
        duration: cell.durationMinutes,
        hasConflict: false,
      });
    }
  }

  const rooms: ScheduleMatrixViewRoom[] = data.rooms.map((room) => ({
    ...room,
    isLab: genes.some((g) => g.roomId === room.id && g.isLab),
    capacity: 0,
  }));

  return { rooms, timeSlots, availableDays, genes };
}
