import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  programariAzi,
  terapeuti,
  nrExceptiiInAsteptare,
  type StatusProgramare,
} from "@/lib/mock/coordonator";

const etichetaStatus: Record<StatusProgramare, string> = {
  programata: "Programată",
  activa: "Activă",
  finalizata: "Finalizată",
  anulata: "Anulată",
  absent: "Absent",
};

const culoareStatus: Record<StatusProgramare, string> = {
  programata: "bg-slate-100 text-slate-700",
  activa: "bg-primary/10 text-primary",
  finalizata: "bg-emerald-50 text-emerald-700",
  anulata: "bg-slate-100 text-slate-500 line-through",
  absent: "bg-rose-50 text-rose-700",
};

export default function PanouCoordonator() {
  const active = programariAzi.filter((p) => p.status === "activa").length;
  const disponibili = terapeuti.filter((t) => !t.inSesiune).length;

  const carduri = [
    { titlu: "Programări astăzi", valoare: programariAzi.length, href: "/coordonator/programari" },
    { titlu: "Sesiuni active", valoare: active, href: "/coordonator/live?filtru=active" },
    { titlu: "Terapeuți disponibili", valoare: disponibili, href: "/coordonator/live?filtru=disponibili" },
    { titlu: "Aprobări în așteptare", valoare: nrExceptiiInAsteptare, href: "/coordonator/aprobari", accent: true },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <h1 className="text-2xl font-semibold">Panou general</h1>

      {/* Carduri clickabile: fiecare duce la pagina filtrată */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {carduri.map((c) => {
          const evidentiat = c.accent && c.valoare > 0;
          return (
            <Link key={c.titlu} href={c.href}>
              <Card
                className={`h-full transition hover:-translate-y-0.5 hover:shadow-md ${
                  evidentiat ? "border-[#F8871C]/50" : ""
                }`}
              >
                <CardContent>
                  <div className={`text-4xl font-semibold ${evidentiat ? "text-[#C2560F]" : ""}`}>
                    {c.valoare}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">{c.titlu}</div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Programul de azi */}
      <Card className="mt-8">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Programul de azi</CardTitle>
          <Link href="/coordonator/programari" className="text-sm font-medium text-primary hover:underline">
            Vezi tot →
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y">
            {programariAzi.map((p) => (
              <li key={p.id} className="flex items-center gap-4 px-6 py-3">
                <div className="w-16 shrink-0">
                  <div className="font-semibold">{p.ora}</div>
                  <div className="text-xs text-muted-foreground">{p.durataMin} min</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{p.copil}</div>
                  <div className="truncate text-sm text-muted-foreground">
                    {p.tip} · {p.terapeut}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant="outline" className={`border-transparent ${culoareStatus[p.status]}`}>
                    {etichetaStatus[p.status]}
                  </Badge>
                  {p.deAprobat && (
                    <Badge variant="outline" className="border-transparent bg-[#F8871C]/15 text-[#C2560F]">
                      De aprobat
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}