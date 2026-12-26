"use client";
import { setOwner } from "@/lib/device";
import { createContext, useContext, useEffect, type ReactNode } from "react";
type Identity = { id: string; username: string; expires: number } | null;
const Account = createContext<Identity>(null);
export const useAccount = () => useContext(Account);
export function IdentityProvider({ user, children }: { user: Identity; children: ReactNode }) {
  setOwner(user?.id ?? null);
  useEffect(() => {
    try {
      localStorage.removeItem("weiyu-user");
    } catch {}
    const verify = async () => {
      try {
        const res = await fetch("/api/auth", { cache: "no-store" });
        if (res.ok && (await res.json()).user?.id !== user?.id) location.reload();
      } catch {}
    };
    const timer = user
      ? setTimeout(() => location.reload(), Math.max(0, user.expires - Date.now()))
      : undefined;
    const changes =
      typeof BroadcastChannel === "function" ? new BroadcastChannel("weiyu-identity") : null;
    if (changes) {
      changes.onmessage = verify;
      changes.postMessage("check");
    }
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", verify);
    return () => {
      changes?.close();
      clearTimeout(timer);
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", verify);
    };
  }, [user]);
  return <Account.Provider value={user}>{children}</Account.Provider>;
}
