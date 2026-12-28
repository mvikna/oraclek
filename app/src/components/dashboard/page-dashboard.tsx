import { BookOpen, CalendarDays, ClipboardList, Users } from "lucide-react";
import { DomainChooser } from "@/components/consult/domain-chooser";
import { Card, CardContent } from "@/components/ui/card";
import { countAppointments, countClients } from "@/lib/clients";
import { countSaved } from "@/lib/consultation";
import { countKnowledge } from "@/lib/knowledge";

/* Tableau de bord : les statistiques de l'activité, puis le bloc des domaines
   de consultation partagé avec /consult (mêmes textes et même grille). */
export function Dashboard() {
  const clients = countClients();
  const consultations = countSaved();
  const appointments = countAppointments();
  const knowledge = countKnowledge();

  const stats = [
    { label: "Clients", value: clients, icon: Users, tone: "bg-[#e8f5ee] text-[#166534]" },
    { label: "Consultations", value: consultations, icon: ClipboardList, tone: "bg-[#e8eefb] text-[#1e3a8a]" },
    { label: "Rendez-vous", value: appointments, icon: CalendarDays, tone: "bg-[#fff7e6] text-[#92400e]" },
    { label: "Références", value: knowledge, icon: BookOpen, tone: "bg-[#f7f0d8] text-[#8a6416]" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4 py-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${stat.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-[#1e1b4b]">{stat.value}</p>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6b7280]">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DomainChooser />
    </div>
  );
}
