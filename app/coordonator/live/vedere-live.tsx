"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sesiuniActive, terapeuti, programariAzi } from "@/lib/mock/coordonator";

const INCARCAT_LA = Date.now();

export type FiltruLive = "toate" | "active" | "disponibili";

function formatDurata(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${min} min : ${sec.toString().padStart(2, "0")} sec`;
}

export default function VedereLive({ filtruInitial }: { filtruInitial: FiltruLive }) {
  const [filtru, setFiltru] = useState<FiltruLive>(filtruInitial);
  const [disponibiliDeschis, setDisponibiliDeschis] = useState(false);
  const [acum, setAcum] = useState<number | null>(null);

useEffect(() => {
    const tick = () => setAcum(Date.now());
    const prima = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(prima);
      clearInterval(id);
    };
  }, []);
  const disponibili = terapeuti.filter((t) => !t.inSesiune);
  const urmatoarea = (nume: string) =>
    programariAzi.find((p) => p.terapeut === nume && p.status === "programata")?.ora;

  const taburi: { cheie: FiltruLive; eticheta: string; numar?: number }[] = [
    { cheie: "toate", eticheta: "Toți" },
    { cheie: "active", eticheta: "În sesiune", numar: sesiuniActive.length },
    { cheie: "disponibili", eticheta: "Disponibili", numar: disponibili.length },
  ];

  const listaDisponibili = (
    <ul className="divide-y">
      {disponibili.map((t) => {
        const ora = urmatoarea(t.nume);
        return (
          <li key={t.id} className="flex items-center justify-between gap-4 px-6 py-3">
            <div>
              <div className="font-medium">{t.nume}</div>
              <div className="text-sm text-muted-foreground">
                {ora ? `Următoarea programare: ${ora}` : "Nicio programare rămasă azi"}
              </div>
            </div>
            <Badge variant="outline" className="border-transparent bg-slate-100 text-slate-700">
              Disponibil
            </Badge>
          </li>
        );
      })}
    </ul>
  );

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <Link href="/coordonator" className="text-sm text-muted-foreground hover:text-primary">
        ← Panou general
      </Link>
      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-semibold">Monitorizare live</h1>
        <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          <span className="size-2 animate-pulse rounded-full bg-primary" /> Live
        </span>
      </div>

      {/* Taburi */}
      <div className="mt-6 flex flex-wrap gap-2">
        {taburi.map((t) => {
          const activ = filtru === t.cheie;
          return (
            <button
              key={t.cheie}
              onClick={() => setFiltru(t.cheie)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                activ
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-slate-200 bg-white text-slate-700 hover:border-primary/40"
              }`}
            >
              {t.eticheta}
              {t.numar !== undefined && (
                <span className={activ ? " opacity-80" : " text-muted-foreground"}> {t.numar}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sesiuni în desfășurare */}
      {filtru !== "disponibili" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Sesiuni în desfășurare</CardTitle>
            <CardDescription>{sesiuniActive.length} active acum</CardDescription>
          </CardHeader>
          <CardContent>
            {sesiuniActive.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nicio sesiune activă în acest moment.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {sesiuniActive.map((s) => {
                            const scurs =
                    acum !== null ? acum - INCARCAT_LA + s.pornitaAcumMin * 60_000 : null;
                  const procent =
                    scurs !== null ? Math.min(100, (scurs / (s.durataPlanificataMin * 60_000)) * 100) : 0;
                  return (
                    <div key={s.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium">{s.terapeut}</div>
                          <div className="text-sm text-muted-foreground">
                            {s.copil} · {s.tip}
                          </div>
                          <div className="text-sm text-muted-foreground">{s.sala}</div>
                        </div>
                        <Badge variant="outline" className="border-transparent bg-primary/10 text-primary">
                          În sesiune
                        </Badge>
                      </div>
                      <div className="mt-4 text-2xl font-semibold tabular-nums text-primary">
                        {scurs !== null ? formatDurata(scurs) : "—"}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${procent}%` }} />
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Planificat: {s.durataPlanificataMin} min
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Disponibili: restrânsă în „Toți”, deschisă în „Disponibili” */}
      {filtru === "toate" && (
        <Card className="mt-4">
          <button
            onClick={() => setDisponibiliDeschis((d) => !d)}
            className="flex w-full items-center justify-between px-6 text-left"
          >
            <span className="font-semibold">Disponibili ({disponibili.length})</span>
            <ChevronDown className={`size-5 transition ${disponibiliDeschis ? "rotate-180" : ""}`} />
          </button>
          {disponibiliDeschis && <CardContent className="p-0">{listaDisponibili}</CardContent>}
        </Card>
      )}

      {filtru === "disponibili" && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Terapeuți disponibili</CardTitle>
            <CardDescription>Fără sesiune activă. Verifică și orarul înainte de o programare nouă.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">{listaDisponibili}</CardContent>
        </Card>
      )}
    </main>
  );
}