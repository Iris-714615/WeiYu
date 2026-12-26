"use client";

import { motion, AnimatePresence } from "framer-motion";

interface TypingIndicatorProps {
  visible: boolean;
}

/**
 * "正在输入..." 指示器
 *
 * 三个跳动圆点，毛玻璃气泡风格
 * 苹果 iMessage 风格动画
 */
export function TypingIndicator({ visible }: TypingIndicatorProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="flex px-4 my-[4px] justify-start"
        >
          <div className="bg-ios-text/[0.06] backdrop-blur-xl rounded-[18px] rounded-bl-[6px] px-4 py-3">
            <div className="flex items-center gap-[3px]">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-[7px] h-[7px] rounded-full bg-white/50"
                  animate={{
                    opacity: [0.3, 1, 0.3],
                    scale: [0.8, 1, 0.8],
                    y: [0, -4, 0],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
