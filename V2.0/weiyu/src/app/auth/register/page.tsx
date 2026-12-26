"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Turnstile } from "@marsidev/react-turnstile";

export default function Register() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (turnstileSiteKey && !turnstileToken) {
      setError("请完成人机验证");
      return;
    }

    if (password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    if (password.length < 6) {
      setError("密码长度至少为6位");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          username,
          email,
          password,
          turnstileToken,
        }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("weiyu-user", JSON.stringify(data.user));
        router.push("/discover");
      } else {
        setError(data.message || "注册失败");
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  }, [username, email, password, confirmPassword, turnstileToken, router]);

  return (
    <div className="min-h-dvh bg-ios-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <motion.h1
            className="text-3xl font-bold text-ios-text mb-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            未语
          </motion.h1>
          <p className="text-ios-text/50">创建新账号</p>
        </div>

        <div className="bg-ios-text/[0.03] backdrop-blur-xl rounded-2xl border border-ios-text/[0.06] p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ios-text/70 mb-1.5">
                用户名
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
                className="w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ios-text/70 mb-1.5">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入邮箱"
                className="w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ios-text/70 mb-1.5">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ios-text/70 mb-1.5">
                确认密码
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="请再次输入密码"
                className="w-full px-4 py-2.5 rounded-xl bg-ios-text/[0.04] border border-ios-text/[0.08] text-ios-text placeholder:text-ios-text/30 focus:outline-none focus:border-ios-accent/50 transition-colors"
                required
              />
            </div>

            {turnstileSiteKey ? (
              <div className="mt-2">
                <Turnstile
                  siteKey={turnstileSiteKey}
                  onSuccess={(token) => setTurnstileToken(token)}
                  onError={() => setError("人机验证失败，请重试")}
                  className="w-full"
                />
              </div>
            ) : (
              <p className="text-xs text-ios-text/35 text-center">开发环境已跳过人机验证</p>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm text-center"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-ios-accent text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-ios-accent/90 transition-colors"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {isLoading ? "注册中..." : "注册"}
            </motion.button>
          </form>

          <motion.div
            className="mt-6 text-center text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <span className="text-ios-text/50">已有账号？</span>
            <button
              onClick={() => router.push("/auth/login")}
              className="text-ios-accent ml-1 hover:underline"
            >
              立即登录
            </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
