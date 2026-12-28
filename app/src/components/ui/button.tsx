import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "gold" | "ghost" | "danger";

export function buttonVariants(variant: ButtonVariant = "primary", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a227] disabled:opacity-50",
    variant === "primary" && "bg-[#1e1b4b] text-white hover:bg-[#312e81]",
    variant === "secondary" && "border border-[#d6d3c9] bg-white text-[#1e1b4b] hover:bg-[#f5f2e9]",
    variant === "gold" && "bg-[#c9a227] text-[#1e1b4b] hover:bg-[#b8892b]",
    variant === "ghost" && "text-[#1e1b4b] hover:bg-[#f5f2e9]",
    variant === "danger" && "bg-[#b91c1c] text-white hover:bg-[#991b1b]",
    className,
  );
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonVariants(variant, className)} {...props} />;
}
