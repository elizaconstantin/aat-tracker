"use client";
// Datele din backend, în forma folosită de pagini (aceeași ca în lib/mock)
import { useCallback, useEffect, useState } from "react";
import { api, apiUrl } from "@/lib/api";
import { useUser } from "@/lib/auth";
import type { Exceptie, Programare, SesiuneActiva, StatusProgramare, Terapeut } from "@/lib/mock/coordonator";

const ora = (s: string | null) => (s ? new Date(s).toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }) : "–");
const stari: Record<string, StatusProgramare> = { PLANIFICAT: "programata", EFECTUAT: "finalizata", ANULAT_FAMILIE: "anulata", ABSENT: "absent" };

type P = { id: number; child_id: number; start_planned: string; planned_minutes: number; child_name: string; therapist_name: string; status: string; is_group: boolean; session: { id: number; status: string } | null };
type L = { therapists: { id: number; name: string; state: string; sessions: { session_id: number; child: string; start_real: string; group: boolean }[] }[] };
export type ExceptieReala = Exceptie & { endReal: string | null };
type E = { id: number; type: string; reason: string | null; child: string; therapist: string; start_real: string | null; end_real: string | null; session_id: number | null };

export function useDateReale() {
  const token = useUser().user?.token;
  const [date, setDate] = useState({
    programariAzi: [] as Programare[], terapeuti: [] as Terapeut[],
    sesiuniActive: [] as (SesiuneActiva & { pornitaLa: number })[], exceptii: [] as ExceptieReala[],
  });

  const reincarca = useCallback(async () => {
    if (!token) return;
    try {
      const [s, l, e] = await Promise.all([
        api<{ items: P[] }>("/schedule", {}, token), api<L>("/live", {}, token), api<E[]>("/exceptions", {}, token),
      ]);
      setDate({
        programariAzi: s.items.map((p) => ({
          id: String(p.id), data: p.start_planned.slice(0, 10), ora: ora(p.start_planned), durataMin: p.planned_minutes,
          copil: p.child_name, terapeut: p.therapist_name, tip: p.is_group ? "Grup" : "Terapie individuală",
          status: p.session?.status === "ACTIVA" ? "activa" : stari[p.status],
          deAprobat: e.some((x) => x.session_id === p.session?.id),
        })),
        terapeuti: l.therapists.filter((t) => t.state !== "INDISPONIBIL").map((t) => ({ id: String(t.id), nume: t.name, inSesiune: t.sessions.length > 0 })),
        sesiuniActive: l.therapists.flatMap((t) => t.sessions.map((x) => ({
          id: String(x.session_id), terapeut: t.name, copil: x.child, tip: x.group ? "Grup" : "Terapie individuală", sala: "",
          pornitaAcumMin: 0, pornitaLa: Date.parse(x.start_real),
          durataPlanificataMin: s.items.find((p) => p.session?.id === x.session_id)?.planned_minutes ?? 60,
        }))),
        exceptii: e.map((x) => ({
          id: String(x.id), tip: x.type === "PRELUARE_CONFIRMATA" ? "preluare" : "start_stop_suspect",
          copil: x.child, terapeut: x.therapist,
          descriere: x.type === "PRELUARE_CONFIRMATA" ? "Ședința anterioară a rămas deschisă" : "Start/stop rapid",
          start: ora(x.start_real), stop: ora(x.end_real), endReal: x.end_real,
          motivTerapeut: x.type === "PRELUARE_CONFIRMATA" ? x.reason ?? undefined : undefined,
        })),
      });
    } catch {
      // păstrăm ultimele date; reîncercăm la următorul pas
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const prima = setTimeout(reincarca, 0);
    const id = setInterval(reincarca, 10000);
    const ws = new WebSocket(`${apiUrl().replace(/^http/, "ws")}/ws/live?token=${token}`);
    ws.onmessage = () => reincarca();
    return () => { clearTimeout(prima); clearInterval(id); ws.close(); };
  }, [token, reincarca]);

  return { ...date, nrExceptiiInAsteptare: date.exceptii.length, token, reincarca };
}
