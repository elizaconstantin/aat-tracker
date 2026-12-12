"use client";

import Image from "next/image";
import { useState } from "react";
import { today, upcoming, openElsewhere, Appointment, OpenSession, Status } from "@/lib/mock";
import { useElapsedSeconds } from "@/hooks/useTimer";
import { PreluareModal } from "@/components/PreluareModal";
import { useRequireRole, logout } from "@/lib/auth";

type Session = Appointment & {
  arrivedAt?: Date;
  startedAt?: Date;
  endedAt?: Date;
  handedOverAt?: Date;
  flagged?: boolean;
};

type Exceptie = OpenSession & { closedAt: Date; motiv: string };

const badge: Record<Status, { label: string; className: string }> = {
  programat: { label: "Programată", className: "bg-slate-100 text-slate-600" },
  activ: { label: "În ședință", className: "bg-emerald-50 text-emerald-700" },
  incheiat: { label: "Finalizată", className: "bg-emerald-50 text-emerald-700" },
  anulat: { label: "Anulată", className: "bg-red-50 text-red-700" },
  absent: { label: "Absent", className: "bg-amber-50 text-amber-800" },
};

const btn =
  "w-full rounded-xl py-4 text-sm font-bold uppercase tracking-[0.12em] transition active:scale-[0.98]";

function ora(d?: Date) {
  return d ? d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }) : "";
}

function minuteDinZi(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function minutePlanificate(start: string, end: string) {
  return minuteDinZi(end) - minuteDinZi(start);
}

function minuteIntre(a?: Date, b?: Date) {
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 60000);
}

function minuteIntarziere(arrivedAt: Date, plannedStart: string) {
  const sosire = arrivedAt.getHours() * 60 + arrivedAt.getMinutes();
  return Math.max(0, sosire - minuteDinZi(plannedStart));
}

