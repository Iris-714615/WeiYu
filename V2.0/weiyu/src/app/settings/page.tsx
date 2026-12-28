"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Account";
import Link from "next/link";
import { StagePicker } from "@/components/StagePicker";
import { Privacy } from "@/components/Privacy";
import { TabBar } from "@/components/layout/TabBar";
import { useProgress } from '@/lib/progress';
import { StorageInfo } from "@/components/StorageInfo";
import { getSavedMemories } from "@/lib/chat-storage";
import { finalVersion } from "@/lib/final-version";
export default function Settings() {
  const user = useAccount();
  const stats = useProgress();
  const [memories, set] = useState(0);
  const [error, warn] = useState("");
  const [sample, show] = useState("");
  useEffect(() => set(getSavedMemories().length), []);
  async function logout() {
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      if (!res.ok || !(await res.json()).success) throw new Error();
      try {
        localStorage.removeItem("weiyu-user");
      } catch {}
      location.replace("/discover");
    } catch {
      warn("退出未成功，请检查网络后重试。");
    }
  }
  return (
    <main className="px-5 pt-10 pb-28 space-y-4">
      <h1 className="text-3xl font-bold">我的</h1>
      <p className="text-sm">
        本周练习 {stats.week} 次 ·{" "}
        <Link className="underline" href="/memories">
          收藏 {memories} 条
        </Link>
      </p>
      <section className="bg-white rounded-2xl p-4">
        <StagePicker onSample={show} />
        <p className="mt-2 text-sm">示例 · {sample}</p>
      </section>
      <StorageInfo />
      <details className="bg-white rounded-2xl p-4">
        <summary className="cursor-pointer">隐私与本机数据</summary>
        <Privacy />
      </details>
      <details className="bg-white rounded-2xl p-4">
        <summary className="cursor-pointer">关于未语</summary>
        <p className="mt-2 text-sm leading-6">
          练习用自己的话表达感受和需要。这里使用预设话术，不能代替老师、医生或紧急求助服务。
        </p>
      </details>
      {user ? (
        <button className="block w-full p-3 text-red-800" onClick={logout}>
          退出 {user.username}
        </button>
      ) : (
        <Link className="block py-3 underline" href="/auth/login">
          游客模式 · 登录账号
        </Link>
      )}
      {error && <p role="alert">{error}</p>}
      <p className="text-center text-xs">未语青少年版 v{finalVersion}</p>
      <TabBar />
    </main>
  );
}
