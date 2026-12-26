"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * 根路由 — 重定向到发现页
 * 不需要认证，直接跳转
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/discover");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-dvh bg-ios-bg">
      <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
    </div>
  );
}
