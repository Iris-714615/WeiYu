"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 生产环境只记录摘要，避免把用户聊天内容写入日志。
    console.error("WeiYu page error", { digest: error.digest });
  }, [error.digest]);

  return (
    <main className="min-h-dvh bg-ios-bg flex items-center justify-center p-6 text-center">
      <div className="max-w-xs">
        <div className="text-4xl mb-4" aria-hidden="true">
          🌙
        </div>
        <h1 className="text-xl font-semibold text-ios-text">这段陪伴暂时走神了</h1>
        <p className="mt-2 text-sm leading-6 text-ios-text/50">重新试一次，刚才的聊天会继续保留。</p>
        <button
          onClick={() => reset()}
          className="mt-6 rounded-full bg-ios-accent px-5 py-2.5 text-sm text-white"
        >
          重新加载
        </button>
      </div>
    </main>
  );
}
