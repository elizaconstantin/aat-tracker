"use client";

import { useState, type ChangeEvent } from "react";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { terapeuti, type Programare } from "@/lib/mock/coordonator";

type RandImport = {
  nr: number;
  ora: string;
  durataMin: number;
  copil: string;
  terapeut: string;
  tip: string;
  erori: string[];
  avertismente: string[];
};

type Camp = "ora" | "durataMin" | "copil" | "terapeut" | "tip";

// Normalizează textul: fără diacritice, litere mici, fără spații la capete
const norm = (s: unknown) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Ce denumiri de coloane acceptăm din Excel
const coloane: Record<string, Camp> = {
  ora: "ora",
  "ora inceput": "ora",
  start: "ora",
  durata: "durataMin",
  "durata (min)": "durataMin",
  "durata min": "durataMin",
  minute: "durataMin",
  copil: "copil",
  "nume copil": "copil",
  terapeut: "terapeut",
  tip: "tip",
  "tip terapie": "tip",
  terapie: "tip",
};

function citesteOra(v: unknown): string {
  if (typeof v === "number") {
    // Excel păstrează orele ca fracțiune din zi (0.375 = 09:00)
    const total = Math.round((v % 1) * 24 * 60);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }
  const m = String(v ?? "").match(/(\d{1,2})[:.](\d{2})/);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
}

const inMinute = (ora: string) => {
  const [h, m] = ora.split(":").map(Number);
  return h * 60 + m;
};

const seSuprapun = (a: { ora: string; durataMin: number }, b: { ora: string; durataMin: number }) => {
  const a0 = inMinute(a.ora);
  const b0 = inMinute(b.ora);
  return a0 < b0 + b.durataMin && b0 < a0 + a.durataMin;
};

