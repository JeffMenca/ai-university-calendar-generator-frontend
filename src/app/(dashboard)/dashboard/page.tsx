"use client";

import { Header } from "@/components/layout/Header";
import { GAConfigPanel } from "@/components/dashboard/GAConfigPanel";
import { GAProgressChart } from "@/components/dashboard/GAProgressChart";
import { useGASocket } from "@/hooks/useGASocket";

export default function DashboardPage() {
  const { state, chartData, startGA, stopGA, reset } = useGASocket();

  const currentGen = state.progress?.currentGeneration ?? 0;
  const bestFitness = state.progress?.bestFitness ?? 0;
  const memoryMb = state.progress?.memoryUsageMb ?? 0;

  return (
    <>
      <Header
        title="Motor AG — Horarios"
        subtitle="Configura y monitorea el Algoritmo Genético planificador"
      />

      {state.status === "error" && (
        <div className="mt-4 border-2 border-black rounded-3xl bg-[#FF5252]/10 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <p className="font-black text-sm text-[#FF5252] uppercase">
            Error: {state.errorMessage}
          </p>
        </div>
      )}

      {state.status === "stopped" && (
        <div className="mt-4 border-2 border-black rounded-3xl bg-[#FFDE03]/10 p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between flex-wrap gap-3">
          <p className="font-black text-sm text-[var(--fg)] uppercase">
            Ejecución detenida — Gen {currentGen} | Fitness{" "}
            {bestFitness.toFixed(4)}
          </p>
          <button
            onClick={reset}
            className="text-xs font-black uppercase tracking-widest border-2 border-black rounded-2xl px-4 py-1.5 hover:bg-[var(--bg-muted)] transition-colors"
          >
            Reiniciar
          </button>
        </div>
      )}

      {/* Bento Grid layout: config panel takes 3/5 width, chart takes 2/5 on large screens */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3">
          <GAConfigPanel
            gaStatus={state.status}
            onStart={startGA}
            onStop={stopGA}
          />
        </div>
        <div className="xl:col-span-2">
          <GAProgressChart
            data={chartData}
            status={state.status}
            currentGeneration={currentGen}
            bestFitness={bestFitness}
            memoryUsageMb={memoryMb}
          />
        </div>
      </div>
    </>
  );
}
