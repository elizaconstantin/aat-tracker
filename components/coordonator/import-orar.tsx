"use client";

import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUrl } from "@/lib/api";
import { useUser } from "@/lib/auth";

type Rezultat = { week_start: string; appointments_created: number; duplicates_skipped: number; conflicts_skipped: number; children_created: string[]; therapists_created: string[] };

export default function ImportOrar({ zi, onGata, onRenunta }: { zi: string; onGata: (ziua: string) => void; onRenunta: () => void }) {
  const token = useUser().user?.token;
  const [fisier, setFisier] = useState<File | null>(null);
  const [r, setR] = useState<Rezultat | null>(null);
  const [eroare, setEroare] = useState("");

  async function trimite(dryRun: boolean) {
    if (!fisier) return;
    const corp = new FormData();
    corp.append("file", fisier);
    // în weekend importăm săptămâna următoare, nu pe cea încheiată
    const d = new Date(`${zi}T12:00:00`);
    if (d.getDay() === 6) d.setDate(d.getDate() + 2);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    setEroare("");
    const res = await fetch(`${apiUrl()}/schedule/import?dry_run=${dryRun}&week_start=${d.toLocaleDateString("sv-SE")}`, {
      method: "POST", headers: { Authorization: `Bearer ${token}` }, body: corp,
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok) return setEroare(typeof data?.detail === "string" ? data.detail : "Importul nu a reușit.");
    if (dryRun) setR(data);
    else onGata(data.week_start);
  }

  return (
    <div className="space-y-4 text-sm">
      <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-sm font-medium text-primary hover:bg-primary/10">
        <FileSpreadsheet className="size-5" />
        {fisier?.name ?? "Alege fișierul Excel (.xlsx)"}
        <input type="file" accept=".xlsx" className="hidden" onChange={(e) => { setFisier(e.target.files?.[0] ?? null); setR(null); }} />
      </label>
      {eroare && <p className="text-rose-700">{eroare}</p>}
      {r && (
        <p>Săptămâna din {r.week_start}: <b>{r.appointments_created} programări noi</b>, {r.duplicates_skipped} duplicate, {r.conflicts_skipped} conflicte, {r.children_created.length} copii noi, {r.therapists_created.length} terapeuți noi.</p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onRenunta}>Renunță</Button>
        <Button disabled={!fisier} onClick={() => trimite(!r)}>{r ? "Importă" : "Verifică fișierul"}</Button>
      </div>
    </div>
  );
}
