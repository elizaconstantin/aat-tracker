"use client";

import { useState, type ChangeEvent } from "react";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AZI, terapeuti, type Programare } from "@/lib/mock/coordonator";

type RandImport = {
  nr: number;
  data: string;
  ora: string;
  durataMin: number;
  copil: string;
  terapeut: string;
  tip: string;
  erori: string[];
  avertismente: string[];
};

type Camp = "data" | "ora" | "durataMin" | "copil" | "terapeut" | "tip";

const norm = (s: unknown) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const coloane: Record<string, Camp> = {
  data: "data",
  ziua: "data",
  "data programarii": "data",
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

const pad = (n: number) => String(n).padStart(2, "0");

function citesteData(v: unknown, implicit: string): string {
  if (v === "" || v === null || v === undefined) return implicit;
  if (typeof v === "number") {
    // Excel păstrează datele ca număr de zile de la 30.12.1899
    const d = new Date(Math.round((v - 25569) * 86400 * 1000));
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${pad(Number(m[2]))}-${pad(Number(m[3]))}`;
  m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) return `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  return "";
}

function citesteOra(v: unknown): string {
  if (typeof v === "number") {
    const total = Math.round((v % 1) * 24 * 60);
    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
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
  dataImplicita,
  onImport,
  onRenunta,
}: {
  existente: Programare[];
  dataImplicita: string;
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
        nr: i + 2,
        data: dataImplicita,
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
        if (camp === "data") rand.data = citesteData(valoare, dataImplicita);
        else if (camp === "ora") rand.ora = citesteOra(valoare);
        else if (camp === "durataMin") rand.durataMin = Number(valoare) || 50;
        else if (String(valoare).trim()) rand[camp] = String(valoare).trim();
      }
      if (!rand.data) rand.erori.push("Data e invalidă");
      else if (rand.data < AZI) rand.erori.push("Data e în trecut");
      if (!rand.copil) rand.erori.push("Lipsește copilul");
      if (!rand.terapeut) rand.erori.push("Lipsește terapeutul");
      if (!rand.ora) rand.erori.push("Ora lipsește sau e invalidă");
      if (rand.terapeut && !numeTerapeuti.includes(norm(rand.terapeut)))
        rand.avertismente.push("Terapeut necunoscut în sistem");
      return rand;
    });

    // Un copil nu poate avea două programări suprapuse în aceeași zi
    const ocupate = existente
      .filter((p) => p.status !== "anulata" && p.status !== "absent")
      .map((p) => ({ copil: p.copil, data: p.data, ora: p.ora, durataMin: p.durataMin }));
    for (const r of rezultat) {
      if (r.erori.length) continue;
      const conflict = ocupate.find(
        (o) => o.data === r.data && norm(o.copil) === norm(r.copil) && seSuprapun(o, r)
      );
      if (conflict) r.erori.push(`Copilul are deja o programare la ${conflict.ora}`);
      else ocupate.push({ copil: r.copil, data: r.data, ora: r.ora, durataMin: r.durataMin });
    }

    setRanduri(rezultat);
  }

  function descarcaModel() {
    const ws = XLSX.utils.json_to_sheet([
      { Data: dataImplicita, Ora: "14:00", "Durata (min)": 50, Copil: "Ioana R.", Terapeut: "Ana Popescu", "Tip terapie": "Logopedie" },
      { Data: dataImplicita, Ora: "14:00", "Durata (min)": 50, Copil: "Radu T.", Terapeut: "Mihai Rusu", "Tip terapie": "Terapie individuală" },
      { Data: dataImplicita, Ora: "15:00", "Durata (min)": 50, Copil: "Ioana R.", Terapeut: "Irina Mureșan", "Tip terapie": "Terapie ocupațională" },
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
        data: r.data,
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
        Coloane acceptate: Data, Ora, Durata (min), Copil, Terapeut, Tip terapie. Fără coloana Data, programările
        intră pe ziua selectată.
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
                  <th className="px-3 py-2">Data</th>
                  <th className="px-3 py-2">Ora</th>
                  <th className="px-3 py-2">Copil</th>
                  <th className="px-3 py-2">Terapeut</th>
                  <th className="px-3 py-2">Verificare</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {randuri.map((r) => (
                  <tr key={r.nr} className={r.erori.length ? "bg-rose-50/60" : ""}>
                    <td className="px-3 py-2 text-muted-foreground">{r.nr}</td>
                    <td className="px-3 py-2 tabular-nums">{r.data || "—"}</td>
                    <td className="px-3 py-2">
                      {r.ora || "—"} <span className="text-xs text-muted-foreground">({r.durataMin} min)</span>
                    </td>
                    <td className="px-3 py-2">{r.copil || "—"}</td>
                    <td className="px-3 py-2">{r.terapeut || "—"}</td>
                    <td className="px-3 py-2">
                      {r.erori.length > 0 ? (
                        <span className="text-rose-700">{r.erori.join("; ")}</span>
                      ) : r.avertismente.length > 0 ? (
                        <span className="text-brand-orange-dark">{r.avertismente.join("; ")}</span>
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