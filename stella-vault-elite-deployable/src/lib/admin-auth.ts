import { useEffect, useState } from "react";

const KEY = "stellaware_admin";
const USER = "stella";
const PASS = "stella212";

export function isAdmin() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) === "1";
}
export function login(u: string, p: string) {
  if (u === USER && p === PASS) {
    localStorage.setItem(KEY, "1");
    return true;
  }
  return false;
}
export function logout() {
  localStorage.removeItem(KEY);
}
export function useIsAdmin() {
  const [v, setV] = useState(false);
  useEffect(() => {
    setV(isAdmin());
    const handler = () => setV(isAdmin());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);
  return [v, setV] as const;
}
