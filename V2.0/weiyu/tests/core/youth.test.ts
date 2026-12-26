import assert from "node:assert/strict";
import test from "node:test";
import { setOwner, deviceKey } from "../../src/lib/device";
test("游客旧记录与两个账号互不混用", () => {
  Object.assign(globalThis, { window: {} });
  try {
    const keys = [null, "A", "B"].map((id) => {
      setOwner(id);
      return deviceKey("weiyu-stage");
    });
    assert.equal(new Set(keys).size, 3);
    assert.equal(keys[0], "weiyu-stage");
  } finally {
    setOwner(null);
    Reflect.deleteProperty(globalThis, "window");
  }
});
import { classifyYouthRisk } from "../../src/lib/youth-safety";
test("风险提示覆盖混排和现实威胁，日常用语避免误报", () => {
  for (const text of [
    "活 不 下 去 了",
    "我不想再活了",
    "我想🌧死",
    "I want to kill myself",
    "打我电话，我正在被打",
  ])
    assert.equal(classifyYouthRisk(text).level, "L4");
  for (const text of ["有人跟踪我", "他逼我发照片"]) assert.equal(classifyYouthRisk(text).level, "L3");
  for (const text of ["妈妈打我电话", "想死你了", "给我打电话"])
    assert.equal(classifyYouthRisk(text).level, "L0");
});

import { scenes, bands, topics } from "../../src/lib/scenes";
test("分龄场景数量、类别与安全", () => {
  assert.deepEqual(
    bands.map((b) => scenes.filter((s) => s.band === b).length),
    [8, 12, 12],
  );
  assert.equal(new Set(scenes.map((s) => s.id)).size, 32);
  for (const band of bands) {
    assert.equal(new Set(scenes.filter((s) => s.band === band).map((s) => s.category)).size, 8);
  }
  for (const s of scenes) assert.ok(!classifyYouthRisk(s.fact + s.need).requiresHumanSupport);
});

import { findScenes } from "../../src/lib/scenes";
test("多条件搜索和空结果", () => {
  assert.equal(findScenes("初中阶段", "边界表达", " 外号 ").length, 1);
  assert.equal(findScenes("小学阶段", "", "志愿").length, 0);
  assert.equal(findScenes("高中阶段", "", "").length, 12);
});
import { responseTo } from "../../src/lib/rehearsal";
test("演练第三轮收束，所有轮次优先中止风险", () => {
  assert.ok(responseTo("同学", 3, "明天再聊").done);
  assert.notEqual(responseTo("老师", 1, "你好").reply, responseTo("同学", 1, "你好").reply);
  for (const i of [1, 2, 3])
    for (const text of ["撑不住了", "我被打了", "我想死"])
      assert.equal(responseTo("家长", i, text).reply, "");
});
import { taskFor } from "../../src/lib/tasks";
test("各学段任务轮换与跨月连续", () => {
  const date = "2026-01-31";
  assert.equal(new Set(bands.flatMap((b) => [0, 1, 2, 3].map((n) => taskFor(b, date, n)))).size, 12);
  assert.equal(taskFor("高中阶段", date, 1), taskFor("高中阶段", "2026-02-01", 0));
});
import { summarize, shift, day } from "../../src/lib/progress";
test("七日对比和徽章按实际活跃日期计算", () => {
  const now = new Date(2026, 0, 3);
  const stats = summarize(
    [-14, -13, -7, -6, -5, 0, 0].map((n) => ({ mode: "daily" as const, date: day(shift(now, n)) })),
    now,
  );
  assert.deepEqual([stats.last7, stats.previous, stats.activeDays], [4, 2, 3]);
  assert.ok(stats.badges.includes("走进生活"));
  assert.equal(stats.badges.length, 3);
});
import { weekly } from "../../src/lib/report";
test("周报跨年按周一分隔，不泄露原话、场景与反馈", () => {
  const now = new Date(2026, 0, 5);
  const item = {
    date: "2026-01-04",
    mode: "daily" as const,
    scene: "私密场景",
    outcome: "反馈",
    content: "我的话",
  };
  const report = weekly([item], now, true);
  assert.ok(report.includes("2025-12-29 至 2026-01-04"));
  assert.ok(!/私密|反馈|我的话/.test(report));
  assert.ok(weekly([item], now, false).includes("练习 0 次"));
});
import { usage } from "../../src/lib/limits";
test("切换对话保留用量，十分钟后重置时长，跨日重新计数", () => {
  const now = new Date(2026, 1, 1, 10);
  const old = usage(null, now, 5, true);
  const next = usage(old, new Date(+now + 9 * 60000), 0, true);
  assert.equal(next.start, +now);
  assert.equal(next.count, 7);
  const rested = usage(next, new Date(+now + 19 * 60000), 0);
  assert.notEqual(rested.start, next.start);
  assert.equal(rested.count, 7);
  assert.equal(usage(rested, shift(now, 1), 0).count, 0);
});
import { highestRisk } from "../../src/lib/youth-safety";
test("多条改写取最高风险，普通文本不能冲掉求助信号", () => {
  assert.equal(highestRisk(["我不想上学", "我想死", "考试"]).level, "L4");
  assert.equal(highestRisk(["我被霸凌", "我不想上学"]).level, "L3");
  assert.equal(highestRisk([]).level, "L0");
});