export default function ImportOrar({
  existente,
  onImport,
  onRenunta,
}: {
  existente: Programare[];
  onImport: (noi: Programare[]) => void;
  onRenunta: () => void;
}) {
  const [numeFisier, setNumeFisier] = useState("");
  const [randuri, setRanduri] = useState<RandImport[] | null>(null);

  async function laFisier(e: ChangeEvent<HTMLInputElement>) {
    const fisier = e.target.files?.[0];
    if (!fisier) return;
    setNumeFisier(fisier.name);

    const wb = XLSX.read(await fisier.arrayBuffer());
    const ws = wb.Sheets[wb.SheetNames[0]];
    const brute = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
    const numeTerapeuti = terapeuti.map((t) => norm(t.nume));

    const rezultat: RandImport[] = brute.map((r, i) => {
      const rand: RandImport = {
        nr: i + 2, // rândul 1 din Excel e antetul
        ora: "",
        durataMin: 50,
        copil: "",
        terapeut: "",
        tip: "Terapie individuală",
        erori: [],
        avertismente: [],
      };
      for (const [cheie, valoare] of Object.entries(r)) {
        const camp = coloane[norm(cheie)];
        if (!camp) continue;
        if (camp === "ora") rand.ora = citesteOra(valoare);
        else if (camp === "durataMin") rand.durataMin = Number(valoare) || 50;
        else if (String(valoare).trim()) rand[camp] = String(valoare).trim();
      }
      if (!rand.copil) rand.erori.push("Lipsește copilul");
      if (!rand.terapeut) rand.erori.push("Lipsește terapeutul");
      if (!rand.ora) rand.erori.push("Ora lipsește sau e invalidă");
      if (rand.terapeut && !numeTerapeuti.includes(norm(rand.terapeut)))
        rand.avertismente.push("Terapeut necunoscut în sistem");
      return rand;
    });

    // Un copil nu poate avea două programări suprapuse (nici cu cele existente, nici în fișier)
    const ocupate = existente
      .filter((p) => p.status !== "anulata" && p.status !== "absent")
      .map((p) => ({ copil: p.copil, ora: p.ora, durataMin: p.durataMin }));
    for (const r of rezultat) {
      if (r.erori.length) continue;
      const conflict = ocupate.find((o) => norm(o.copil) === norm(r.copil) && seSuprapun(o, r));
      if (conflict) r.erori.push(`Copilul are deja o programare la ${conflict.ora}`);
      else ocupate.push({ copil: r.copil, ora: r.ora, durataMin: r.durataMin });
    }

    setRanduri(rezultat);
  }

  function descarcaModel() {
    const ws = XLSX.utils.json_to_sheet([
      { Ora: "14:00", "Durata (min)": 50, Copil: "Ioana R.", Terapeut: "Ana Popescu", "Tip terapie": "Logopedie" },
      { Ora: "14:00", "Durata (min)": 50, Copil: "Radu T.", Terapeut: "Mihai Rusu", "Tip terapie": "Terapie individuală" },
      { Ora: "15:00", "Durata (min)": 50, Copil: "Ioana R.", Terapeut: "Irina Mureșan", "Tip terapie": "Terapie ocupațională" },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orar");
    XLSX.writeFile(wb, "model-orar-aat.xlsx");
  }

  const valide = randuri?.filter((r) => r.erori.length === 0) ?? [];
  const cuErori = randuri?.filter((r) => r.erori.length > 0) ?? [];

  function confirma() {
    onImport(
      valide.map((r) => ({
        id: `imp-${Date.now()}-${r.nr}`,
        ora: r.ora,
        durataMin: r.durataMin,
        copil: r.copil,
        terapeut: r.terapeut,
        tip: r.tip,
        status: "programata",
      }))
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-sm font-medium text-primary hover:bg-primary/10">
          <FileSpreadsheet className="size-5" />
          {numeFisier || "Alege fișierul Excel (.xlsx)"}
          <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={laFisier} />
        </label>
        <Button variant="ghost" size="sm" onClick={descarcaModel}>
          <Download className="size-4" /> Descarcă model
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Coloane acceptate: Ora, Durata (min), Copil, Terapeut, Tip terapie.
      </p>

      {randuri && randuri.length === 0 && (
        <p className="text-sm text-rose-700">Fișierul nu conține rânduri de importat.</p>
      )}

      {randuri && randuri.length > 0 && (
        <>
          <div className="text-sm">
            <span className="font-medium text-emerald-700">{valide.length} rânduri valide</span>
            {cuErori.length > 0 && (
              <span className="font-medium text-rose-700"> · {cuErori.length} cu erori (nu se importă)</span>
            )}
          </div>
          <div className="max-h-72 overflow-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Rând</th>
                  <th className="px-3 py-2">Ora</th>
                  <th className="px-3 py-2">Copil</th>
                  <th className="px-3 py-2">Terapeut</th>
                  <th className="px-3 py-2">Tip</th>
                  <th className="px-3 py-2">Verificare</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {randuri.map((r) => (
                  <tr key={r.nr} className={r.erori.length ? "bg-rose-50/60" : ""}>
                    <td className="px-3 py-2 text-muted-foreground">{r.nr}</td>
                    <td className="px-3 py-2">
                      {r.ora || "—"} <span className="text-xs text-muted-foreground">({r.durataMin} min)</span>
                    </td>
                    <td className="px-3 py-2">{r.copil || "—"}</td>
                    <td className="px-3 py-2">{r.terapeut || "—"}</td>
                    <td className="px-3 py-2">{r.tip}</td>
                    <td className="px-3 py-2">
                      {r.erori.length > 0 ? (
                        <span className="text-rose-700">{r.erori.join("; ")}</span>
                      ) : r.avertismente.length > 0 ? (
                        <span className="text-[#C2560F]">{r.avertismente.join("; ")}</span>
                      ) : (
                        <span className="text-emerald-700">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onRenunta}>
          Renunță
        </Button>
        <Button onClick={confirma} disabled={valide.length === 0}>
          Importă {valide.length > 0 ? `${valide.length} programări` : ""}
        </Button>
      </div>
    </div>
  );
}