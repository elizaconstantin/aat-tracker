"use client";

import type { ReactNode } from "react";
import { useRequireRole } from "@/lib/auth";
import { AppHeader } from "@/components/aat/app-header";
import { nrExceptiiInAsteptare } from "@/lib/mock/coordonator";

const meniu = [
  { href: "/coordonator", eticheta: "Panou general" },
  { href: "/coordonator/programari", eticheta: "Programări" },
  { href: "/coordonator/live", eticheta: "Vedere live" },
  { href: "/coordonator/aprobari", eticheta: "Aprobări", badge: nrExceptiiInAsteptare },
];

export default function LayoutCoordonator({ children }: { children: ReactNode }) {
  const { user, allowed } = useRequireRole("coordonator");

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Se verifică accesul…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-navy">
      <AppHeader user={user} meniu={meniu} acasa="/coordonator" />
      {children}
    </div>
  );
}