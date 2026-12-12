"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { CalendarOff, Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sedinteRaport, zileLibere, type SedintaRaport, type ZiLibera } from "@/lib/mock/conducere";

type Perioada = "zi" | "saptamana" | "luna" | "an";

const etichetaPerioada: Record<Perioada, string> = {
  zi: "Zi",
  saptamana: "Săptămână",
  luna: "Lună",
  an: "An",
};

const etichetaStatus: Record<SedintaRaport["status"], string> = {
  programata: "Programată",
  finalizata: "Efectuată",
  anulata: "Anulată",
  absent: "Absent",
};

const culoareStatus: Record<SedintaRaport["status"], string> = {
  programata: "bg-slate-100 text-slate-700",
  finalizata: "bg-emerald-50 text-emerald-700",
  anulata: "bg-slate-100 text-slate-500",
  absent: "bg-rose-50 text-rose-700",
};

const etichetaZiLibera: Record<ZiLibera["tip"], string> = {
  concediu: "Concediu",
  medical: "Medical",
  nelucratoare: "Zi nelucrătoare",
};

const selectClass =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const copii = Array.from(new Set(sedinteRaport.map((s) => s.copil))).sort();
const terapeutiLista = Array.from(new Set(sedinteRaport.map((s) => s.terapeut))).sort();

// ---- Lucrul cu datele (în UTC, ca să nu sară zilele din cauza fusului orar) ----
const zi = (s: string) => new Date(s + "T00:00:00Z");
const iso = (d: Date) => d.toISOString().slice(0, 10);
const afiseaza = (s: string) =>
  zi(s).toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function aziLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function interval(p: Perioada, ref: string): [string, string] {
  const d = zi(ref);
  if (p === "zi") return [ref, ref];
  if (p === "saptamana") {
    const zileDeLaLuni = (d.getUTCDay() + 6) % 7;
    const start = new Date(d);
    start.setUTCDate(d.getUTCDate() - zileDeLaLuni);
    const sfarsit = new Date(start);
    sfarsit.setUTCDate(start.getUTCDate() + 6);
    return [iso(start), iso(sfarsit)];
  }
  if (p === "luna") {
    const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
    const sfarsit = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
    return [iso(start), iso(sfarsit)];
  }
  return [`${d.getUTCFullYear()}-01-01`, `${d.getUTCFullYear()}-12-31`];
}

const suma = (l: SedintaRaport[], camp: "minPlanificate" | "minReale") => l.reduce((t, s) => t + s[camp], 0);
const ore = (min: number) => `${(min / 60).toFixed(1).replace(".", ",")} h`;

