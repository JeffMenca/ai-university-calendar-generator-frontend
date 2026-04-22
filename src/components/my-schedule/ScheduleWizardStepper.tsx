"use client";

interface ScheduleWizardStepperProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export default function ScheduleWizardStepper({
  currentStep,
  totalSteps,
  labels,
}: ScheduleWizardStepperProps) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: totalSteps }).map((_, idx) => {
        const step = idx + 1;
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;

        return (
          <div key={step} className="flex items-center gap-2">
            <div
              className={[
                "flex items-center gap-2 px-4 py-2 border-2 rounded-3xl transition-colors",
                isActive
                  ? "border-[#EA580C] bg-[#EA580C] text-white"
                  : isCompleted
                    ? "border-[#00E676] bg-[#00E676]/10 text-(--fg)"
                    : "border-(--border-muted) text-(--fg-muted)",
              ].join(" ")}
            >
              <span className="text-xs font-black">{step}</span>
              <span className="text-xs font-bold uppercase tracking-wide hidden sm:inline">
                {labels[idx] ?? `Step ${step}`}
              </span>
            </div>
            {step < totalSteps && (
              <div
                className={[
                  "w-6 h-0.5",
                  isCompleted ? "bg-[#00E676]" : "bg-(--border-muted)",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
