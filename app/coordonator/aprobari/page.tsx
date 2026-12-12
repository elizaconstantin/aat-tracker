"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Pencil, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDateReale } from "@/lib/date-reale";
import { type ExceptieReala as Exceptie } from "@/lib/date-reale";
import { api } from "@/lib/api";

type ExceptieCuStare = Exceptie & {
  stare: "in_asteptare" | "aprobata" | "corectata";
  stopCorectat?: string;
  motivCorectie?: string;
};

const etichetaTip = {
  preluare: "Preluare",
  start_stop_suspect: "Start/stop suspect",
} as const;

export default function Aprobari() {
  const { exceptii, token, reincarca } = useDateReale();
  const [rezolvate, setRezolvate] = useState<ExceptieCuStare[]>([]);
  const [deCorectat, setDeCorectat] = useState<ExceptieCuStare | null>(null);
  const [oraNoua, setOraNoua] = useState("");
  const [motiv, setMotiv] = useState("");

  const inAsteptare: ExceptieCuStare[] = exceptii.map((e) => ({ ...e, stare: "in_asteptare" }));

  async function trimite(e: ExceptieCuStare, corp: object, rezultat: ExceptieCuStare) {
    try {
      await api(`/exceptions/${e.id}/approve`, { method: "POST", body: JSON.stringify(corp) }, token);
      setRezolvate((l) => [...l, rezultat]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Nu s-a putut salva.");
    }
    await reincarca();
  }

  function aproba(id: string) {
    const e = inAsteptare.find((x) => x.id === id);
    if (e) trimite(e, {}, { ...e, stare: "aprobata" });
  }

  function deschideCorectare(e: ExceptieCuStare) {
    setDeCorectat(e);
    setOraNoua(e.stop);
    setMotiv("");
  }

  function salveazaCorectare() {
    if (!deCorectat || !motiv.trim()) return;
    const final = new Date(deCorectat.endReal ?? Date.now());
    const [h, m] = oraNoua.split(":").map(Number);
    final.setHours(h, m, 0, 0);
    trimite(deCorectat, { end_real: final.toISOString(), note: motiv.trim() },
      { ...deCorectat, stare: "corectata", stopCorectat: oraNoua, motivCorectie: motiv.trim() });
    setDeCorectat(null);
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <h1 className="mt-2 text-2xl font-semibold">Aprobări</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Verifică preluările și orele neobișnuite de pornire sau oprire.
      </p>

      {/* În așteptare */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Coada de aprobare</CardTitle>
          <CardDescription>{inAsteptare.length} în așteptare</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {inAsteptare.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">
              Nicio excepție de verificat. Totul e în regulă.
            </p>
          ) : (
            <ul className="divide-y">
              {inAsteptare.map((e) => (
                <li key={e.id} className="flex flex-col gap-3 px-6 py-4 md:flex-row md:items-center">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F8871C]/15 text-[#C2560F]">
                    <TriangleAlert className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {e.copil} · {e.terapeut}
                      </span>
                      <Badge variant="outline" className="border-transparent bg-[#F8871C]/15 text-[#C2560F]">
                        {etichetaTip[e.tip]}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">{e.descriere}</div>
                    {e.motivTerapeut && (
                      <div className="text-sm text-muted-foreground">
                        Motiv terapeut: „{e.motivTerapeut}”
                      </div>
                    )}
                    <div className="mt-1 text-sm">
                      Ore înregistrate: <span className="font-medium">{e.start} → {e.stop}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => deschideCorectare(e)}>
                      <Pencil className="size-4" /> Corectează
                    </Button>
                    <Button onClick={() => aproba(e.id)}>
                      <Check className="size-4" /> Aprobă
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Rezolvate, cu istoricul vizibil */}
      {rezolvate.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Rezolvate azi</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y">
              {rezolvate.map((e) => (
                <li key={e.id} className="px-6 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {e.copil} · {e.terapeut}
                    </span>
                    {e.stare === "aprobata" ? (
                      <Badge variant="outline" className="border-transparent bg-emerald-50 text-emerald-700">
                        Aprobată
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-transparent bg-primary/10 text-primary">
                        Corectată
                      </Badge>
                    )}
                  </div>
                  {e.stare === "corectata" ? (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground line-through">
                        {e.start} → {e.stop}
                      </span>{" "}
                      <span className="font-medium">
                        {e.start} → {e.stopCorectat}
                      </span>
                      <div className="text-muted-foreground">Motiv: „{e.motivCorectie}”</div>
                    </div>
                  ) : (
                    <div className="mt-1 text-sm text-muted-foreground">
                      {e.start} → {e.stop}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Fereastra de corectare */}
      <Dialog
        open={deCorectat !== null}
        onOpenChange={(open) => {
          if (!open) setDeCorectat(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Corectează ora de final</DialogTitle>
            <DialogDescription>
              {deCorectat?.copil} · {deCorectat?.terapeut}. Ora înregistrată inițial rămâne vizibilă în istoric.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="text-sm">
              Înregistrat:{" "}
              <span className="font-medium">
                {deCorectat?.start} → {deCorectat?.stop}
              </span>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ora" className="text-sm font-medium">
                Ora corectă de final
              </label>
              <Input id="ora" type="time" value={oraNoua} onChange={(ev) => setOraNoua(ev.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="motiv" className="text-sm font-medium">
                Motivul corecției <span className="text-rose-600">*</span>
              </label>
              <Textarea
                id="motiv"
                placeholder="Ex: Terapeutul a confirmat că ședința s-a încheiat la 09:55"
                value={motiv}
                onChange={(ev) => setMotiv(ev.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeCorectat(null)}>
              Renunță
            </Button>
            <Button onClick={salveazaCorectare} disabled={!motiv.trim()}>
              Salvează corecția
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}