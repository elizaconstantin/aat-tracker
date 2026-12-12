"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { login, homeFor, roleLabel, useUser, DEMO_USERS } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { user, ready } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Dacă e deja logat, îl trimitem direct la pagina lui
  useEffect(() => {
    if (ready && user) router.replace(homeFor[user.role]);
  }, [ready, user, router]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Completează emailul și parola.");
      return;
    }
    const u = login(email, password);
    if (!u) {
      setError("Email sau parolă greșită.");
      return;
    }
    router.replace(homeFor[u.role]);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4 font-(family-name:--font-geist-sans) text-gray-900">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold">AAT Tracker</h1>
          <p className="text-gray-500">Asociația Autism Transilvania</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-base"
              placeholder="nume@aat.ro"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Parolă</label>
            <div className="flex gap-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="rounded-lg border border-gray-300 px-3 text-sm text-gray-600"
              >
                {showPassword ? "Ascunde" : "Arată"}
              </button>
            </div>
          </div>

          {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}

          <button type="submit" className="w-full rounded-xl bg-green-600 py-3 text-lg font-semibold text-white">
            Intră în cont
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 p-4">
          <p className="mb-2 text-sm font-medium text-gray-600">Conturi de test (parola: demo123)</p>
          <div className="space-y-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.email}
                type="button"
                onClick={() => {
                  setEmail(u.email);
                  setPassword("demo123");
                  setError("");
                }}
                className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left text-sm shadow-sm"
              >
                <span>{u.name}</span>
                <span className="text-gray-500">{roleLabel[u.role]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}