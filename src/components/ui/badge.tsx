import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center border-2 border-black rounded-full px-3 py-0.5 text-xs font-black uppercase tracking-wide transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]",
  {
    variants: {
      variant: {
        default: "bg-[#EA580C] text-white",
        success: "bg-[#00E676] text-[#0C0A09]",
        danger: "bg-[#FF5252] text-white",
        lab: "bg-[#00E5FF] text-[#0C0A09]",
        outline: "bg-transparent text-[var(--fg)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
