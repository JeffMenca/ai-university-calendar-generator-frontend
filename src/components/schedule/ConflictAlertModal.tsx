"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { ManualOverrideWarning } from "@/types/api";

const WARNING_LABELS: Record<ManualOverrideWarning["type"], string> = {
  professor_overlap: "Conflicto de Docente",
  semester_overlap: "Solapamiento de Semestre",
  room_unavailable: "Salón No Disponible",
  time_restriction: "Restricción Horaria",
};

interface ConflictAlertModalProps {
  open: boolean;
  warnings: ManualOverrideWarning[];
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConflictAlertModal({
  open,
  warnings,
  onConfirm,
  onCancel,
}: ConflictAlertModalProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(v) => !v && onCancel()}>
      <AlertDialog.Portal>
        {/* Overlay */}
        <AlertDialog.Overlay className="fixed inset-0 bg-black/60 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

        {/* Dialog panel */}
        <AlertDialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            "w-full max-w-120 bg-(--bg-surface)",
            "border-2 border-[#FF5252] neo-shadow-red rounded-3xl",
            "p-6",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#FF5252] p-2 border-2 border-[#FF5252] rounded-xl">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <AlertDialog.Title className="text-base font-black uppercase tracking-wide text-(--fg)">
                  Conflictos Detectados
                </AlertDialog.Title>
                <AlertDialog.Description className="text-xs text-(--fg-muted) mt-0.5">
                  El movimiento genera {warnings.length} advertencia
                  {warnings.length !== 1 ? "s" : ""}. Puedes guardar de todos
                  modos.
                </AlertDialog.Description>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="text-(--fg-muted) hover:text-(--fg) transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Warning list */}
          <div className="space-y-2 mb-6 max-h-50 overflow-y-auto">
            {warnings.map((w, i) => (
              <div
                key={i}
                className="flex gap-3 p-3 border-2 border-[#FF5252]/40 bg-[#FF5252]/5"
              >
                <AlertTriangle className="w-4 h-4 text-[#FF5252] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF5252]">
                    {WARNING_LABELS[w.type] ?? w.type}
                  </p>
                  <p className="text-xs text-(--fg) mt-0.5">{w.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <AlertDialog.Cancel asChild>
              <Button variant="ghost" size="md" onClick={onCancel}>
                Cancelar
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" size="md" onClick={onConfirm}>
                Guardar de todos modos
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
