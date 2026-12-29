"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  type LucideIcon,
  CalendarDays,
  HelpCircle,
  GraduationCap,
  BookOpen,
  History,
  Landmark,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Stethoscope,
  Sun,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  prefix?: string | string[];
};

const TOP_NAV: NavItem[] = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
];

/* ORACLEK s'organise en deux grands domaines : la Divination (les oracles)
   et l'Ingénierie, qui regroupe la Médicométrie et l'Archimétrie. */
const NAV_SECTIONS: { label: string; items: NavItem[] }[] = [
  {
    label: "Espace public",
    items: [
      { href: "/auto-consultation", label: "Auto-Consultation", icon: Sparkles },
    ],
  },
  {
    label: "Divination",
    items: [
      { href: "/consult/astromancie", label: "Stellométrie", icon: Sun },
      { href: "/consult/oniromancie", label: "Onirométrie", icon: Moon },
    ],
  },
  {
    label: "Ingénierie",
    items: [
      { href: "/consult/archimetrie", label: "Archimétrie", icon: Landmark },
      { href: "/consult/medicometrie", label: "Médicométrie", icon: Stethoscope },
    ],
  },
  {
    label: "Activité",
    items: [
      { href: "/appointments", label: "Rendez-vous", icon: CalendarDays },
      { href: "/history", label: "Historique", icon: History, prefix: ["/history", "/consultations"] },
    ],
  },
  {
    label: "Transmission",
    items: [
      { href: "/formation", label: "Formation", icon: GraduationCap, prefix: ["/formation"] },
      { href: "/glossaire", label: "Glossaire", icon: BookOpen, prefix: ["/glossaire"] },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/clients", label: "Clients", icon: Users },
      { href: "/admin", label: "Administration", icon: Settings },
    ],
  },
];

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === "/";
  const raw = item.prefix;
  const prefixes = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}

function SidebarContent({
  pathname,
  demo,
  username,
  roleLabel,
  isAdmin,
  onNavigate,
}: {
  pathname: string;
  demo: boolean;
  username: string;
  roleLabel: string;
  isAdmin: boolean;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-5 pt-6">
        <div className="flex items-center gap-3">
          <Image
            src="/branding/logo-ikna.jpg"
            alt="Logo Maison de Vie IKNA"
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-[#c9a227]/60"
          />
          <div>
            <p className="font-serif text-lg font-semibold tracking-[0.12em] text-white">ORACLEK</p>
            <p className="text-[11px] font-medium text-[#f1d48a]">Maison de Vie IKNA</p>
            <p className="text-[10px] text-white/45">Pratique oraculaire kémite</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {TOP_NAV.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[#c9a227] text-[#1e1b4b] shadow-sm"
                  : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
              {section.label}
            </p>
            {section.items.map((item) => {
              if (item.href === "/admin" && !isAdmin) return null;
              const active =
                item.href === "/admin"
                  ? pathname.startsWith("/admin") && pathname !== "/admin/help"
                  : isActive(pathname, item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-[#c9a227] text-[#1e1b4b] shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-3 py-3">
        <Link
          href="/admin/help"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition",
            pathname === "/admin/help"
              ? "bg-white/10 text-[#f1d48a]"
              : "text-white/55 hover:bg-white/10 hover:text-white",
          )}
        >
          <HelpCircle className="h-4 w-4" />
          Aide
        </Link>
        <a
          href="mailto:kamite.komain@gmail.com"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-white/55 transition hover:bg-white/10 hover:text-white"
        >
          <Mail className="h-4 w-4" /> Contact
        </a>
        <p className="mt-2 px-3 text-[10px] text-white/35">Maison de Vie IKNA · ORACLEK v4</p>
        <div className="mt-2 flex items-center justify-between gap-2 px-3">
          <div className="min-w-0">
            {demo ? (
              <Badge variant="gold" className="whitespace-nowrap">Mode démonstration</Badge>
            ) : (
              <>
                <p className="truncate text-xs text-white/70">{username}</p>
                <p className="truncate text-[10px] text-white/40">{roleLabel}</p>
              </>
            )}
          </div>
          {!demo ? (
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                aria-label="Se déconnecter"
                className="grid h-8 w-8 place-items-center rounded-lg text-white/55 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const SECTION_LABELS: Array<[string, string]> = [
  ["/consult/astromancie", "Divination"],
  ["/consult/oniromancie", "Divination"],
  ["/consult/archimetrie", "Ingénierie"],
  ["/consult/medicometrie", "Ingénierie"],
  ["/consult", "Consultation"],
  ["/auto-consultation", "Auto-Consultation"],
  ["/formation", "Transmission"],
  ["/boutique", "Transmission"],
  ["/glossaire", "Transmission"],
  ["/clients", "Clients"],
  ["/history", "Historique"],
  ["/consultations", "Consultation"],
  ["/appointments", "Rendez-vous"],
  ["/admin", "Administration"],
];

export function AppShell({
  children,
  demo,
  username,
  role,
}: {
  children: React.ReactNode;
  demo: boolean;
  username: string;
  role: "administrateur" | "oracle";
}) {
  const pathname = usePathname();
  const isAdmin = role === "administrateur";
  const roleLabel = isAdmin ? "Administrateur" : "Oracle";
  const [open, setOpen] = useState(false);
  /* La date du jour se place dans la barre de menu, à l'extrême droite —
     calculée après montage pour rester identique entre serveur et navigateur. */
  const [today, setToday] = useState("");

  useEffect(() => {
    const dit = new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    /* Seule la première lettre prend la majuscule : « Lundi 28 décembre 2026 ». */
    setToday(dit.charAt(0).toUpperCase() + dit.slice(1));
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const section = SECTION_LABELS.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "Tableau de bord";

  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 bg-[#1e1b4b] lg:block">
        <SidebarContent
          pathname={pathname}
          demo={demo}
          username={username}
          roleLabel={roleLabel}
          isAdmin={isAdmin}
        />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-[#0b1020]/60"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 bg-[#1e1b4b] shadow-2xl">
            <button
              aria-label="Fermer"
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              pathname={pathname}
              demo={demo}
              username={username}
              roleLabel={roleLabel}
              isAdmin={isAdmin}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-[#e7e2d8] bg-[#faf8f3]/90 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              aria-label="Ouvrir le menu"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#d6d3c9] bg-white text-[#1e1b4b] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-serif font-semibold tracking-[0.12em] text-[#1e1b4b]">ORACLEK</span>
              <span className="text-[#9ca3af]">/</span>
              <span className="text-[#6b7280]">{section}</span>
            </div>
            <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
              {demo ? (
                <Badge variant="gold">Données de démonstration</Badge>
              ) : (
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1e1b4b] text-xs font-semibold text-white">
                  {username.slice(0, 2).toUpperCase()}
                </div>
              )}
              {today ? (
                <span className="hidden whitespace-nowrap text-sm font-medium text-[#6b7280] md:inline">
                  {today}
                </span>
              ) : null}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
