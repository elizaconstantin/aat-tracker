"use client";

import { useCallback, useEffect, useState } from "react";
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
import type { Programare, StatusProgramare } from "@/lib/mock/coordonator";
import { api } from "@/lib/api";
import { useUser } from "@/lib/auth";

const AZI = new Date().toLocaleDateString("sv-SE");
type Api = { id: number; start_planned: string; planned_minutes: number; child_name: string; therapist_name: string; status: string; status_reason: string | null; is_group: boolean; session: { status: string } | null };
const stari: Record<string, StatusProgramare> = { PLANIFICAT: "programata", EFECTUAT: "finalizata", ANULAT_FAMILIE: "anulata", ABSENT: "absent" };

type ProgramareCuMotiv = Programare & { motiv?: string };
type Actiune = "anulare" | "absent";
type Filtru = "toate" | StatusProgramare;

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
function mutaZi(zi: string, zile: number) {
  const [a, l, z] = zi.split("-").map(Number);
  const d = new Date(a, l - 1, z + zile);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formateazaZi(zi: string) {
  const [a, l, z] = zi.split("-").map(Number);
  return new Date(a, l - 1, z).toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
}

export default function ProgramariClient({ dataInitiala }: { adaugaInitial: boolean; terapeutInitial?: string; oraInitiala?: string; dataInitiala?: string }) {
  const token = useUser().user?.token;
  const [lista, setLista] = useState<ProgramareCuMotiv[]>([]);
  const [zi, setZi] = useState(dataInitiala ?? AZI);
  const [filtru, setFiltru] = useState<Filtru>("toate");
  const [tinta, setTinta] = useState<{ p: ProgramareCuMotiv; actiune: Actiune } | null>(null);
  const [motiv, setMotiv] = useState("");
  const [importDeschis, setImportDeschis] = useState(false);

  const incarca = useCallback(async () => {
    if (!token) return;
    try {
      const s = await api<{ items: Api[] }>(`/schedule?day=${zi}`, {}, token);
      setLista(s.items.map((p) => ({
        id: String(p.id), data: zi, durataMin: p.planned_minutes, copil: p.child_name, terapeut: p.therapist_name,
        ora: new Date(p.start_planned).toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }),
        tip: p.is_group ? "Grup" : "Terapie individuală",
        status: p.session?.status === "ACTIVA" ? "activa" : stari[p.status],
        motiv: p.status_reason ?? undefined,
      })));
    } catch {
      setLista([]);
    }
  }, [token, zi]);

  useEffect(() => {
    const prima = setTimeout(incarca, 0);
    const id = setInterval(incarca, 10000);
    return () => { clearTimeout(prima); clearInterval(id); };
  }, [incarca]);

  const eAzi = zi === AZI;
  const aleZilei = lista.filter((p) => p.data === zi);
  const numar = (f: Filtru) => (f === "toate" ? aleZilei.length : aleZilei.filter((p) => p.status === f).length);
  const vizibile = filtru === "toate" ? aleZilei : aleZilei.filter((p) => p.status === filtru);

  // ---- Anulare / absență ----
  function deschide(p: ProgramareCuMotiv, actiune: Actiune) {
    setTinta({ p, actiune });
    setMotiv(actiune === "anulare" ? "Anulat de familie" : "");
  }

  async function confirma() {
    if (!tinta || motiv.trim().length < 3) return;
    const ruta = tinta.actiune === "anulare" ? "cancel" : "absent";
    try {
      await api(`/appointments/${tinta.p.id}/${ruta}`, { method: "POST", body: JSON.stringify({ reason: motiv.trim() }) }, token);
      setTinta(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Nu s-a putut salva.");
    }
    await incarca();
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
        subtitlu="Alege ziua, încarcă orarul din Excel sau anulează programări."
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

      {/* Fereastra: import orar din Excel */}
      <Dialog open={importDeschis} onOpenChange={setImportDeschis}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Încarcă orar din Excel</DialogTitle>
            <DialogDescription>Fișierul se verifică întâi; se salvează doar după confirmare.</DialogDescription>
          </DialogHeader>
          <ImportOrar
            zi={zi}
            onGata={(ziua) => { setImportDeschis(false); setZi(ziua); }}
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