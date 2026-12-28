import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-[#d6d3c9] bg-[#fbfaf6] px-6 py-10 text-center", className)}>
      {icon ? <div className="mb-3 text-2xl text-[#b8892b]">{icon}</div> : null}
      <h3 className="font-serif text-lg font-semibold text-[#1e1b4b]">{title}</h3>
      {description ? <p className="mt-1 max-w-md text-sm text-[#6b7280]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
