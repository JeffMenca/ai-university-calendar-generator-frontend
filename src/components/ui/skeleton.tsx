import * as React from "react";
import { cn } from "@/lib/utils";

// --- Primitive skeleton block ---

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse bg-(--bg-muted) border-2 border-black rounded-3xl",
        className,
      )}
      aria-hidden="true"
      {...props}
    />
  );
}

// --- SkeletonCard: mimics a Card with a header and a few rows ---

interface SkeletonCardProps {
  rows?: number;
  className?: string;
}

function SkeletonCard({ rows = 4, className }: SkeletonCardProps) {
  return (
    <div
      className={cn(
        "bg-(--bg-surface) border-2 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 flex flex-col gap-4",
        className,
      )}
      aria-busy="true"
      aria-label="Loading content"
    >
      {/* Card header area */}
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-2/5" />
        <Skeleton className="h-6 w-16" />
      </div>

      {/* Divider */}
      <div className="border-t-2 border-(--border-muted)" />

      {/* Row placeholders */}
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonRow key={i} widthClass={i % 2 === 0 ? "w-3/4" : "w-1/2"} />
        ))}
      </div>
    </div>
  );
}

// --- SkeletonRow: mimics a single label+value row ---

interface SkeletonRowProps {
  widthClass?: string;
  className?: string;
}

function SkeletonRow({ widthClass = "w-full", className }: SkeletonRowProps) {
  return (
    <div
      className={cn("flex items-center gap-3", className)}
      aria-hidden="true"
    >
      {/* Label stub */}
      <Skeleton className="h-4 w-20 shrink-0" />
      {/* Value stub */}
      <Skeleton className={cn("h-4", widthClass)} />
    </div>
  );
}

// --- SkeletonTable: mimics an entire table with N rows ---

interface SkeletonTableProps {
  rows?: number;
  cols?: number;
  className?: string;
}

function SkeletonTable({ rows = 5, cols = 4, className }: SkeletonTableProps) {
  return (
    <div
      className={cn(
        "flex flex-col border-2 border-black rounded-3xl overflow-hidden",
        className,
      )}
      aria-busy="true"
      aria-label="Loading table"
    >
      {/* Header row */}
      <div className="flex gap-2 p-3 bg-(--bg-muted) border-b-2 border-black">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1 border-0" />
        ))}
      </div>

      {/* Body rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-2 p-3 border-b-2 border-(--border-muted) last:border-0"
        >
          {Array.from({ length: cols }).map((_, colIdx) => (
            <Skeleton
              key={colIdx}
              className={cn(
                "h-4 flex-1 border-0",
                colIdx === 0 ? "flex-[1.5]" : "",
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export { Skeleton, SkeletonCard, SkeletonRow, SkeletonTable };
