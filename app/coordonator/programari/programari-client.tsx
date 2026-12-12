"use client";

import { useState } from "react";
import {
  Ban,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Plus,
  TriangleAlert,
  UserX,
} from "lucide-react";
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
import { PageHero } from "@/components/aat/page-hero";
import ImportOrar from "@/components/coordonator/import-orar";
import {
  AZI,
  programari as programariInitiale,
  terapeuti,
  type Programare,
  type StatusProgramare,
} from "@/lib/mock/coordonator";

type ProgramareCuMotiv = Programare & { motiv?: string };
type Actiune = "anulare" | "absent";
type Filtru = "toate" | StatusProgramare;
type LocLiber = { data: string; ora: string };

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
  "h-10 w-full rounded-[10px] border border-[#D5DCE5] bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

const inMinute = (ora: string) => {
  const [h, m] = ora.split(":").map(Number);
  return h * 60 + m;
};

const seSuprapun = (a: { ora: string; durataMin: number }, b: { ora: string; durataMin: number }) => {
  const a0 = inMinute(a.ora);
  const b0 = inMinute(b.ora);
  return a0 < b0 + b.durataMin && b0 < a0 + a.durataMin;
};

const sorteaza = (a: Programare, b: Programare) => (a.data + a.ora).localeCompare(b.data + b.ora);

