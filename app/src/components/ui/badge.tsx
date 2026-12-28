import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "gold";

export function Badge({
  variant = "default",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variant === "default" && "bg-[#eef0f4] text-[#4b5563]",
        variant === "success" && "bg-[#e8f5ee] text-[#166534]",
        variant === "warning" && "bg-[#fff7e6] text-[#92400e]",
        variant === "danger" && "bg-[#fdecec] text-[#991b1b]",
        variant === "info" && "bg-[#e8eefb] text-[#1e3a8a]",
        variant === "gold" && "bg-[#f7f0d8] text-[#8a6416]",
        className,
      )}
      {...props}
    />
  );
}
