"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { OpenSession } from "@/lib/mock";

const motive = ["A uitat să oprească", "Start din greșeală", "Altul"];

export function PreluareModal({
  open,
  acum,
  onCancel,
  onConfirm,
}: {
  open: OpenSession[];
  acum: string;
  onCancel: () => void;
  onConfirm: (motiv: string) => void;
}) {
  const [confirmat, setConfirmat] = useState(false);
  const [motiv, setMotiv] = useState("");
  const [detalii, setDetalii] = useState("");
  const motivFinal = motiv === "Altul" ? detalii.trim() : motiv;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 lg:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preluare-titlu"
        className="w-full max-w-md rounded-t-3xl border-t-4 border-[#F7931E] bg-white px-5 pb-6 pt-3 text-slate-900 shadow-2xl lg:rounded-3xl"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200 lg:hidden" />

        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <TriangleAlert className="h-5 w-5" />
          </span>
          <h2 id="preluare-titlu" className="pt-1 text-xl font-bold leading-snug">
            Ședința anterioară e încă deschisă
          </h2>
        </div>

        {open.map((o) => (
          <p key={o.childName} className="mt-3 text-[15px] text-slate-600">
            {o.childName} are o ședință pornită la{" "}
            <strong className="text-slate-900">{o.startedAt}</strong> de{" "}
            <strong className="text-slate-900">{o.therapist}</strong>, care nu a fost oprită.
          </p>
        ))}

        <p className="mt-3 rounded-xl bg-slate-100 p-3 text-sm text-slate-600">
          Dacă ai preluat copilul, ședința veche se închide acum ({acum}), a ta pornește, iar
          coordonatorul primește cazul spre aprobare.
        </p>

        <label
          className={`mt-4 flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 font-semibold transition ${
            confirmat ? "border-[#1B8BC4] bg-sky-50" : "border-slate-200"
          }`}
        >
          <input
            type="checkbox"
            checked={confirmat}
            onChange={(e) => setConfirmat(e.target.checked)}
            className="h-5 w-5 accent-[#1B8BC4]"
          />
          Confirm că am preluat copilul
        </label>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Motiv *</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {motive.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={motiv === m}
              onClick={() => setMotiv(m)}
              className={`rounded-full border-2 px-4 py-2.5 text-sm font-semibold transition ${
                motiv === m
                  ? "border-[#1B8BC4] bg-sky-50 text-[#1677A8]"
                  : "border-slate-200 text-slate-800 hover:border-slate-300"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {motiv === "Altul" && (
          <textarea
            value={detalii}
            onChange={(e) => setDetalii(e.target.value)}
            placeholder="Scrie motivul"
            rows={3}
            className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-base"
          />
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-5 py-4 font-semibold hover:bg-slate-50"
          >
            Renunță
          </button>
          <button
            type="button"
            disabled={!confirmat || !motivFinal}
            onClick={() => onConfirm(motivFinal)}
            className="flex-1 rounded-xl bg-[#1B8BC4] py-4 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-lg shadow-sky-700/20 transition hover:bg-[#1677A8] disabled:opacity-40"
          >
            Confirmă preluarea
          </button>
        </div>
      </div>
    </div>
  );
}