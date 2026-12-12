"use client";

import { useState } from "react";
import Link from "next/link";
import { Ban, UserX } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { programariAzi, type Programare, type StatusProgramare } from "@/lib/mock/coordonator";

type ProgramareCuMotiv = Programare & { motiv?: string };
type Actiune = "anulare" | "absent";
type Filtru = "toate" | StatusProgramare;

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

const filtre: { cheie: Filtru; eticheta: string }[] = [
  { cheie: "toate", eticheta: "Toate" },
  { cheie: "programata", eticheta: "Programate" },
  { cheie: "activa", eticheta: "Active" },
  { cheie: "finalizata", eticheta: "Finalizate" },
  { cheie: "anulata", eticheta: "Anulate" },
  { cheie: "absent", eticheta: "Absențe" },
];

const motiveAnulare = ["Anulat de familie", "Anulat de asociație", "Terapeut indisponibil"];

export default function Programari() {
  const [lista, setLista] = useState<ProgramareCuMotiv[]>(programariAzi);
  const [filtru, setFiltru] = useState<Filtru>("toate");
  const [tinta, setTinta] = useState<{ p: ProgramareCuMotiv; actiune: Actiune } | null>(null);
  const [motiv, setMotiv] = useState("");

  const numar = (f: Filtru) =>
    f === "toate" ? lista.length : lista.filter((p) => p.status === f).length;
  const vizibile = filtru === "toate" ? lista : lista.filter((p) => p.status === filtru);

  const azi = new Date().toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function deschide(p: ProgramareCuMotiv, actiune: Actiune) {
    setTinta({ p, actiune });
    setMotiv(actiune === "anulare" ? "Anulat de familie" : "");
  }

  function confirma() {
    if (!tinta || !motiv.trim()) return;
    const statusNou: StatusProgramare = tinta.actiune === "anulare" ? "anulata" : "absent";
    setLista((l) =>
      l.map((p) => (p.id === tinta.p.id ? { ...p, status: statusNou, motiv: motiv.trim() } : p))
    );
    setTinta(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <Link href="/coordonator" className="text-sm text-muted-foreground hover:text-primary">
        ← Panou general
      </Link>
      <h1 className="mt-2 text-2xl font-semibold">Programări</h1>
      <p className="mt-1 text-sm capitalize text-muted-foreground">{azi}</p>

      {/* Filtre pe status */}
      <div className="mt-6 flex flex-wrap gap-2">
        {filtre.map((f) => {
          const activ = filtru === f.cheie;
          return (
            <button
              key={f.cheie}
              onClick={() => setFiltru(f.cheie)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                activ
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-slate-200 bg-white text-slate-700 hover:border-primary/40"
              }`}
            >
              {f.eticheta} <span className={activ ? "opacity-80" : "text-muted-foreground"}>{numar(f.cheie)}</span>
            </button>
          );
        })}
      </div>

      {/* Lista */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Programul zilei</CardTitle>
          <CardDescription>{vizibile.length} programări afișate</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {vizibile.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">Nicio programare pentru acest filtru.</p>
          ) : (
            <ul className="divide-y">
              {vizibile.map((p) => (
                <li key={p.id} className="flex flex-col gap-3 px-6 py-3 md:flex-row md:items-center">
                  <div className="w-16 shrink-0">
                    <div className="font-semibold">{p.ora}</div>
                    <div className="text-xs text-muted-foreground">{p.durataMin} min</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{p.copil}</div>
                    <div className="truncate text-sm text-muted-foreground">
                      {p.tip} · {p.terapeut}
                    </div>
                    {p.motiv && <div className="text-sm text-muted-foreground">Motiv: „{p.motiv}”</div>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={`border-transparent ${culoareStatus[p.status]}`}>
                      {etichetaStatus[p.status]}
                    </Badge>
                    {p.deAprobat && (
                      <Badge variant="outline" className="border-transparent bg-[#F8871C]/15 text-[#C2560F]">
                        De aprobat
                      </Badge>
                    )}
                    {p.status === "programata" && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => deschide(p, "anulare")}>
                          <Ban className="size-4" /> Anulează
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => deschide(p, "absent")}>
                          <UserX className="size-4" /> Absent
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Fereastra de anulare / absență */}
      <Dialog
        open={tinta !== null}
        onOpenChange={(open) => {
          if (!open) setTinta(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tinta?.actiune === "anulare" ? "Anulează programarea" : "Marchează absența"}</DialogTitle>
            <DialogDescription>
              {tinta?.p.copil} · {tinta?.p.ora} · {tinta?.p.terapeut}.{" "}
              {tinta?.actiune === "absent"
                ? "Marchează absența doar după ce ai clarificat cu familia. Lipsa unui start nu înseamnă automat absență."
                : "Programarea rămâne în istoric, cu motivul anulării."}
            </DialogDescription>
          </DialogHeader>

          {tinta?.actiune === "anulare" && (
            <div className="flex flex-wrap gap-2">
              {motiveAnulare.map((m) => (
                <button
                  key={m}
                  onClick={() => setMotiv(m)}
                  className={`rounded-full border px-3 py-1 text-sm transition ${
                    motiv === m
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-slate-200 hover:border-primary/40"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="motiv" className="text-sm font-medium">
              Motiv <span className="text-rose-600">*</span>
            </label>
            <Textarea
              id="motiv"
              placeholder={
                tinta?.actiune === "absent"
                  ? "Ex: Copilul nu s-a prezentat, familia nu a anunțat"
                  : "Detalii despre anulare"
              }
              value={motiv}
              onChange={(ev) => setMotiv(ev.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTinta(null)}>
              Renunță
            </Button>
            <Button onClick={confirma} disabled={!motiv.trim()}>
              Confirmă
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}