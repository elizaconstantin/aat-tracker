import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export type Role = "terapeut" | "coordonator" | "conducere";
export type User = { email: string; name: string; role: Role };

// Conturi de test – se înlocuiesc cu backend-ul mai târziu
const USERS: (User & { password: string })[] = [
  { email: "terapeut@aat.ro", password: "demo123", name: "Ana Pop", role: "terapeut" },
  { email: "terapeut2@aat.ro", password: "demo123", name: "Mihai Ionescu", role: "terapeut" },
  { email: "coordonator@aat.ro", password: "demo123", name: "Ioana Marin", role: "coordonator" },
  { email: "conducere@aat.ro", password: "demo123", name: "Dan Rusu", role: "conducere" },
];

export const DEMO_USERS: User[] = USERS.map(({ email, name, role }) => ({ email, name, role }));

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

export function login(email: string, password: string): User | null {
  const found = USERS.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password
  );
  if (!found) return null;
  const user: User = { email: found.email, name: found.name, role: found.role };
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
  const user = raw ? (JSON.parse(raw) as User) : null;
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