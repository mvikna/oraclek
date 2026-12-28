"use client";

import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ParticipantHeartbeat({ appointmentId }: { appointmentId: number }) {
  useEffect(() => {
    let active = true;
    const beat = () => {
      if (!active) return;
      fetch("/api/participants/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId, action: "heartbeat" }),
      }).catch(() => undefined);
    };
    beat();
    const timer = setInterval(beat, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [appointmentId]);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#e8f5ee] px-3 py-1 text-xs font-semibold text-[#166534]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#469d63]" /> Connexion active
      </span>
      <Button
        type="button"
        variant="secondary"
        className="h-8 text-xs"
        onClick={() =>
          fetch("/api/participants/heartbeat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ appointmentId, action: "leave" }),
          })
        }
      >
        <LogOut className="h-3.5 w-3.5" /> Quitter
      </Button>
    </div>
  );
}
