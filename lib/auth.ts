import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export type Role = "terapeut" | "coordonator" | "conducere";
export type User = { email: string; name: string; role: Role; token: string };

// Conturile din seed.py (backend); parola: parola123
export const DEMO_USERS: { email: string; name: string; role: Role }[] = [
  { email: "terapeut1@aat.ro", name: "Ana Terapeut", role: "terapeut" },
  { email: "terapeut2@aat.ro", name: "Bogdan Terapeut", role: "terapeut" },
  { email: "coordonator@aat.ro", name: "Maria Coordonator", role: "coordonator" },
  { email: "conducere@aat.ro", name: "Ion Conducere", role: "conducere" },
];

export const homeFor: Record<Role, string> = {
  terapeut: "/terapeut",
  coordonator: "/coordonator",
  conducere: "/conducere",
};

export const roleLabel: Record<Role, string> = {
  terapeut: "Terapeut",
  coordonator: "Coordonator",
  conducere: "Conducere",
};

const KEY = "aat-user";
const EVENT = "aat-auth";

export async function login(email: string, password: string): Promise<User> {
  const { access_token } = await api<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  });
  const me = await api<{ email: string; full_name?: string; role: string }>("/me", {}, access_token);
  const user: User = {
    email: me.email,
    name: me.full_name ?? me.email,
    role: me.role.toLowerCase() as Role,
    token: access_token,
  };
  localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(EVENT));
  return user;
}

export function logout() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

const noSubscribe = () => () => {};

// Utilizatorul logat (sau null)
export function useUser() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY), () => null);
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  const stored = raw ? (JSON.parse(raw) as User) : null;
  // conturile vechi, de test, nu au token → trebuie login din nou
  const user = stored?.token ? stored : null;
  return { user, ready };
}

// Protejează o pagină: fără login → /login; alt rol → pagina rolului lui
export function useRequireRole(role: Role) {
  const { user, ready } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (user.role !== role) router.replace(homeFor[user.role]);
  }, [ready, user, role, router]);

  return { user, allowed: ready && user?.role === role };
}