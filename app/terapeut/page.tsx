"use client";

import { useState } from "react";
import { today, upcoming, openElsewhere, Appointment, OpenSession, Status } from "@/lib/mock";
import { useTimer } from "@/hooks/useTimer";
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

const statusStyle: Record<Status, string> = {
  programat: "bg-gray-100 text-gray-700",
  activ: "bg-green-100 text-green-800",
  incheiat: "bg-blue-100 text-blue-800",
  anulat: "bg-red-100 text-red-700",
  absent: "bg-orange-100 text-orange-800",
};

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
  const timer = useTimer(s.status === "activ" && s.startedAt ? s.startedAt : null);
  const btn = "w-full rounded-xl py-4 text-lg font-semibold text-white disabled:opacity-40";
  const trebuieSosire = s.isFirstOfDay && !s.arrivedAt;

  function stop() {
    const end = new Date();
    const secunde = s.startedAt ? (end.getTime() - s.startedAt.getTime()) / 1000 : 0;
    onUpdate({ status: "incheiat", endedAt: end, flagged: secunde < 120 });
  }

  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-sm ${
        s.status === "activ" ? "border-green-500 ring-2 ring-green-200" : "border-gray-200"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-gray-500">
            {s.plannedStart} – {s.plannedEnd}
          </p>
          <p className="text-xl font-bold">{s.childName}</p>
          {s.groupChildren && (
            <p className="text-sm text-gray-500">Grup: {s.groupChildren.join(", ")}</p>
          )}
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusStyle[s.status]}`}>
          {s.status}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {s.status === "programat" && (
          <>
            {s.isFirstOfDay &&
              (s.arrivedAt ? (
                <p className="text-sm text-gray-600">
                  Sosit la {ora(s.arrivedAt)}
                  {minuteIntarziere(s.arrivedAt, s.plannedStart) > 0 &&
                    ` · întârziere ${minuteIntarziere(s.arrivedAt, s.plannedStart)} min`}
                </p>
              ) : (
                <button className={`${btn} bg-gray-700`} onClick={() => onUpdate({ arrivedAt: new Date() })}>
                  Copil sosit
                </button>
              ))}
            <button className={`${btn} bg-green-600`} disabled={otherActive || trebuieSosire} onClick={onStart}>
              Start ședință
            </button>
            {otherActive && <p className="text-sm text-red-600">Ai deja o ședință activă.</p>}
          </>
        )}

        {s.status === "activ" && (
          <>
            <p className="text-center text-4xl font-bold tabular-nums text-green-700">{timer}</p>
            <p className="text-center text-sm text-gray-500">Început la {ora(s.startedAt)}</p>
            <button className={`${btn} bg-red-600`} onClick={stop}>
              Stop ședință
            </button>
          </>
        )}

        {s.status === "incheiat" && (
          <>
            <p className="text-sm text-gray-700">
              {ora(s.startedAt)} – {ora(s.endedAt)} · Planificat{" "}
              {minutePlanificate(s.plannedStart, s.plannedEnd)} min · Real{" "}
              {minuteIntre(s.startedAt, s.endedAt)} min
            </p>

            {s.groupChildren && (
              <p className="text-sm text-gray-700">
                {s.groupChildren.length} ședințe înregistrate (câte una pe copil) · 1 activitate terapeut
              </p>
            )}

            {s.flagged && (
              <p className="rounded-lg bg-yellow-50 p-2 text-sm text-yellow-800">
                ⚠️ Ședință foarte scurtă – semnalată coordonatorului.
              </p>
            )}

            {s.isLastOfDay &&
              (s.handedOverAt ? (
                <p className="text-sm text-gray-600">
                  Predat la {ora(s.handedOverAt)}
                  {minuteIntre(s.endedAt, s.handedOverAt) > 0 &&
                    ` · ${minuteIntre(s.endedAt, s.handedOverAt)} min după Stop`}
                </p>
              ) : (
                <button className={`${btn} bg-blue-600`} onClick={() => onUpdate({ handedOverAt: new Date() })}>
                  Copil predat
                </button>
              ))}
          </>
        )}
      </div>
    </div>
  );
}

export default function TerapeutPage() {
  const { user, allowed } = useRequireRole("terapeut");
  const [tab, setTab] = useState<"azi" | "viitoare">("azi");
  const [sessions, setSessions] = useState<Session[]>(today);
  const [deschiseAltii, setDeschiseAltii] = useState<OpenSession[]>(openElsewhere);
  const [exceptii, setExceptii] = useState<Exceptie[]>([]);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const anyActive = sessions.some((s) => s.status === "activ");
  const vizibile = sessions.filter((s) => s.status !== "anulat");
  const pending = sessions.find((s) => s.id === pendingId);

  function update(id: string, changes: Partial<Session>) {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...changes } : s)));
  }

  function conflicte(s: Session) {
    const copii = s.groupChildren ?? [s.childName];
    return deschiseAltii.filter((o) => copii.includes(o.childName));
  }

  function handleStart(s: Session) {
    if (conflicte(s).length > 0) {
      setPendingId(s.id);
      return;
    }
    update(s.id, { status: "activ", startedAt: new Date() });
  }

  function confirmPreluare(motiv: string) {
    if (!pending) return;
    const c = conflicte(pending);
    const acum = new Date();
    setExceptii((prev) => [...prev, ...c.map((o) => ({ ...o, closedAt: acum, motiv }))]);
    setDeschiseAltii((prev) => prev.filter((o) => !c.includes(o)));
    update(pending.id, { status: "activ", startedAt: acum });
    setPendingId(null);
  }
    if (!allowed) return null;
  const data = new Date().toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long" });
  const tabBtn = (activ: boolean) =>
    `flex-1 rounded-lg py-2 font-semibold ${activ ? "bg-white shadow" : "text-gray-500"}`;

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 lg:p-8">
      <div className="mx-auto max-w-md lg:max-w-5xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Programul meu</h1>
            <p className="capitalize text-gray-500">{data}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{user?.name}</p>
            <button onClick={logout} className="text-sm text-red-600 underline">
              Ieși
            </button>
          </div>
        </div>

        <div className="mb-6 flex gap-1 rounded-xl bg-gray-200 p-1 lg:max-w-xs">
          <button className={tabBtn(tab === "azi")} onClick={() => setTab("azi")}>Azi</button>
          <button className={tabBtn(tab === "viitoare")} onClick={() => setTab("viitoare")}>Viitoare</button>
        </div>

        {tab === "azi" && (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              {vizibile.map((s) => (
                <SessionCard
                  key={s.id}
                  s={s}
                  otherActive={anyActive && s.status !== "activ"}
                  onStart={() => handleStart(s)}
                  onUpdate={(changes) => update(s.id, changes)}
                />
              ))}
            </div>

            {exceptii.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-2 text-lg font-bold">Trimise spre aprobare coordonatorului</h2>
                <div className="space-y-2">
                  {exceptii.map((e, i) => (
                    <div key={i} className="rounded-xl border border-yellow-300 bg-yellow-50 p-3 text-sm">
                      <p className="font-semibold">Preluare confirmată – {e.childName}</p>
                      <p>
                        Ședința lui {e.therapist} (pornită la {e.startedAt}) închisă la {ora(e.closedAt)}
                      </p>
                      <p className="text-gray-600">Motiv: {e.motiv}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === "viitoare" && (
          <div className="grid gap-3 lg:grid-cols-2">
            {upcoming.map((u) => (
              <div key={u.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                <p className="text-sm text-gray-500">
                  {u.dayLabel} · {u.plannedStart} – {u.plannedEnd}
                </p>
                <p className="text-lg font-bold">{u.childName}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {pending && (
        <PreluareModal
          open={conflicte(pending)}
          onCancel={() => setPendingId(null)}
          onConfirm={confirmPreluare}
        />
      )}
    </main>
  );
}