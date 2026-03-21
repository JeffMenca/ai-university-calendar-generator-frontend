import { useReducer, useCallback } from "react";
import type { MatrixScheduleGene } from "@/types/ga";
import type { CellCoord } from "@/components/schedule/DroppableCell";

// ---------------------------------------------------------------------------
// State machine for HTML5 native drag-and-drop on the schedule matrix
// ---------------------------------------------------------------------------

interface DragDropState {
  draggingGene: MatrixScheduleGene | null;
  overCoordKey: string | null;
}

type DragDropAction =
  | { type: "DRAG_START"; payload: MatrixScheduleGene }
  | { type: "DRAG_OVER"; payload: string } // coord key
  | { type: "DRAG_LEAVE" }
  | { type: "DRAG_END" };

function dragDropReducer(
  state: DragDropState,
  action: DragDropAction,
): DragDropState {
  switch (action.type) {
    case "DRAG_START":
      return { draggingGene: action.payload, overCoordKey: null };
    case "DRAG_OVER":
      return { ...state, overCoordKey: action.payload };
    case "DRAG_LEAVE":
      return { ...state, overCoordKey: null };
    case "DRAG_END":
      return { draggingGene: null, overCoordKey: null };
    default:
      return state;
  }
}

const INITIAL_STATE: DragDropState = {
  draggingGene: null,
  overCoordKey: null,
};

export function coordKey(c: CellCoord): string {
  return `${c.roomId}-${c.dayOfWeek}-${c.startTime}`;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

interface UseDragDropOptions {
  /** Called when user drops a gene onto a valid target cell */
  onDrop: (gene: MatrixScheduleGene, target: CellCoord) => void;
}

export function useDragDrop({ onDrop }: UseDragDropOptions) {
  const [state, dispatch] = useReducer(dragDropReducer, INITIAL_STATE);

  const handleDragStart = useCallback((gene: MatrixScheduleGene) => {
    dispatch({ type: "DRAG_START", payload: gene });
  }, []);

  const handleDragOver = useCallback((coord: CellCoord) => {
    dispatch({ type: "DRAG_OVER", payload: coordKey(coord) });
  }, []);

  const handleDragLeave = useCallback(() => {
    dispatch({ type: "DRAG_LEAVE" });
  }, []);

  const handleDrop = useCallback(
    (target: CellCoord) => {
      if (!state.draggingGene) return;

      // Ignore drops onto the gene's own current cell
      const currentKey = coordKey({
        roomId: state.draggingGene.roomId,
        dayOfWeek: state.draggingGene.dayOfWeek,
        startTime: state.draggingGene.startTime,
      });
      if (coordKey(target) === currentKey) {
        dispatch({ type: "DRAG_END" });
        return;
      }

      onDrop(state.draggingGene, target);
      dispatch({ type: "DRAG_END" });
    },
    [state.draggingGene, onDrop],
  );

  const handleDragEnd = useCallback(() => {
    dispatch({ type: "DRAG_END" });
  }, []);

  return {
    draggingGeneId: state.draggingGene?.id ?? null,
    overCoordKey: state.overCoordKey,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  };
}
