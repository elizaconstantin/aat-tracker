"use client";

import { useState } from "react";
import { Ban, FileSpreadsheet, Plus, TriangleAlert, UserX } from "lucide-react";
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
import ImportOrar from "@/components/coordonator/import-orar";
import {
  programariAzi,
  terapeuti,
  type Programare,
  type StatusProgramare,
} from "@/lib/mock/coordonator";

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
const tipuriTerapie = ["Terapie individuală", "Logopedie", "Terapie ocupațională", "Terapie de grup"];

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const inMinute = (ora: string) => {
  const [h, m] = ora.split(":").map(Number);
  return h * 60 + m;
};

const seSuprapun = (
  a: { ora: string; durataMin: number },
  b: { ora: string; durataMin: number }
) => {
  const a0 = inMinute(a.ora);
  const b0 = inMinute(b.ora);
  return a0 < b0 + b.durataMin && b0 < a0 + a.durataMin;
};

const formularGol = { copil: "", terapeut: "", ora: "", durataMin: 50, tip: tipuriTerapie[0] };

export default function Programari() {
  const [lista, setLista] = useState<ProgramareCuMotiv[]>(programariAzi);
  const [filtru, setFiltru] = useState<Filtru>("toate");
  const [tinta, setTinta] = useState<{ p: ProgramareCuMotiv; actiune: Actiune } | null>(null);
  const [motiv, setMotiv] = useState("");
  const [adaugaDeschis, setAdaugaDeschis] = useState(false);
  const [importDeschis, setImportDeschis] = useState(false);
  const [nou, setNou] = useState(formularGol);

  const numar = (f: Filtru) =>
    f === "toate" ? lista.length : lista.filter((p) => p.status === f).length;
  const vizibile = filtru === "toate" ? lista : lista.filter((p) => p.status === filtru);

  const azi = new Date().toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ---- Anulare / absență ----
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

  // ---- Adăugare programare ----
  const copiiCunoscuti = Array.from(new Set(lista.map((p) => p.copil)));
  const programariValide = lista.filter((p) => p.status !== "anulata" && p.status !== "absent");

  const conflictTerapeut =
    nou.terapeut && nou.ora
      ? programariValide.find((p) => p.terapeut === nou.terapeut && seSuprapun(p, nou))
      : undefined;
  const conflictCopil =
    nou.copil.trim() && nou.ora
      ? programariValide.find(
          (p) => p.copil.toLowerCase() === nou.copil.trim().toLowerCase() && seSuprapun(p, nou)
        )
      : undefined;

  const formularValid =
    nou.copil.trim() !== "" && nou.terapeut !== "" && nou.ora !== "" && nou.durataMin > 0 && !conflictCopil;

  function deschideAdauga() {
    setNou(formularGol);
    setAdaugaDeschis(true);
  }

  function salveazaProgramare() {
    if (!formularValid) return;
    const programare: ProgramareCuMotiv = {
      id: `n${Date.now()}`,
      ora: nou.ora,
      durataMin: nou.durataMin,
      copil: nou.copil.trim(),
      terapeut: nou.terapeut,
      tip: nou.tip,
      status: "programata",
    };
    setLista((l) => [...l, programare].sort((a, b) => inMinute(a.ora) - inMinute(b.ora)));
    setAdaugaDeschis(false);
  }

  return (
    <main className="p-6 md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Programări</h1>
          <p className="mt-1 text-sm capitalize text-muted-foreground">{azi}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setImportDeschis(true)}>
            <FileSpreadsheet className="size-4" /> Încarcă orar
          </Button>
          <Button onClick={deschideAdauga}>
            <Plus className="size-4" /> Adaugă programare
          </Button>
        </div>
      </div>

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
              {f.eticheta}{" "}
              <span className={activ ? "opacity-80" : "text-muted-foreground"}>{numar(f.cheie)}</span>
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

      {/* Fereastra: adaugă programare */}
      <Dialog open={adaugaDeschis} onOpenChange={setAdaugaDeschis}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adaugă programare</DialogTitle>
            <DialogDescription>Programarea se adaugă în orarul de azi.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="copil" className="text-sm font-medium">
                Copil <span className="text-rose-600">*</span>
              </label>
              <Input
                id="copil"
                list="copii-cunoscuti"
                placeholder="Ex: Matei D."
                value={nou.copil}
                onChange={(e) => setNou({ ...nou, copil: e.target.value })}
              />
              <datalist id="copii-cunoscuti">
                {copiiCunoscuti.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="terapeut" className="text-sm font-medium">
                Terapeut <span className="text-rose-600">*</span>
              </label>
              <select
                id="terapeut"
                className={selectClass}
                value={nou.terapeut}
                onChange={(e) => setNou({ ...nou, terapeut: e.target.value })}
              >
                <option value="">Alege terapeutul</option>
                {terapeuti.map((t) => (
                  <option key={t.id} value={t.nume}>
                    {t.nume}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="ora" className="text-sm font-medium">
                  Ora <span className="text-rose-600">*</span>
                </label>
                <Input
                  id="ora"
                  type="time"
                  value={nou.ora}
                  onChange={(e) => setNou({ ...nou, ora: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="durata" className="text-sm font-medium">
                  Durata (min)
                </label>
                <Input
                  id="durata"
                  type="number"
                  min={10}
                  step={5}
                  value={nou.durataMin}
                  onChange={(e) => setNou({ ...nou, durataMin: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tip" className="text-sm font-medium">
                Tip terapie
              </label>
              <select
                id="tip"
                className={selectClass}
                value={nou.tip}
                onChange={(e) => setNou({ ...nou, tip: e.target.value })}
              >
                {tipuriTerapie.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {conflictCopil && (
              <div className="flex gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                <TriangleAlert className="size-4 shrink-0" />
                {conflictCopil.copil} are deja o programare la {conflictCopil.ora} cu {conflictCopil.terapeut}.
              </div>
            )}
            {conflictTerapeut && !conflictCopil && (
              <div className="flex gap-2 rounded-lg bg-[#F8871C]/10 p-3 text-sm text-[#C2560F]">
                <TriangleAlert className="size-4 shrink-0" />
                {conflictTerapeut.terapeut} are deja o programare la {conflictTerapeut.ora} ({conflictTerapeut.copil}).
                Continuă doar dacă e o ședință de grup aprobată.
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdaugaDeschis(false)}>
              Renunță
            </Button>
            <Button onClick={salveazaProgramare} disabled={!formularValid}>
              Salvează programarea
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fereastra: import orar din Excel */}
      <Dialog open={importDeschis} onOpenChange={setImportDeschis}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Încarcă orar din Excel</DialogTitle>
            <DialogDescription>
              Programările valide se adaugă în orarul de azi. Rândurile cu erori nu se importă.
            </DialogDescription>
          </DialogHeader>
          <ImportOrar
            existente={lista}
            onImport={(noi) => {
              setLista((l) => [...l, ...noi].sort((a, b) => inMinute(a.ora) - inMinute(b.ora)));
              setImportDeschis(false);
            }}
            onRenunta={() => setImportDeschis(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Fereastra: anulare / absență */}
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