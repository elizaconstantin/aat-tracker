"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout, roleLabel, useRequireRole } from "@/lib/auth";

const meniu = [
  { href: "/coordonator", eticheta: "Panou general" },
  { href: "/coordonator/programari", eticheta: "Programări" },
  { href: "/coordonator/live", eticheta: "Monitorizare live" },
  { href: "/coordonator/aprobari", eticheta: "Aprobări" },
];

export default function LayoutCoordonator({ children }: { children: ReactNode }) {
  const { user, allowed } = useRequireRole("coordonator");
  const pathname = usePathname();
  const router = useRouter();

  function iesire() {
    logout();
    router.replace("/login");
  }

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Se verifică accesul…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b bg-white">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 md:px-10">
          <Link href="/coordonator" className="font-semibold text-primary">
            Autism Transilvania
          </Link>
          <nav className="flex flex-wrap gap-1">
            {meniu.map((m) => {
              const activ = m.href === "/coordonator" ? pathname === m.href : pathname.startsWith(m.href);
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    activ ? "bg-primary/10 text-primary" : "text-slate-600 hover:text-primary"
                  }`}
                >
                  {m.eticheta}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right leading-tight">
              <div className="text-sm font-medium">{user?.name}</div>
              <div className="text-xs text-muted-foreground">{user && roleLabel[user.role]}</div>
            </div>
            <Button variant="outline" size="sm" onClick={iesire}>
              <LogOut className="size-4" /> Ieșire
            </Button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}