function mmss(sec: number) {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

// Cardul închis la culoare, pentru ședința în desfășurare
function ActiveCard({ s, onStop }: { s: Session; onStop: () => void }) {
  const sec = useElapsedSeconds(s.startedAt ?? null);
  const planificat = minutePlanificate(s.plannedStart, s.plannedEnd) * 60;
  const procent = Math.min(100, (sec / planificat) * 100);

  return (
    <article className="rounded-2xl bg-[#0F172A] p-5 text-white shadow-xl shadow-slate-900/25">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-300">
            {s.plannedStart} – {s.plannedEnd}
          </p>
          <h3 className="text-lg font-bold">{s.childName}</h3>
          {s.groupChildren && (
            <p className="text-sm text-slate-400">
              {s.groupChildren.length} ședințe (câte una pe copil) · 1 h activitate
            </p>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          În ședință
        </span>
      </div>

      <p className="mt-4 text-center text-6xl font-extrabold tabular-nums tracking-tight">{mmss(sec)}</p>
      <p className="mt-1 text-center text-sm text-slate-400">
        min : sec · început la {ora(s.startedAt)}
      </p>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-700">
        <div className="h-full rounded-full bg-[#F7931E]" style={{ width: `${procent}%` }} />
      </div>

      <button onClick={onStop} className={`${btn} mt-5 bg-red-500 text-white hover:bg-red-600`}>
        Stop ședință
      </button>
    </article>
  );
}

function SessionCard({
  s,
  otherActive,
  onStart,
  onUpdate,
}: {
  s: Session;
  otherActive: boolean;
  onStart: () => void;
  onUpdate: (changes: Partial<Session>) => void;
}) {
  if (s.status === "activ") {
    return (
      <ActiveCard
        s={s}
        onStop={() => {
          const end = new Date();
          const secunde = s.startedAt ? (end.getTime() - s.startedAt.getTime()) / 1000 : 0;
          onUpdate({ status: "incheiat", endedAt: end, flagged: secunde < 120 });
        }}
      />
    );
  }

  const isGroup = Boolean(s.groupChildren);
  const trebuieSosire = s.isFirstOfDay && !s.arrivedAt;
  const b =
    s.status === "programat" && isGroup
      ? { label: "Grup", className: "bg-sky-50 text-sky-700" }
      : badge[s.status];
  const intarziere = s.arrivedAt ? minuteIntarziere(s.arrivedAt, s.plannedStart) : 0;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">
            {s.plannedStart} – {s.plannedEnd}
          </p>
          <h3 className="text-lg font-bold text-slate-900">{s.childName}</h3>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${b.className}`}>
          {b.label}
        </span>
      </div>

      <div className="mt-1 space-y-0.5 text-sm text-slate-600">
        {isGroup && <p>{s.groupChildren?.length} ședințe (câte una pe copil) · 1 h activitate</p>}
        {s.status === "programat" && trebuieSosire && (
          <p>
            Prima ședință a zilei pentru {s.childName}
            {s.isLastOfDay ? " · ultima: marchezi „Copil predat”" : ""}
          </p>
        )}
        {s.arrivedAt && (
          <p>
            Sosit {ora(s.arrivedAt)}
            {intarziere > 0 && (
              <>
                {" · "}
                <span className="font-semibold text-orange-600">întârziere {intarziere} min</span>
              </>
            )}
          </p>
        )}
        {s.status === "incheiat" && (
          <p>
            Planificat {minutePlanificate(s.plannedStart, s.plannedEnd)} min · Real{" "}
            <span className="font-semibold text-[#1B8BC4]">{minuteIntre(s.startedAt, s.endedAt)} min</span>
          </p>
        )}
      </div>

      {s.status === "programat" && (
        <div className="mt-4">
          {trebuieSosire ? (
            <button
              className={`${btn} bg-[#0F172A] text-white hover:bg-slate-800`}
              onClick={() => onUpdate({ arrivedAt: new Date() })}
            >
              Copil sosit
            </button>
          ) : (
            <>
              <button
                disabled={otherActive}
                onClick={onStart}
                className={`${btn} ${
                  otherActive
                    ? "cursor-not-allowed bg-slate-200 text-slate-400"
                    : "bg-[#1B8BC4] text-white shadow-lg shadow-sky-700/20 hover:bg-[#1677A8]"
                }`}
              >
                Start ședință
              </button>
              {otherActive && (
                <p className="mt-2 text-center text-xs text-slate-500">Oprește întâi ședința activă</p>
              )}
            </>
          )}
        </div>
      )}

      {s.status === "incheiat" && s.flagged && (
        <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-sm text-amber-800">
          Ședință foarte scurtă – semnalată coordonatorului.
        </p>
      )}

      {s.status === "incheiat" &&
        s.isLastOfDay &&
        (s.handedOverAt ? (
          <p className="mt-3 text-sm text-slate-600">
            Predat la {ora(s.handedOverAt)}
            {minuteIntre(s.endedAt, s.handedOverAt) > 0 &&
              ` · ${minuteIntre(s.endedAt, s.handedOverAt)} min după Stop`}
          </p>
        ) : (
          <button
            className={`${btn} mt-4 bg-[#0F172A] text-white hover:bg-slate-800`}
            onClick={() => onUpdate({ handedOverAt: new Date() })}
          >
            Copil predat
          </button>
        ))}
    </article>
  );
}

