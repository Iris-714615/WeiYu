import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "未语",
  description: "未说出口的，会被轻轻回应。",
  keywords: ["情绪陪伴", "夜间聊天", "未语", "情感支持"],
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
  maximumScale: 1,
  userScalable: false,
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
        <div className="mx-auto max-w-mobile min-h-dvh relative overflow-hidden shadow-2xl">
          {children}
        </div>
      </body>
    </html>
  );
}
