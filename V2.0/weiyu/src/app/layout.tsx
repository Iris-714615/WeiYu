import type { Metadata, Viewport } from "next";
import "./globals.css";
import {session} from "@/lib/session";
import {IdentityProvider} from "@/components/Account";

export const metadata: Metadata = {
  title: "未语青少年版｜表达练习场",
  description: "把说不出口的话，练成说得出口的勇气。",
  keywords: ["表达练习", "青少年成长", "社交情绪", "未语"],
  authors: [{ name: "未语团队" }],
  robots: "noindex, nofollow",
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFF0F3",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-ios-bg text-ios-text antialiased min-h-dvh">
        {/* 手机框架容器：移动端全宽，桌面端居中 */}
        <div className="mx-auto max-w-mobile min-h-dvh relative shadow-lg">
          <IdentityProvider user={session()}>{children}</IdentityProvider>
        </div>
      </body>
    </html>
  );
}
