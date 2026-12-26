"use client";
import { useEffect, useState } from "react";

const steps = [
  "让肩膀松下来，找个舒服的位置。照自己的节奏呼吸。",
  "想一件可以留给明天的事。现在不用把它解决。",
  "在心里对自己说，今天先到这里。放下屏幕，好好休息。",
];
export function Bedtime({ done }: { done: boolean }) {
  const [index, step] = useState(0);
  const [supported, enable] = useState(false);
  const [speaking, say] = useState(false);
  const [notice, warn] = useState("");
  useEffect(() => {
    const synth = window.speechSynthesis;
    enable(!!synth && "SpeechSynthesisUtterance" in window);
    return () => synth?.cancel();
  }, [done]);
  if (done) return <p className="mt-4 leading-8">今天的练习结束了。晚安，明天见。</p>;
  return (
    <div className="pt-4">
      <p className="text-sm text-indigo-900">静心片刻 · {index + 1} / 3</p>
      <p aria-live="polite" className="my-5 text-lg leading-9">
        {steps[index]}
      </p>
      <div className="flex flex-wrap gap-5 text-sm">
        {index < 2 && (
          <button
            className="py-3 underline"
            onClick={() => {
              window.speechSynthesis?.cancel();
              say(false);
              step(index + 1);
            }}
          >
            下一步
          </button>
        )}
        {supported && (
          <button
            className="py-3 underline"
            onClick={() => {
              const synth = window.speechSynthesis;
              if (speaking) {
                synth.cancel();
                say(false);
                return;
              }
              const voice = new SpeechSynthesisUtterance(steps[index]);
              voice.lang = "zh-CN";
              voice.rate = 0.8;
              voice.onend = () => say(false);
              voice.onerror = (e) => {
                say(false);
                if (!["canceled", "interrupted"].includes(e.error)) warn("设备暂时无法朗读，可以默读。");
              };
              say(true);
              synth.speak(voice);
            }}
          >
            {speaking ? "停止朗读" : "朗读这一步"}
          </button>
        )}
      </div>
      <p role="status" className="text-sm">
        {notice}
      </p>
    </div>
  );
}
