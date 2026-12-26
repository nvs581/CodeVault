import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
        variant === "default" && "border-transparent bg-[var(--primary)] text-[var(--primary-foreground)]",
        variant === "secondary" && "border-transparent bg-[var(--muted)] text-[var(--foreground)]",
        variant === "outline" && "border-[var(--border)] text-[var(--foreground)]",
        className
      )}
      {...props}
    />
  );
}
