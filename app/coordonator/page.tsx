"use client";

import Link from "next/link";
import { Activity, CalendarDays, TriangleAlert, Users } from "lucide-react";
import { PageHero } from "@/components/aat/page-hero";
import { useDateReale } from "@/lib/date-reale";
import type { StatusProgramare } from "@/lib/mock/coordonator";

const etichetaStatus: Record<StatusProgramare, string> = {
  programata: "Programată",
  activa: "● Activă",
  finalizata: "Finalizată",
  anulata: "Anulată",
  absent: "Absent",
};

const chipStatus: Record<StatusProgramare, string> = {
  programata: "bg-slate-100 text-slate-700",
  activa: "bg-sky-50 text-[#22679F]",
  finalizata: "bg-emerald-50 text-emerald-700",
  anulata: "bg-red-50 text-red-700",
  absent: "bg-red-50 text-red-700",
};

export default function PanouCoordonator() {
  const { programariAzi, terapeuti, nrExceptiiInAsteptare } = useDateReale();
  const active = programariAzi.filter((p) => p.status === "activa").length;
  const disponibili = terapeuti.filter((t) => !t.inSesiune).length;
  const azi = new Date()
    .toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();

  const carduri = [
    {
      titlu: "Programări astăzi",
      valoare: programariAzi.length,
      href: "/coordonator/programari",
      link: "Vezi programul →",
      Icon: CalendarDays,
      ico: "bg-sky-50 text-primary",
    },
    {
      titlu: "Sesiuni active",
      valoare: active,
      href: "/coordonator/live?filtru=active",
      link: "Vezi cine e în ședință →",
      Icon: Activity,
      ico: "bg-emerald-50 text-emerald-700",
      culoare: "text-primary",
    },
    {
      titlu: "Terapeuți disponibili",
      valoare: disponibili,
      href: "/coordonator/live?filtru=disponibili",
      link: "Vezi cine e liber →",
      Icon: Users,
      ico: "bg-slate-100 text-slate-600",
    },
    {
      titlu: "Aprobări în așteptare",
      valoare: nrExceptiiInAsteptare,
      href: "/coordonator/aprobari",
      link: "Verifică acum →",
      Icon: TriangleAlert,
      ico: "bg-orange-50 text-brand-orange-dark",
      culoare: "text-brand-orange-dark",
      avertizare: true,
    },
  ];

  return (
    <>
      <PageHero
        eticheta={azi}
        titlu={
          <>
            Azi ai <span className="text-brand-orange">{programariAzi.length} programări</span>.
          </>
        }
        subtitlu={`${active} ședințe sunt în desfășurare, iar ${nrExceptiiInAsteptare} cazuri așteaptă aprobarea ta.`}
      />

      <main className="mx-auto -mt-[88px] max-w-[1240px] px-6 pb-14 md:px-10">
        {/* Carduri 3D: se ridică și se colorează la hover */}
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          {carduri.map((c) => {
            const Icon = c.Icon;
            return (
              <Link
                key={c.titlu}
                href={c.href}
                className={`card-3d flex flex-col gap-3.5 rounded-2xl px-6 py-[22px] text-navy ${
                  c.avertizare ? "card-3d-warn border-t-[5px] border-t-brand-orange pt-[18px]" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-500">{c.titlu}</span>
                  <span className={`icon-3d flex size-10 items-center justify-center rounded-xl ${c.ico}`}>
                    <Icon className="size-[18px]" />
                  </span>
                </div>
                <div className={`font-display text-[42px] font-extrabold leading-none ${c.culoare ?? ""}`}>
                  {c.valoare}
                </div>
                <div className={`text-[13px] font-semibold ${c.avertizare ? "text-brand-orange-dark" : "text-primary"}`}>
                  {c.link}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Programul de azi */}
        <section className="mt-7 overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white">
          <div className="flex items-center justify-between gap-3 px-6 py-5">
            <h2 className="font-display text-xl font-extrabold">Programul de azi</h2>
            <Link href="/coordonator/programari" className="text-sm font-bold text-primary hover:text-navy">
              Vezi tot →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[15px]">
              <thead>
                <tr className="border-y border-[#E3E8EF] bg-[#F7F9FB] text-left text-xs font-bold tracking-[0.12em] text-slate-500">
                  <th className="w-[12%] px-6 py-3">ORA</th>
                  <th className="w-[18%] px-3 py-3">COPIL</th>
                  <th className="w-[20%] px-3 py-3">TERAPEUT</th>
                  <th className="w-[22%] px-3 py-3">TIP</th>
                  <th className="w-[28%] px-3 py-3 pr-6">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1F5]">
                {programariAzi.map((p) => {
                  const stins = p.status === "anulata";
                  return (
                    <tr key={p.id} className={`transition hover:bg-[#F2F8FD] ${stins ? "text-slate-400" : ""}`}>
                      <td className="px-6 py-3.5 tabular-nums">{p.ora}</td>
                      <td className="px-3 py-3.5 font-bold">{p.copil}</td>
                      <td className="px-3 py-3.5">{p.terapeut}</td>
                      <td className="px-3 py-3.5 text-slate-500">{p.tip}</td>
                      <td className="px-3 py-3.5 pr-6">
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${chipStatus[p.status]}`}>
                            {etichetaStatus[p.status]}
                          </span>
                          {p.deAprobat && (
                            <span className="rounded-full bg-orange-50 px-3 py-1 text-[13px] font-bold text-brand-orange-dark">
                              De aprobat
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}