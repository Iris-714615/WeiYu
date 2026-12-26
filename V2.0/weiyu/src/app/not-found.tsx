import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-dvh bg-ios-bg flex items-center justify-center p-6 text-center">
      <div className="max-w-xs">
        <div className="text-4xl mb-4" aria-hidden="true">
          🫧
        </div>
        <h1 className="text-xl font-semibold text-ios-text">这里还没有故事</h1>
        <p className="mt-2 text-sm leading-6 text-ios-text/50">回到发现页，选择一个声音开始吧。</p>
        <Link
          href="/discover"
          className="inline-block mt-6 rounded-full bg-ios-accent px-5 py-2.5 text-sm text-white"
        >
          回到发现
        </Link>
      </div>
    </main>
  );
}
