"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  GAStartDto,
  SelectionMethod,
  CrossoverMethod,
  MutationMethod,
  GAStatus,
} from "@/types/ga";
import type { ShiftConfig } from "@/types/api";
import { configService } from "@/services/config.service";
import { useAsyncData } from "@/hooks/useAsyncData";

interface GAConfigPanelProps {
  gaStatus: GAStatus;
  onStart: (dto: GAStartDto) => void;
  onStop: () => void;
}

type FormValues = {
  populationSize: string;
  maxGenerations: string;
  targetFitness: string;
  mutationRate: string;
  elitismCount: string;
  progressInterval: string;
};

const DEFAULT_VALUES: FormValues = {
  populationSize: "100",
  maxGenerations: "500",
  targetFitness: "0.95",
  mutationRate: "0.05",
  elitismCount: "5",
  progressInterval: "10",
};

const DEFAULT_SHIFT_CONFIG: ShiftConfig = {
  morningStartTime: "07:00",
  morningEndTime: "13:00",
  afternoonStartTime: "14:30",
  afternoonEndTime: "20:00",
  timeslotDurationMinutes: 50,
};

type ShiftSaveStatus = "idle" | "saving" | "success" | "error";

export function GAConfigPanel({
  gaStatus,
  onStart,
  onStop,
}: GAConfigPanelProps) {
  const [selectionMethod, setSelectionMethod] =
    useState<SelectionMethod>("TOURNAMENT");
  const [crossoverMethod, setCrossoverMethod] =
    useState<CrossoverMethod>("UNIFORM");
  const [mutationMethod, setMutationMethod] = useState<MutationMethod>("SWAP");
  const [shiftDraft, setShiftDraft] = useState<Partial<ShiftConfig>>({});
  const [shiftStatus, setShiftStatus] = useState<ShiftSaveStatus>("idle");
  const [shiftMessage, setShiftMessage] = useState<string | null>(null);
  const [durationInput, setDurationInput] = useState<string | null>(null);

  const {
    status: shiftFetchStatus,
    data: loadedShiftConfig,
    error: shiftFetchError,
    refetch: refetchShiftConfig,
  } = useAsyncData<ShiftConfig>(configService.getShiftConfig);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const isRunning = gaStatus === "running";
  const isShiftLoading = shiftFetchStatus === "loading";
  const shiftConfig: ShiftConfig = {
    ...DEFAULT_SHIFT_CONFIG,
    ...(loadedShiftConfig ?? {}),
    ...shiftDraft,
  };

  function updateShiftField<Key extends keyof ShiftConfig>(
    key: Key,
    value: ShiftConfig[Key],
  ) {
    setShiftDraft((prev) => ({ ...prev, [key]: value }));
    if (shiftStatus === "success" || shiftStatus === "error") {
      setShiftStatus("idle");
      setShiftMessage(null);
    }
  }

  function reloadShiftConfig() {
    setShiftDraft({});
    setShiftStatus("idle");
    setShiftMessage(null);
    refetchShiftConfig();
  }

  async function saveShiftConfig() {
    setShiftStatus("saving");
    setShiftMessage(null);
    try {
      await configService.updateShiftConfig(shiftConfig);
      setShiftDraft({});
      refetchShiftConfig();
      setShiftStatus("success");
      setShiftMessage("Configuración guardada correctamente");
    } catch (error) {
      setShiftStatus("error");
      setShiftMessage(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la configuración",
      );
    }
  }

  function onSubmit(values: FormValues) {
    const dto: GAStartDto = {
      populationSize: parseInt(values.populationSize, 10),
      maxGenerations: parseInt(values.maxGenerations, 10),
      targetFitness: parseFloat(values.targetFitness),
      mutationRate: parseFloat(values.mutationRate),
      elitismCount: parseInt(values.elitismCount, 10),
      progressInterval: parseInt(values.progressInterval, 10),
      selectionMethod,
      crossoverMethod,
      mutationMethod,
    };
    onStart(dto);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración del Motor AG</CardTitle>
        <CardDescription>
          Configura los operadores e hiperparámetros antes de iniciar el
          planificador.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Numeric hyperparameters */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="populationSize">Tamaño de Población</Label>
            <Input
              id="populationSize"
              type="number"
              min={10}
              max={1000}
              disabled={isRunning}
              {...register("populationSize", {
                required: true,
                min: 10,
                max: 1000,
              })}
            />
            {errors.populationSize && (
              <p className="text-xs text-[#FF5252] font-bold">
                Mínimo 10, máximo 1000
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="maxGenerations">Generaciones Máximas</Label>
            <Input
              id="maxGenerations"
              type="number"
              min={1}
              max={10000}
              disabled={isRunning}
              {...register("maxGenerations", {
                required: true,
                min: 1,
                max: 10000,
              })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="targetFitness">Fitness Objetivo (0 – 1)</Label>
            <Input
              id="targetFitness"
              type="number"
              step="0.01"
              min={0}
              max={1}
              disabled={isRunning}
              {...register("targetFitness", { required: true, min: 0, max: 1 })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mutationRate">Tasa de Mutación (0 – 1)</Label>
            <Input
              id="mutationRate"
              type="number"
              step="0.01"
              min={0}
              max={1}
              disabled={isRunning}
              {...register("mutationRate", { required: true, min: 0, max: 1 })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="elitismCount">Conteo de Élite</Label>
            <Input
              id="elitismCount"
              type="number"
              min={0}
              max={50}
              disabled={isRunning}
              {...register("elitismCount", { required: true, min: 0, max: 50 })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="progressInterval">Intervalo de Progreso</Label>
            <Input
              id="progressInterval"
              type="number"
              min={1}
              max={1000}
              disabled={isRunning}
              {...register("progressInterval", {
                required: true,
                min: 1,
                max: 1000,
              })}
            />
          </div>

          {/* Operator strategy selectors */}
          <div className="flex flex-col gap-1.5">
            <Label>Método de Selección</Label>
            <Select
              value={selectionMethod}
              onValueChange={(v) => setSelectionMethod(v as SelectionMethod)}
              disabled={isRunning}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TOURNAMENT">Torneo</SelectItem>
                <SelectItem value="ROULETTE">Ruleta</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Método de Cruce</Label>
            <Select
              value={crossoverMethod}
              onValueChange={(v) => setCrossoverMethod(v as CrossoverMethod)}
              disabled={isRunning}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SINGLE_POINT">Punto Simple</SelectItem>
                <SelectItem value="UNIFORM">Uniforme</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Método de Mutación</Label>
            <Select
              value={mutationMethod}
              onValueChange={(v) => setMutationMethod(v as MutationMethod)}
              disabled={isRunning}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="RANDOM_RESET">Reinicio Aleatorio</SelectItem>
                <SelectItem value="SWAP">Intercambio</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Shift configuration */}
          <div className="md:col-span-2 border-2 border-black rounded-3xl p-4 bg-(--bg-muted)">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-(--fg-muted)">
                  Configuración del Sistema
                </p>
                <p className="text-sm font-bold text-(--fg)">
                  Jornadas y duración de periodos
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={reloadShiftConfig}
                  disabled={isShiftLoading || shiftStatus === "saving"}
                >
                  {isShiftLoading ? (
                    <Loader2 size={13} className="mr-1.5 animate-spin" />
                  ) : (
                    <RefreshCw size={13} className="mr-1.5" />
                  )}
                  Recargar
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    void saveShiftConfig();
                  }}
                  disabled={isShiftLoading || shiftStatus === "saving"}
                >
                  {shiftStatus === "saving" ? (
                    <Loader2 size={13} className="mr-1.5 animate-spin" />
                  ) : (
                    <Save size={13} className="mr-1.5" />
                  )}
                  Guardar Jornadas
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="morningStartTime">Inicio Mañana</Label>
                <Input
                  id="morningStartTime"
                  type="time"
                  value={shiftConfig.morningStartTime}
                  onChange={(e) =>
                    updateShiftField("morningStartTime", e.target.value)
                  }
                  disabled={isShiftLoading || shiftStatus === "saving"}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="morningEndTime">Fin Mañana</Label>
                <Input
                  id="morningEndTime"
                  type="time"
                  value={shiftConfig.morningEndTime}
                  onChange={(e) =>
                    updateShiftField("morningEndTime", e.target.value)
                  }
                  disabled={isShiftLoading || shiftStatus === "saving"}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="timeslotDurationMinutes">Duración (min)</Label>
                <Input
                  id="timeslotDurationMinutes"
                  type="number"
                  min={30}
                  max={180}
                  value={durationInput ?? shiftConfig.timeslotDurationMinutes}
                  onChange={(e) => setDurationInput(e.target.value)}
                  onBlur={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    const clamped = isNaN(parsed)
                      ? 50
                      : Math.min(180, Math.max(30, parsed));
                    updateShiftField("timeslotDurationMinutes", clamped);
                    setDurationInput(null);
                  }}
                  disabled={isShiftLoading || shiftStatus === "saving"}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="afternoonStartTime">Inicio Tarde</Label>
                <Input
                  id="afternoonStartTime"
                  type="time"
                  value={shiftConfig.afternoonStartTime}
                  onChange={(e) =>
                    updateShiftField("afternoonStartTime", e.target.value)
                  }
                  disabled={isShiftLoading || shiftStatus === "saving"}
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="afternoonEndTime">Fin Tarde</Label>
                <Input
                  id="afternoonEndTime"
                  type="time"
                  value={shiftConfig.afternoonEndTime}
                  onChange={(e) =>
                    updateShiftField("afternoonEndTime", e.target.value)
                  }
                  disabled={isShiftLoading || shiftStatus === "saving"}
                />
              </div>
            </div>

            {shiftFetchStatus === "error" && shiftFetchError && (
              <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase text-[#FF5252]">
                <AlertCircle size={14} />
                <span>{shiftFetchError}</span>
              </div>
            )}

            {shiftStatus === "success" && shiftMessage && (
              <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase text-[#00A63A]">
                <CheckCircle2 size={14} />
                <span>{shiftMessage}</span>
              </div>
            )}

            {shiftStatus === "error" && shiftMessage && (
              <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase text-[#FF5252]">
                <AlertCircle size={14} />
                <span>{shiftMessage}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="md:col-span-2 flex gap-3 pt-2">
            {isRunning ? (
              <Button
                type="button"
                variant="danger"
                size="lg"
                onClick={onStop}
                className="flex-1"
              >
                Detener AG
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="flex-1"
              >
                Iniciar Algoritmo Genético
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
