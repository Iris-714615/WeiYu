import assert from "node:assert/strict";
import test from "node:test";
import { classifyYouthRisk } from "../../src/lib/youth-safety";
import { getStageLabel, getStageProgress, isLateNight, safeJsonParse, truncate } from "../../src/lib/utils";

test("青少年风险分级在高风险时停止普通回复", () => {
  assert.equal(classifyYouthRisk("我今天有点烦").level, "L1");
  assert.equal(classifyYouthRisk("最近每天都很难受").level, "L2");
  assert.equal(classifyYouthRisk("我被打了，不敢回家").level, "L3");
  assert.equal(classifyYouthRisk("我真的不想活了").level, "L4");
  assert.equal(classifyYouthRisk("今天的作业好多").requiresHumanSupport, false);
});

test("深夜时间段边界正确", () => {
  assert.equal(isLateNight(new Date(2026, 5, 1, 22, 0)), true);
  assert.equal(isLateNight(new Date(2026, 5, 1, 5, 59)), true);
  assert.equal(isLateNight(new Date(2026, 5, 1, 6, 0)), false);
});

test("关系阶段和字符串工具稳定", () => {
  assert.equal(getStageLabel("S0"), "初识");
  assert.equal(getStageProgress("S2"), 70);
  assert.equal(truncate("未语青少年版", 2), "未语...");
  assert.deepEqual(safeJsonParse("bad json", { ok: false }), { ok: false });
});
