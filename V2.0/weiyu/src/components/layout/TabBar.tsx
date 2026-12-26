"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { ComponentType, SVGProps } from "react";

// ─── SVG 图标组件 ───

function CompassIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M14.5 9.5L10 10L9.5 14.5L14 14L14.5 9.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 3V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 19V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 12H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function MessageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M21 11.5C21 16.1944 16.9706 20 12 20C10.5964 20 9.26268 19.7298 8.045 19.2292L3 21L4.83763 16.2927C3.68337 14.9429 3 13.287 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 21C12 21 3 14.5 3 8.5C3 5.5 5.5 3.5 8 3.5C10 3.5 11.5 5 12 6.5C12.5 5 14 3.5 16 3.5C18.5 3.5 21 5.5 21 8.5C21 14.5 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookmarkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M18 20L12 16L6 20V5C6 3.89543 6.89543 3 8 3H16C17.1046 3 18 3.89543 18 5V20Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PersonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Tab 配置 ───

interface TabItem {
  path: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const TABS: TabItem[] = [
  { path: "/discover", label: "首页", icon: CompassIcon },
  { path: "/practice", label: "练习", icon: BookmarkIcon },
  { path: "/companion", label: "成长", icon: HeartIcon },
  { path: "/chat", label: "聊天", icon: MessageIcon },
  { path: "/settings", label: "我的", icon: PersonIcon },
];

/**
 * 底部 Tab 导航栏
 *
 * 毛玻璃效果，固定在底部。
 * 使用 Framer Motion 实现切换动效。
 * 在聊天详情页不显示。
 */
export function TabBar() {
  const pathname = usePathname();
  const router = useRouter();

  // 聊天详情页隐藏 TabBar
  const isChatDetail = /^\/chat\/[^/]+$/.test(pathname);
  if (isChatDetail) return null;

  return (
    <nav aria-label="主要导航" className="glass-tab safe-bottom fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-[820px]">
      <div className="flex items-center justify-around h-[60px] px-1">
        {TABS.map((tab) => {
          const isActive = pathname === tab.path || pathname.startsWith(tab.path + "/");
          const Icon = tab.icon;

          return (
            <button
              aria-current={isActive?"page":undefined}
              key={tab.path}
              onClick={() => router.push(tab.path)}
              className="relative flex flex-col items-center justify-center flex-1 h-full -mt-0.5"
            >
              <AnimatePresence mode="wait">
                {isActive ? (
                  <motion.div
                    key="active"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="flex flex-col items-center"
                  >
                    <Icon
                      className="text-ios-accent"
                      width={24}
                      height={24}
                    />
                    <span className="text-xs font-medium text-ios-accent mt-0.5">
                      {tab.label}
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="inactive"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="flex flex-col items-center"
                  >
                    <Icon
                      className="text-stone-600"
                      width={24}
                      height={24}
                    />
                    <span className="text-xs font-medium text-stone-600 mt-0.5">
                      {tab.label}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
