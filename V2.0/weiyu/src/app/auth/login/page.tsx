"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");
      const normalizedUsername = username.trim();
      if (!normalizedUsername || !password) {
        setError("请输入用户名和密码");
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "login", username: normalizedUsername, password }),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.success) {
          setError(data?.message || "登录失败，请稍后重试");
          return;
        }
        const redirect = new URLSearchParams(window.location.search).get("redirect");
        location.replace(
          redirect && ["/settings", "/companion", "/memories", "/practice", "/chat"].includes(redirect)
            ? redirect
            : "/discover",
        );
      } catch {
        setError("网络连接失败，请检查网络后重试");
      } finally {
        setIsLoading(false);
      }
    },
    [password, router, username],
  );

  return (
    <main className="min-h-dvh bg-ios-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <p className="text-4xl mb-3" aria-hidden="true">
            🌙
          </p>
          <h1 className="text-3xl font-bold text-ios-text mb-2">欢迎回来</h1>
          <p className="text-stone-600">说不出口的话，先练一遍</p>
        </div>

        <div className="bg-ios-text/[0.03] backdrop-blur-xl rounded-2xl border border-ios-text/[0.06] p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm font-medium text-ios-text/70">
              用户名
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="请输入用户名"
                autoComplete="username"
                className="mt-1.5 w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </label>
            <label className="block text-sm font-medium text-ios-text/70">
              密码
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="请输入密码"
                autoComplete="current-password"
                className="mt-1.5 w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </label>

            {error && (
              <p role="alert" className="text-red-500 text-sm text-center">
                {error}
              </p>
            )}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-xl bg-ios-accent text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {isLoading ? "登录中..." : "登录"}
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600">
            还没有账号？
            <button
              onClick={() => router.push("/auth/register")}
              className="text-ios-accent ml-1 hover:underline"
            >
              创建账号
            </button>
          </p>
          <button
            onClick={() => router.push("/discover")}
            className="w-full mt-3 text-xs text-stone-600 hover:text-ios-text/60"
          >
            先逛逛，不登录也可以看看
          </button>
        </div>
      </motion.div>
    </main>
  );
}
