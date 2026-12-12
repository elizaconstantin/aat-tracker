"use client";

import { useState } from "react";
import { OpenSession } from "@/lib/mock";

const motive = [
  "Terapeutul anterior a uitat să oprească ședința",
  "Predare directă, fără Stop",
  "Altul",
];

export function PreluareModal({
  open,
  onCancel,
  onConfirm,
}: {
  open: OpenSession[];
  onCancel: () => void;
  onConfirm: (motiv: string) => void;
}) {
  const [motiv, setMotiv] = useState("");
  const [detalii, setDetalii] = useState("");
  const motivFinal = motiv === "Altul" ? detalii.trim() : motiv;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 text-gray-900 lg:items-center">
      <div className="w-full max-w-md rounded-t-2xl bg-white p-5 lg:rounded-2xl">
        <h2 className="text-lg font-bold text-red-700">Ședința anterioară este încă deschisă</h2>

        {open.map((o) => (
          <p key={o.childName} className="mt-1 text-sm text-gray-600">
            {o.childName} – {o.therapist}, pornită la {o.startedAt}
          </p>
        ))}

        <p className="mt-3 text-sm">
          Confirmi că ai preluat copilul? Ședința veche se închide acum, iar cazul ajunge la
          coordonator pentru aprobare.
        </p>

        <label className="mt-4 block text-sm font-medium">Motiv</label>
        <select
          value={motiv}
          onChange={(e) => setMotiv(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 bg-white p-3"
        >
          <option value="">Alege motivul…</option>
          {motive.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        {motiv === "Altul" && (
          <textarea
            value={detalii}
            onChange={(e) => setDetalii(e.target.value)}
            placeholder="Scrie motivul"
            className="mt-2 w-full rounded-lg border border-gray-300 p-3"
            rows={3}
          />
        )}

        <div className="mt-5 flex gap-2">
          <button onClick={onCancel} className="flex-1 rounded-xl border border-gray-300 py-3 font-semibold">
            Renunță
          </button>
          <button
            disabled={!motivFinal}
            onClick={() => onConfirm(motivFinal)}
            className="flex-1 rounded-xl bg-green-600 py-3 font-semibold text-white disabled:opacity-40"
          >
            Confirm preluarea
          </button>
        </div>
      </div>
    </div>
  );
}