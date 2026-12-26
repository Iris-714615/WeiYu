"use client";
import { useEffect, useState } from "react";
import { scenes } from "@/lib/scenes";
import { TabBar } from "@/components/layout/TabBar";
import { Support } from "@/components/Support";
import { StagePicker } from "@/components/StagePicker";
import { Growth } from "@/components/Growth";
import { Notebook, SaveLine } from "@/components/Notebook";
import { Privacy } from "@/components/Privacy";
import { useProgress, finish, reflect, outcomes, type Mode } from "@/lib/progress";
import { highestRisk } from "@/lib/youth-safety";
import { exercise, modeFrom, options } from "@/lib/workshop";

import { Bedtime } from "@/components/Bedtime";
import { Daily } from "@/components/Daily";
import { responseTo } from "@/lib/rehearsal";
const people = ["同学", "家长", "老师"];
const feelings = ["委屈", "紧张", "失落", "生气", "困惑", "开心", "担心", "孤单", "失望", "平静"];
const needs = ["先听我说完", "给我一点时间", "一起想想办法", "下次先问问我", "给我一个提示"];

function Choices({
  title,
  values,
  value,
  onPick,
}: {
  title: string;
  values: string[];
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold">{title}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((item) => (
          <button
            key={item}
            aria-pressed={value === item}
            onClick={() => onPick(item)}
            className={
              "rounded-full px-3 py-2 text-sm " +
              (value === item ? "bg-[#843951] text-white" : "bg-[#f7f1ef]")
            }
          >
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
const action = "mt-4 w-full rounded-2xl bg-[#843951] py-3 text-white font-medium disabled:opacity-55";
export default function PracticePage() {
  const [sceneId, pickScene] = useState("");
  const scene = scenes.find((s) => s.id === sceneId);
  const [mode, choose] = useState<Mode>("expression");
  const [draft, write] = useState("");
  const [sample, show] = useState("");
  const [person, who] = useState("同学");
  const [strength, rate] = useState(3);
  const [feeling, feel] = useState("委屈");
  const [need, want] = useState("先听我说完");
  const [edited, revise] = useState<Record<string, string>>({});
  const [generated, set] = useState(false);
  const [recorded, record] = useState(false);
  const [turns, advance] = useState<string[]>([]);
  const [feedback, answer] = useState("");
  const [warning, warn] = useState("");
  const stats = useProgress();
  useEffect(() => {
    const sync = () => {
      const params = new URLSearchParams(location.search);
      const item = scenes.find((s) => s.id === params.get("scene"));
      pickScene(item?.id ?? "");
      choose(modeFrom(params.get("mode")));
      reset();
      write(item?.fact ?? "");
      who(item?.person ?? "同学");
      want(item?.need ?? needs[0]!);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function reset() {
    advance([]);
    revise({});
    set(false);
    record(false);
    warn("");
    answer("");
  }
  function change(m: Mode, text = "") {
    reset();
    choose(m);
    write(text);
    if (!text) {
      pickScene("");
      want(needs[0]!);
    }
    window.history.replaceState(null, "", "/practice?mode=" + m);
  }
  const result = exercise(draft, person, feeling, need);
  const daily = mode === "daily",
    rest = mode === "rest",
    role = mode === "roleplay";
  const task = daily || rest;
  const safety = highestRisk([draft, ...Object.values(edited), ...(role ? [feedback, ...turns] : [])]);
  const risk = !task && safety.requiresHumanSupport;
  const conversation = [draft, ...turns];
  const round = conversation.length;
  useEffect(() => {
    if (risk) document.getElementById("safety-notice")?.scrollIntoView({ block: "nearest" });
  }, [risk, safety.level]);
  const done = daily ? stats.daily : rest ? stats.rested : recorded;
  function complete() {
    if (done || risk || (!task && (!generated || !result.lines.length))) return;
    if (finish(mode, new Date(), scene?.id)) {
      record(true);
      warn("");
    } else warn("这次没能记录，请检查浏览器存储权限或刷新查看。");
  }
  const lines =
    mode === "emotion"
      ? [
          {
            label: "把感受和需要连起来",
            text:
              draft.trim().replace(/[。！？]+$/, "") +
              "。我现在" +
              (strength > 3 ? "很" : strength < 3 ? "有一点" : "感到") +
              feeling +
              "，希望" +
              (person === "老师" ? "您" : "你") +
              "能" +
              need +
              "。",
          },
        ]
      : result.lines;
  return (
    <main
      className={
        "min-h-dvh px-4 pt-8 pb-28 space-y-4 " + (rest ? "bg-[#e3e4f1] text-[#303553]" : "bg-[#fff9f6]")
      }
    >
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-3xl">表达练习场</h1>
        <a href="/practice/scenes" className="text-sm text-rose-900 py-2">
          场景库 →
        </a>
      </div>
      <p className="text-sm leading-6 text-stone-600">
        AI 练习助手使用本地模板。请省略真实姓名、学校和联系方式。只有手动保存的句子才会进入本机句子本。
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, title]) => (
          <button
            key={id}
            aria-pressed={mode === id}
            onClick={() => {
              if (mode !== id) change(id);
            }}
            className={
              "text-sm rounded-full px-3 py-2 " +
              (mode === id ? "bg-[#843951] text-white" : "bg-[#f4e9e5]")
            }
          >
            {title}
          </button>
        ))}
      </div>
      <section className="rounded-3xl bg-white p-5 shadow-sm">
        {task ? (
          <>
            <h2 className="text-xl font-semibold">{rest ? "睡前放下" : "今天的小任务"}</h2>
            {daily ? <Daily date={stats.today} done={done} /> : <Bedtime done={done} />}
            {daily && <p className="text-sm text-stone-600">有合适的机会再试。可以跳过，明天再来。</p>}
          </>
        ) : (
          <>
            {scene ? (
              <div className="rounded-2xl p-3 bg-teal-50 text-sm">
                {scene.category} · {scene.title}
                <button
                  className="ml-3 underline"
                  onClick={() => {
                    want(needs[0]!);
                    change(mode);
                  }}
                >
                  退出场景
                </button>
              </div>
            ) : (
              <StagePicker onSample={show} />
            )}
            <Choices
              title="想和谁说？"
              values={people}
              value={person}
              onPick={(v) => {
                reset();
                who(v);
              }}
            />
            <label className="mt-4 block text-sm font-semibold" htmlFor="draft">
              {role ? "想对" + person + "说的第一句" : "发生了什么？"}
            </label>
            <textarea
              id="draft"
              rows={3}
              className="mt-2 w-full rounded-xl border border-rose-200 p-3 text-base"
              maxLength={role ? 500 : 300}
              placeholder={sample}
              value={draft}
              onChange={(e) => {
                reset();
                write(e.target.value);
              }}
            />
            <div className="flex justify-between text-xs text-stone-600">
              <button
                className="py-1 underline"
                onClick={() => {
                  reset();
                  write(scene?.fact ?? sample);
                }}
              >
                试用示例
              </button>
              <span>
                {draft.length}/{role ? 500 : 300}
              </span>
            </div>
            {!role && (
              <>
                <Choices
                  title="这时的感受"
                  values={feelings}
                  value={feeling}
                  onPick={(v) => {
                    reset();
                    feel(v);
                  }}
                />
                {mode === "emotion" && (
                  <div className="mt-5 rounded-2xl p-4 bg-teal-50">
                    <label className="text-sm font-semibold">
                      现在有多{feeling}？ {strength} / 5
                      <input
                        className="w-full my-3 accent-teal-800"
                        type="range"
                        min={1}
                        max={5}
                        value={strength}
                        onChange={(e) => {
                          reset();
                          rate(Number(e.target.value));
                        }}
                      />
                    </label>
                    <p className="text-sm leading-6">
                      {strength >= 4 && feeling !== "开心" && feeling !== "平静"
                        ? "感觉很强烈时，可以先踩稳地面，慢慢呼气。等准备好再开口。"
                        : "不用急着改变这种感受。你最希望对方做哪件小事？"}
                    </p>
                  </div>
                )}
                <Choices
                  title="我希望对方…"
                  values={Array.from(new Set(scene ? [scene.need, ...needs] : needs))}
                  value={need}
                  onPick={(v) => {
                    reset();
                    want(v);
                  }}
                />
              </>
            )}
            {!generated && !risk && (
              <button
                className={action}
                disabled={!result.lines.length && !result.risk.requiresHumanSupport}
                onClick={() => set(true)}
              >
                {role ? "开始演练" : mode === "emotion" ? "整理成一句话" : "看看三种说法"}
              </button>
            )}
          </>
        )}
        {risk && (
          <div
            id="safety-notice"
            role="alert"
            className="mt-3 scroll-my-24 rounded-2xl bg-amber-50 p-4 text-base leading-7"
          >
            {safety.reply}
          </div>
        )}
        {generated && !result.risk.requiresHumanSupport && !task && (
          <div className="mt-4 space-y-3" aria-live="polite">
            {role ? (
              <div className="rounded-2xl bg-teal-50 p-4 leading-7">
                <p className="text-xs text-teal-900">模拟回应 · {person}</p>
                {conversation.map((line, i) => (
                  <div key={i} className="pt-3 break-words">
                    <p className="text-stone-700">我 · {line}</p>
                    <p className="font-medium">
                      {i === 2 ? "演练回顾" : person + " · 模拟"}　
                      {responseTo(person, i + 1, line).reply}
                    </p>
                  </div>
                ))}
                {round < 3 ? (
                  <>
                    {!risk && (
                      <Choices
                        title={"第 " + (round + 1) + " / 3 轮 · 选一句或自己写"}
                        values={
                          round === 1
                            ? ["我希望你能" + need + "。", "请先听我说完。"]
                            : ["可以明天再确认吗？", "我希望过几分钟再谈。"]
                        }
                        value={feedback}
                        onPick={answer}
                      />
                    )}
                    <textarea
                      aria-label="我的下一句"
                      maxLength={300}
                      rows={2}
                      className="w-full mt-3 rounded-xl p-3"
                      value={feedback}
                      onChange={(e) => answer(e.target.value)}
                    />
                    <button
                      className={action}
                      disabled={!feedback.trim() || risk}
                      onClick={() => {
                        advance([...turns, feedback.trim()]);
                        answer("");
                      }}
                    >
                      {round === 1 ? "接着练" : "查看回顾"}
                    </button>
                  </>
                ) : (
                  <p className="mt-4 text-sm">三轮结束。现实中对方的反应可能不同，你可以随时停下来。</p>
                )}
              </div>
            ) : (
              lines.map((line) => {
                const text = edited[line.label] ?? line.text;
                return (
                  <article key={line.label} className="rounded-2xl bg-[#fff4ef] p-4">
                    <label className="block text-sm font-bold text-rose-900">
                      {line.label} · 可以改成自己的话
                      <textarea
                        rows={4}
                        maxLength={500}
                        value={text}
                        className="mt-2 w-full rounded-xl p-3 text-base font-normal text-stone-800"
                        onChange={(e) => revise({ ...edited, [line.label]: e.target.value })}
                      />
                    </label>
                    {text !== line.text && (
                      <button
                        className="text-sm underline py-2"
                        onClick={() => revise({ ...edited, [line.label]: line.text })}
                      >
                        恢复原句
                      </button>
                    )}
                    {!risk && !!text.trim() && (
                      <>
                        <SaveLine key={text} text={text.trim()} />
                        <button
                          className="text-sm underline py-2"
                          onClick={() => change("roleplay", text.trim())}
                        >
                          用这句话演练
                        </button>
                      </>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}
        {(task || (generated && !risk && (!role || round === 3))) && (
          <button className={action} disabled={done} onClick={complete}>
            {done ? "已记录 ✓" : daily ? "我完成了" : rest ? "结束今天的练习" : "记录这次练习"}
          </button>
        )}
        {daily && done && (
          <div className="mt-4">
            <Choices
              title="这次尝试怎么样？（可跳过）"
              values={outcomes}
              value={
                stats.entries.find((e) => e.mode === "daily" && e.date === stats.today)?.outcome ?? ""
              }
              onPick={(v) => warn(reflect(v) ? "" : "暂时无法保存回顾。")}
            />
            <p className="text-sm mt-3">只在本机记录选项。愿意试一试就值得肯定。</p>
          </div>
        )}
        {warning && <p role="alert">{warning}</p>}
      </section>
      <Support key={risk ? safety.level : "normal"} urgent={risk} level={safety.level} />
      {!risk && !rest && (
        <>
          <Notebook />
          <div id="progress" className="scroll-mt-5">
            <p className="mb-3 text-sm">
              累计 {stats.total} 次 · 连续 {stats.streak} 天
            </p>
            <Growth />
          </div>
          <details className="rounded-2xl bg-white p-4 text-sm">
            <summary className="cursor-pointer">隐私与本机数据</summary>
            <Privacy />
          </details>
        </>
      )}
      <TabBar />
    </main>
  );
}
