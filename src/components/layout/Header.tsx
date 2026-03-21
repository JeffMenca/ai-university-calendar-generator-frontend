import { Cpu } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="h-14 flex items-center gap-4 px-6 border-b-2 border-black bg-(--bg-surface)">
      <div className="flex items-center justify-center h-9 w-9 bg-[#EA580C] border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] shrink-0">
        <Cpu size={15} strokeWidth={2.5} className="text-white" />
      </div>
      <div>
        <h1 className="font-black text-sm uppercase tracking-tight leading-none text-(--fg)">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-(--fg-muted) font-medium mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