export default function Rapoarte() {
  const [perioada, setPerioada] = useState<Perioada>("luna");
  const [ref, setRef] = useState(aziLocal);
  const [copil, setCopil] = useState("");
  const [terapeut, setTerapeut] = useState("");

  const [start, sfarsit] = interval(perioada, ref || aziLocal());

  const randuri = sedinteRaport
    .filter(
      (s) =>
        s.data >= start &&
        s.data <= sfarsit &&
        (!copil || s.copil === copil) &&
        (!terapeut || s.terapeut === terapeut)
    )
    .sort((a, b) => (a.data + a.ora).localeCompare(b.data + b.ora));

  const efectuate = randuri.filter((s) => s.status === "finalizata");
  const sumar = {
    programari: randuri.length,
    efectuate: efectuate.length,
    anulari: randuri.filter((s) => s.status === "anulata").length,
    absente: randuri.filter((s) => s.status === "absent").length,
    minPlanificate: suma(efectuate, "minPlanificate"),
    minReale: suma(efectuate, "minReale"),
  };

  const libere = zileLibere.filter(
    (z) => z.data >= start && z.data <= sfarsit && (!terapeut || !z.persoana || z.persoana === terapeut)
  );

  function exporta() {
    const wb = XLSX.utils.book_new();

    const foaieSumar = XLSX.utils.aoa_to_sheet([
      ["Raport activitate – Asociația Autism Transilvania"],
      [],
      ["Perioadă", `${etichetaPerioada[perioada]} (${start} – ${sfarsit})`],
      ["Copil", copil || "Toți copiii"],
      ["Terapeut", terapeut || "Toți terapeuții"],
      [],
      ["Programări", sumar.programari],
      ["Ședințe efectuate", sumar.efectuate],
      ["Anulări", sumar.anulari],
      ["Absențe", sumar.absente],
      ["Minute planificate (ședințe efectuate)", sumar.minPlanificate],
      ["Minute reale (ședințe efectuate)", sumar.minReale],
    ]);
    foaieSumar["!cols"] = [{ wch: 40 }, { wch: 36 }];
    XLSX.utils.book_append_sheet(wb, foaieSumar, "Sumar");

    const foaieSedinte = XLSX.utils.json_to_sheet(
      randuri.map((s) => ({
        Data: s.data,
        Ora: s.ora,
        Copil: s.copil,
        Terapeut: s.terapeut,
        "Tip terapie": s.tip,
        Status: etichetaStatus[s.status],
        "Minute planificate": s.minPlanificate,
        "Minute reale": s.minReale,
        Motiv: s.motiv ?? "",
      }))
    );
    foaieSedinte["!cols"] = [
      { wch: 12 }, { wch: 7 }, { wch: 16 }, { wch: 18 }, { wch: 22 },
      { wch: 12 }, { wch: 18 }, { wch: 14 }, { wch: 40 },
    ];
    XLSX.utils.book_append_sheet(wb, foaieSedinte, "Ședințe");

    const peTerapeut = Array.from(new Set(randuri.map((s) => s.terapeut))).map((t) => {
      const ale = randuri.filter((s) => s.terapeut === t);
      const ef = ale.filter((s) => s.status === "finalizata");
      return {
        Terapeut: t,
        "Programări": ale.length,
        "Ședințe efectuate": ef.length,
        "Anulări": ale.filter((s) => s.status === "anulata").length,
        "Absențe": ale.filter((s) => s.status === "absent").length,
        "Minute planificate": suma(ef, "minPlanificate"),
        "Minute reale": suma(ef, "minReale"),
      };
    });
    const foaieTerapeut = XLSX.utils.json_to_sheet(peTerapeut);
    foaieTerapeut["!cols"] = [{ wch: 18 }, { wch: 12 }, { wch: 18 }, { wch: 10 }, { wch: 10 }, { wch: 18 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, foaieTerapeut, "Pe terapeut");

    const foaieLibere = XLSX.utils.json_to_sheet(
      libere.map((z) => ({
        Data: z.data,
        Tip: etichetaZiLibera[z.tip],
        "Persoană": z.persoana ?? "Toată asociația",
        Descriere: z.descriere,
      })),
      { header: ["Data", "Tip", "Persoană", "Descriere"] }
    );
    foaieLibere["!cols"] = [{ wch: 12 }, { wch: 16 }, { wch: 20 }, { wch: 32 }];
    XLSX.utils.book_append_sheet(wb, foaieLibere, "Zile libere");

    XLSX.writeFile(wb, `raport-aat-${perioada}-${start}.xlsx`);
  }

  const carduri = [
    { titlu: "Programări", valoare: String(sumar.programari) },
    { titlu: "Ședințe efectuate", valoare: String(sumar.efectuate) },
    { titlu: "Anulări", valoare: String(sumar.anulari) },
    { titlu: "Absențe", valoare: String(sumar.absente) },
    { titlu: "Minute planificate", valoare: String(sumar.minPlanificate), detaliu: ore(sumar.minPlanificate) },
    { titlu: "Minute reale", valoare: String(sumar.minReale), detaliu: ore(sumar.minReale), accent: true },
  ];

  return (
    <main className="p-6 md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Rapoarte</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Interval: {afiseaza(start)} – {afiseaza(sfarsit)}
          </p>
        </div>
        <Button onClick={exporta} disabled={randuri.length === 0 && libere.length === 0}>
          <Download className="size-4" /> Exportă în Excel
        </Button>
      </div>

      {/* Filtre */}
      <Card className="mt-6">
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <span className="text-sm font-medium">Perioadă</span>
            <div className="flex rounded-md border border-input p-0.5">
              {(Object.keys(etichetaPerioada) as Perioada[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPerioada(p)}
                  className={`flex-1 rounded px-2 py-1 text-sm font-medium transition ${
                    perioada === p ? "bg-primary text-primary-foreground" : "text-slate-600 hover:text-primary"
                  }`}
                >
                  {etichetaPerioada[p]}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ref" className="text-sm font-medium">
              Dată de referință
            </label>
            <Input id="ref" type="date" value={ref} onChange={(e) => setRef(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="copil" className="text-sm font-medium">
              Copil
            </label>
            <select id="copil" className={selectClass} value={copil} onChange={(e) => setCopil(e.target.value)}>
              <option value="">Toți copiii</option>
              {copii.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="terapeut" className="text-sm font-medium">
              Terapeut
            </label>
            <select id="terapeut" className={selectClass} value={terapeut} onChange={(e) => setTerapeut(e.target.value)}>
              <option value="">Toți terapeuții</option>
              {terapeutiLista.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Sumar */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {carduri.map((c) => (
          <Card key={c.titlu}>
            <CardContent>
              <div className={`text-3xl font-semibold tabular-nums ${c.accent ? "text-primary" : ""}`}>{c.valoare}</div>
              <div className="mt-1 text-sm text-muted-foreground">{c.titlu}</div>
              {c.detaliu && <div className="text-xs text-muted-foreground">{c.detaliu}</div>}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabelul ședințelor */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Detaliile raportului</CardTitle>
          <CardDescription>
            {randuri.length} programări · minutele planificate și reale se calculează doar pentru ședințele efectuate
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {randuri.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">Nicio programare pentru filtrele alese.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y bg-slate-50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-6 py-2 font-medium">Data</th>
                    <th className="px-3 py-2 font-medium">Copil</th>
                    <th className="px-3 py-2 font-medium">Terapeut</th>
                    <th className="px-3 py-2 font-medium">Tip</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 text-right font-medium">Planificat</th>
                    <th className="px-6 py-2 text-right font-medium">Real</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {randuri.map((s) => {
                    const prescurtat = s.status === "finalizata" && s.minReale < s.minPlanificate * 0.85;
                    return (
                      <tr key={s.id}>
                        <td className="whitespace-nowrap px-6 py-2.5">
                          {afiseaza(s.data)} <span className="text-muted-foreground">· {s.ora}</span>
                        </td>
                        <td className="px-3 py-2.5 font-medium">{s.copil}</td>
                        <td className="px-3 py-2.5">{s.terapeut}</td>
                        <td className="px-3 py-2.5 text-muted-foreground">{s.tip}</td>
                        <td className="px-3 py-2.5">
                          <Badge variant="outline" className={`border-transparent ${culoareStatus[s.status]}`}>
                            {etichetaStatus[s.status]}
                          </Badge>
                          {s.motiv && <div className="mt-0.5 text-xs text-muted-foreground">{s.motiv}</div>}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{s.minPlanificate} min</td>
                        <td
                          className={`px-6 py-2.5 text-right tabular-nums ${
                            prescurtat ? "font-medium text-[#C2560F]" : ""
                          }`}
                        >
                          {s.status === "finalizata" ? `${s.minReale} min` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Zile libere, afișate separat */}
      {libere.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarOff className="size-5 text-muted-foreground" /> Concedii și zile nelucrătoare
            </CardTitle>
            <CardDescription>Se evidențiază separat în raport și în export.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {libere.map((z) => (
                <li key={z.data + (z.persoana ?? "")} className="flex flex-wrap items-center gap-3 px-6 py-2.5 text-sm">
                  <span className="w-28 shrink-0">{afiseaza(z.data)}</span>
                  <Badge variant="outline" className="border-transparent bg-slate-100 text-slate-700">
                    {etichetaZiLibera[z.tip]}
                  </Badge>
                  <span className="font-medium">{z.persoana ?? "Toată asociația"}</span>
                  <span className="text-muted-foreground">{z.descriere}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </main>
  );
}