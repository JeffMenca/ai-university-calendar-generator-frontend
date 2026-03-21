import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full bg-(--bg-surface) text-(--fg) px-4 py-2 text-sm font-medium",
          "border-2 border-black rounded-3xl",
          "placeholder:text-(--fg-muted) placeholder:font-normal",
          "focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/25",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--bg-muted)",
          "transition-all duration-100",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