function mutaZi(zi: string, zile: number) {
  const [a, l, z] = zi.split("-").map(Number);
  const d = new Date(a, l - 1, z + zile);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formateazaZi(zi: string) {
  const [a, l, z] = zi.split("-").map(Number);
  return new Date(a, l - 1, z).toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
}

// ---- Căutarea primului loc liber al unui terapeut ----
// Programul asociației: modifică aici dacă e altul
const ORA_START = 9 * 60; // 09:00
const ORA_SFARSIT = 18 * 60; // ședința trebuie să se termine până la 18:00
const PAS_MIN = 30; // încercăm din jumătate în jumătate de oră
const ZILE_LUCRU = [1, 2, 3, 4, 5]; // luni–vineri (6 = sâmbătă, 0 = duminică)
const ZILE_CAUTARE = 60;

const dinMinute = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function primulLocLiber(
  lista: Programare[],
  terapeut: string,
  durataMin: number,
  copil: string
): LocLiber | null {
  const acum = new Date();
  const minuteAcum = acum.getHours() * 60 + acum.getMinutes();
  const copilCautat = copil.trim().toLowerCase();

  for (let i = 0; i < ZILE_CAUTARE; i++) {
    const zi = mutaZi(AZI, i);
    const [a, l, z] = zi.split("-").map(Number);
    if (!ZILE_LUCRU.includes(new Date(a, l - 1, z).getDay())) continue;

    // Ce e deja ocupat în ziua asta pentru terapeut (și pentru copil, dacă e completat)
    const ocupate = lista.filter(
      (p) =>
        p.data === zi &&
        p.status !== "anulata" &&
        p.status !== "absent" &&
        (p.terapeut === terapeut || (copilCautat !== "" && p.copil.toLowerCase() === copilCautat))
    );

    // Azi căutăm doar de acum înainte
    const start = i === 0 ? Math.max(ORA_START, Math.ceil(minuteAcum / PAS_MIN) * PAS_MIN) : ORA_START;
    for (let m = start; m + durataMin <= ORA_SFARSIT; m += PAS_MIN) {
      const interval = { ora: dinMinute(m), durataMin };
      if (!ocupate.some((p) => seSuprapun(p, interval))) return { data: zi, ora: interval.ora };
    }
  }
  return null;
}

export default function ProgramariClient({
  adaugaInitial,
  terapeutInitial,
  oraInitiala,
  dataInitiala,
}: {
  adaugaInitial: boolean;
  terapeutInitial?: string;
  oraInitiala?: string;
  dataInitiala?: string;
}) {
  const formularGol = { copil: "", terapeut: "", data: AZI, ora: "", durataMin: 50, tip: tipuriTerapie[0] };

  const [lista, setLista] = useState<ProgramareCuMotiv[]>(() => [...programariInitiale].sort(sorteaza));
  const [zi, setZi] = useState(dataInitiala ?? AZI);
  const [filtru, setFiltru] = useState<Filtru>("toate");
  const [tinta, setTinta] = useState<{ p: ProgramareCuMotiv; actiune: Actiune } | null>(null);
  const [motiv, setMotiv] = useState("");
  const [importDeschis, setImportDeschis] = useState(false);
  // Din link (de ex. butonul „Programează” din Vedere live) formularul se deschide deja completat
  const [adaugaDeschis, setAdaugaDeschis] = useState(adaugaInitial);
  const [nou, setNou] = useState({
    ...formularGol,
    terapeut: terapeutInitial ?? "",
    ora: oraInitiala ?? "",
    data: dataInitiala && dataInitiala >= AZI ? dataInitiala : AZI,
  });
  // Primul loc liber găsit pentru terapeutul ales (sau „niciunul”)
  const [locLiber, setLocLiber] = useState<LocLiber | "niciunul" | null>(null);

  const eAzi = zi === AZI;
  const aleZilei = lista.filter((p) => p.data === zi);
  const numar = (f: Filtru) => (f === "toate" ? aleZilei.length : aleZilei.filter((p) => p.status === f).length);
  const vizibile = filtru === "toate" ? aleZilei : aleZilei.filter((p) => p.status === filtru);

  // ---- Anulare / absență ----
  function deschide(p: ProgramareCuMotiv, actiune: Actiune) {
    setTinta({ p, actiune });
    setMotiv(actiune === "anulare" ? "Anulat de familie" : "");
  }

  function confirma() {
    if (!tinta || !motiv.trim()) return;
    const statusNou: StatusProgramare = tinta.actiune === "anulare" ? "anulata" : "absent";
    setLista((l) => l.map((p) => (p.id === tinta.p.id ? { ...p, status: statusNou, motiv: motiv.trim() } : p)));
    setTinta(null);
  }

  // ---- Adăugare programare ----
  const copiiCunoscuti = Array.from(new Set(lista.map((p) => p.copil))).sort();
  const ocupateInZiua = lista.filter((p) => p.data === nou.data && p.status !== "anulata" && p.status !== "absent");
  const conflictTerapeut =
    nou.terapeut && nou.ora
      ? ocupateInZiua.find((p) => p.terapeut === nou.terapeut && seSuprapun(p, nou))
      : undefined;
  const conflictCopil =
    nou.copil.trim() && nou.ora
      ? ocupateInZiua.find((p) => p.copil.toLowerCase() === nou.copil.trim().toLowerCase() && seSuprapun(p, nou))
      : undefined;
  const dataInTrecut = nou.data < AZI;
  const formularValid =
    nou.copil.trim() !== "" &&
    nou.terapeut !== "" &&
    nou.ora !== "" &&
    nou.durataMin > 0 &&
    !dataInTrecut &&
    !conflictCopil;

  function deschideAdauga() {
    setNou({ ...formularGol, data: zi < AZI ? AZI : zi });
    setLocLiber(null);
    setAdaugaDeschis(true);
  }

  // Când alegi terapeutul, data și ora se completează cu primul lui loc liber
  function alegeTerapeut(terapeut: string) {
    if (!terapeut) {
      setNou({ ...nou, terapeut });
      setLocLiber(null);
      return;
    }
    const loc = primulLocLiber(lista, terapeut, nou.durataMin || 50, nou.copil);
    setNou({ ...nou, terapeut, ...(loc ?? {}) });
    setLocLiber(loc ?? "niciunul");
  }

  function salveazaProgramare() {
    if (!formularValid) return;
    const programare: ProgramareCuMotiv = {
      id: `n${Date.now()}`,
      data: nou.data,
      ora: nou.ora,
      durataMin: nou.durataMin,
      copil: nou.copil.trim(),
      terapeut: nou.terapeut,
      tip: nou.tip,
      status: "programata",
    };
    setLista((l) => [...l, programare].sort(sorteaza));
    setZi(nou.data); // sari pe ziua programării, ca s-o vezi în listă
    setFiltru("toate");
    setAdaugaDeschis(false);
  }

  return (
    <>
      <PageHero
        eticheta={eAzi ? "PROGRAMĂRI · AZI" : "PROGRAMĂRI"}
        titlu={
          eAzi ? (
            <>
              Orarul <span className="text-brand-orange">de azi</span>
            </>
          ) : (
            <>
              Orarul pentru <span className="text-brand-orange">{formateazaZi(zi)}</span>
            </>
          )
        }
        subtitlu="Alege ziua, încarcă orarul din Excel sau adaugă programări pentru orice zi viitoare."
      />

      <main className="mx-auto -mt-20 max-w-[1240px] px-6 pb-14 md:px-10">
        {/* Cardul cu ziua, butoanele și filtrele */}
        <section className="rounded-2xl border-t-[6px] border-brand-orange bg-white px-7 py-6 shadow-[0_16px_40px_rgba(18,26,46,0.12)]">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-[0.12em] text-slate-600">ZIUA</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-label="Ziua anterioară"
                  onClick={() => setZi(mutaZi(zi, -1))}
                  className="flex size-10 items-center justify-center rounded-[10px] border border-[#D5DCE5] transition hover:border-primary hover:bg-sky-50"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <input
                  type="date"
                  aria-label="Alege ziua"
                  value={zi}
                  onChange={(e) => e.target.value && setZi(e.target.value)}
                  className="h-10 rounded-[10px] border border-[#D5DCE5] px-3 text-sm font-medium outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />
                <button
                  type="button"
                  aria-label="Ziua următoare"
                  onClick={() => setZi(mutaZi(zi, 1))}
                  className="flex size-10 items-center justify-center rounded-[10px] border border-[#D5DCE5] transition hover:border-primary hover:bg-sky-50"
                >
                  <ChevronRight className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZi(AZI)}
                  disabled={eAzi}
                  className="h-10 rounded-[10px] px-3 text-sm font-semibold text-primary transition hover:bg-sky-50 disabled:text-slate-400 disabled:hover:bg-transparent"
                >
                  Azi
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setImportDeschis(true)}
                className="flex h-12 items-center gap-2 rounded-[10px] border border-[#D5DCE5] bg-white px-[18px] text-sm font-bold uppercase tracking-[0.06em] transition hover:border-primary hover:bg-sky-50"
              >
                <FileSpreadsheet className="size-[18px]" /> Încarcă orar
              </button>
              <button
                type="button"
                onClick={deschideAdauga}
                className="flex h-12 items-center gap-2 rounded-[10px] bg-primary px-5 text-sm font-bold uppercase tracking-[0.08em] text-white shadow-[0_8px_20px_rgba(47,127,193,0.32)] transition hover:bg-[#25689F]"
              >
                <Plus className="size-[18px]" /> Adaugă programare
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <span className="text-xs font-bold tracking-[0.12em] text-slate-600">STATUS</span>
            <div
              role="group"
              aria-label="Filtru după status"
              className="flex w-fit flex-wrap gap-0.5 rounded-xl bg-[#EEF1F5] p-1"
            >
              {filtre.map((f) => {
                const activ = filtru === f.cheie;
                return (
                  <button
                    key={f.cheie}
                    type="button"
                    aria-pressed={activ}
                    onClick={() => setFiltru(f.cheie)}
                    className={`h-10 rounded-[9px] px-4 text-sm transition ${
                      activ
                        ? "bg-primary font-bold text-white"
                        : "font-semibold text-slate-600 hover:bg-[#E1E7EF] hover:text-navy"
                    }`}
                  >
                    {f.eticheta} <span className={activ ? "opacity-75" : "text-slate-400"}>{numar(f.cheie)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tabelul programărilor din ziua aleasă */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white">
          {vizibile.length === 0 ? (
            <p className="px-6 py-12 text-center text-slate-500">
              Nicio programare {filtru === "toate" ? "în această zi" : "pentru acest filtru"}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-[15px]">
                <thead>
                  <tr className="border-b border-[#E3E8EF] bg-[#F7F9FB] text-left text-xs font-bold tracking-[0.12em] text-slate-500">
                    <th className="w-[10%] px-6 py-3.5">ORA</th>
                    <th className="w-[15%] px-3 py-3.5">COPIL</th>
                    <th className="w-[16%] px-3 py-3.5">TERAPEUT</th>
                    <th className="w-[18%] px-3 py-3.5">TIP</th>
                    <th className="w-[21%] px-3 py-3.5">STATUS</th>
                    <th className="w-[20%] px-3 py-3.5 pr-6 text-right">ACȚIUNI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F5]">
                  {vizibile.map((p) => {
                    const stins = p.status === "anulata";
                    return (
                      <tr key={p.id} className={`transition hover:bg-[#F2F8FD] ${stins ? "text-slate-400" : ""}`}>
                        <td className="px-6 py-4">
                          <div className="font-semibold tabular-nums">{p.ora}</div>
                          <div className="text-xs text-slate-500">{p.durataMin} min</div>
                        </td>
                        <td className="px-3 py-4 font-bold">{p.copil}</td>
                        <td className="px-3 py-4">{p.terapeut}</td>
                        <td className="px-3 py-4 text-slate-500">{p.tip}</td>
                        <td className="px-3 py-4">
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
                          {p.motiv && <div className="mt-1.5 text-xs text-slate-500">Motiv: „{p.motiv}”</div>}
                        </td>
                        <td className="px-3 py-4 pr-6">
                          {p.status === "programata" && (
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => deschide(p, "anulare")}
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-[#D5DCE5] bg-white px-3 text-[13px] font-semibold transition hover:border-primary hover:bg-sky-50"
                              >
                                <Ban className="size-4" /> Anulează
                              </button>
                              <button
                                type="button"
                                onClick={() => deschide(p, "absent")}
                                className="flex h-9 items-center gap-1.5 rounded-lg border border-[#D5DCE5] bg-white px-3 text-[13px] font-semibold transition hover:border-primary hover:bg-sky-50"
                              >
                                <UserX className="size-4" /> Absent
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Fereastra: adaugă programare */}
      <Dialog open={adaugaDeschis} onOpenChange={setAdaugaDeschis}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adaugă programare</DialogTitle>
            <DialogDescription>
              Alege terapeutul și completăm noi prima dată liberă. O poți schimba oricând.
            </DialogDescription>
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
                onChange={(e) => alegeTerapeut(e.target.value)}
              >
                <option value="">Alege terapeutul</option>
                {terapeuti.map((t) => (
                  <option key={t.id} value={t.nume}>
                    {t.nume}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="data" className="text-sm font-medium">
                  Data <span className="text-rose-600">*</span>
                </label>
                <Input
                  id="data"
                  type="date"
                  min={AZI}
                  value={nou.data}
                  onChange={(e) => setNou({ ...nou, data: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ora" className="text-sm font-medium">
                  Ora <span className="text-rose-600">*</span>
                </label>
                <Input id="ora" type="time" value={nou.ora} onChange={(e) => setNou({ ...nou, ora: e.target.value })} />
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

            {/* Ce a găsit căutarea automată */}
            {locLiber === "niciunul" && nou.terapeut && (
              <div className="flex gap-2 rounded-lg bg-orange-50 p-3 text-sm text-brand-orange-dark">
                <TriangleAlert className="size-4 shrink-0" />
                {nou.terapeut} nu are niciun loc liber în următoarele {ZILE_CAUTARE} de zile.
              </div>
            )}
            {locLiber && locLiber !== "niciunul" && nou.terapeut && (
              <div className="flex gap-2 rounded-lg bg-sky-50 p-3 text-sm text-[#22679F]">
                <CalendarCheck className="size-4 shrink-0" />
                <span>
                  Prima dată liberă:{" "}
                  <b>
                    {locLiber.data === AZI ? "azi" : formateazaZi(locLiber.data)}, la {locLiber.ora}
                  </b>
                  . Poți schimba data sau ora dacă vrei alt interval.
                </span>
              </div>
            )}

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

            {dataInTrecut && (
              <div className="flex gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                <TriangleAlert className="size-4 shrink-0" />
                Nu poți adăuga programări în trecut.
              </div>
            )}
            {conflictCopil && (
              <div className="flex gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                <TriangleAlert className="size-4 shrink-0" />
                {conflictCopil.copil} are deja o programare la {conflictCopil.ora} cu {conflictCopil.terapeut}.
              </div>
            )}
            {conflictTerapeut && !conflictCopil && (
              <div className="flex gap-2 rounded-lg bg-orange-50 p-3 text-sm text-brand-orange-dark">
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
            <DialogDescription>Rândurile valide se adaugă în orar. Cele cu erori nu se importă.</DialogDescription>
          </DialogHeader>
          <ImportOrar
            existente={lista}
            dataImplicita={zi < AZI ? AZI : zi}
            onImport={(noi) => {
              setLista((l) => [...l, ...noi].sort(sorteaza));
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
                  type="button"
                  onClick={() => setMotiv(m)}
                  className={`rounded-full border px-3 py-1 text-sm transition ${
                    motiv === m ? "border-primary bg-primary/10 text-primary" : "border-slate-200 hover:border-primary/40"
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
                tinta?.actiune === "absent" ? "Ex: Copilul nu s-a prezentat, familia nu a anunțat" : "Detalii despre anulare"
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
    </>
  );
}