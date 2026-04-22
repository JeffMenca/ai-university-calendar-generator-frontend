"use client";

export default function PensumLegend() {
  const items = [
    { label: "Aprobado", className: "bg-[#00E676]" },
    { label: "Disponible", className: "bg-[#EA580C]" },
    { label: "Reprobado", className: "bg-[#FF5252]" },
    { label: "Bloqueado", className: "bg-(--fg-muted)" },
  ];

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <div className={`w-3 h-3 rounded-full ${item.className}`} />
          <span className="text-xs font-bold uppercase tracking-wide text-(--fg-muted)">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