export default function TerapeutPage() {
  const { user, allowed } = useRequireRole("terapeut");
  const [tab, setTab] = useState<"azi" | "viitoare">("azi");
  const [sessions, setSessions] = useState<Session[]>(today);
  const [deschiseAltii, setDeschiseAltii] = useState<OpenSession[]>(openElsewhere);
  const [exceptii, setExceptii] = useState<Exceptie[]>([]);
  const [pending, setPending] = useState<{ id: string; acum: string } | null>(null);

  const anyActive = sessions.some((s) => s.status === "activ");
  const vizibile = sessions.filter((s) => s.status !== "anulat");
  const pendingSession = sessions.find((s) => s.id === pending?.id);

  function update(id: string, changes: Partial<Session>) {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...changes } : s)));
  }

  function conflicte(s: Session) {
    const copii = s.groupChildren ?? [s.childName];
    return deschiseAltii.filter((o) => copii.includes(o.childName));
  }

  function handleStart(s: Session) {
    if (conflicte(s).length > 0) {
      setPending({ id: s.id, acum: ora(new Date()) });
      return;
    }
    update(s.id, { status: "activ", startedAt: new Date() });
  }

  function confirmPreluare(motiv: string) {
    if (!pendingSession) return;
    const c = conflicte(pendingSession);
    const acum = new Date();
    setExceptii((prev) => [...prev, ...c.map((o) => ({ ...o, closedAt: acum, motiv }))]);
    setDeschiseAltii((prev) => prev.filter((o) => !c.includes(o)));
    update(pendingSession.id, { status: "activ", startedAt: acum });
    setPending(null);
  }

  if (!allowed) return null;

  const initiale = (user?.name ?? "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  // eslint-disable-next-line react-hooks/purity
  const data = new Date().toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
  const tabBtn = (activ: boolean) =>
    `flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
      activ ? "bg-white text-slate-900" : "text-white hover:bg-white/10"
    }`;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-[#0F172A] px-5 pb-6 pt-5 text-white">
        <div className="mx-auto max-w-md lg:max-w-5xl">
          <div className="flex items-center justify-between">
            <Image src="/logo.png" alt="Autism Transilvania" width={308} height={164} className="h-11 w-auto" />
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7931E] text-sm font-bold text-[#0F172A]">
                {initiale}
              </span>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold hover:bg-slate-800"
              >
                Ieși
              </button>
            </div>
          </div>

          <span className="mt-6 inline-block rounded border border-[#F7931E] px-2.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#F7931E]">
            {data}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold">
            Programul <span className="text-[#F7931E]">meu</span>
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {user?.name} · {vizibile.length} ședințe azi
          </p>

          <div className="mt-5 flex gap-1 rounded-xl bg-slate-800 p-1 lg:max-w-xs">
            <button className={tabBtn(tab === "azi")} onClick={() => setTab("azi")}>
              Azi
            </button>
            <button className={tabBtn(tab === "viitoare")} onClick={() => setTab("viitoare")}>
              Viitoare
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-5 lg:max-w-5xl">
        {tab === "azi" && (
          <>
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
              {vizibile.map((s) => (
                <SessionCard
                  key={s.id}
                  s={s}
                  otherActive={anyActive}
                  onStart={() => handleStart(s)}
                  onUpdate={(changes) => update(s.id, changes)}
                />
              ))}
            </div>

            {exceptii.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Trimise spre aprobare
                </h2>
                <div className="space-y-2">
                  {exceptii.map((e, i) => (
                    <div key={i} className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm">
                      <p className="font-semibold text-slate-900">Preluare confirmată – {e.childName}</p>
                      <p className="text-slate-600">
                        Ședința lui {e.therapist} (pornită la {e.startedAt}) închisă la {ora(e.closedAt)}
                      </p>
                      <p className="text-slate-600">Motiv: {e.motiv}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {tab === "viitoare" && (
          <div className="grid gap-3 lg:grid-cols-2">
            {upcoming.map((u) => (
              <article key={u.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">
                  {u.dayLabel} · {u.plannedStart} – {u.plannedEnd}
                </p>
                <h3 className="text-lg font-bold text-slate-900">{u.childName}</h3>
              </article>
            ))}
          </div>
        )}
      </main>

      {pendingSession && pending && (
        <PreluareModal
          open={conflicte(pendingSession)}
          acum={pending.acum}
          onCancel={() => setPending(null)}
          onConfirm={confirmPreluare}
        />
      )}
    </div>
  );
}