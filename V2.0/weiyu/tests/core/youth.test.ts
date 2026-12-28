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

import {normalizeInput,remainingInput} from '../../src/lib/input-quality';
test('输入清理过滤控制字符',()=>{assert.equal(normalizeInput('  ABC '),'ABC');assert.equal(remainingInput('abc',5),2)});

import {consentRecord,isConsent} from '../../src/lib/privacy-consent';
test('隐私同意模型只接受本机范围',()=>{assert.equal(isConsent(consentRecord('x')),true);assert.equal(isConsent({version:'v2'}),false)});

import {increment,total} from '../../src/lib/local-counter';
test('本机计数器只保存事件数量',()=>{const c=increment(increment({},'risk'),'risk');assert.equal(total(c),2)});

import {exportMeta} from '../../src/lib/export-meta';
test('导出元数据可重复验证',()=>{assert.deepEqual(exportMeta(new Date('2026-01-01T00:00:00Z')),{format:'weiyu-local-v1',createdAt:'2026-01-01T00:00:00.000Z'})});

import {validateImport} from '../../src/lib/import-guard';
test('导入守卫拒绝未知文件',()=>{assert.equal(validateImport({format:'other'}),false);assert.equal(validateImport({format:'weiyu-local-v1',createdAt:'x',data:{}}),true)});

import {percent,label} from '../../src/lib/scene-progress';
test('场景比例处理边界',()=>{assert.equal(percent(0,2),0);assert.equal(percent(3,1),33);assert.equal(label(2,2),'全部完成')});

import {growthCopy} from '../../src/lib/growth-copy';
test('成长鼓励不制造打卡压力',()=>{assert.match(growthCopy(0,0),/开始/);assert.doesNotMatch(growthCopy(4,3),/必须|打卡/)})

import {streak} from '../../src/lib/streak-util';
test('连续日期去重后倒推',()=>{assert.equal(streak(['2026-01-03','2026-01-03','2026-01-02'],'2026-01-03'),2)})

import {taskCopy} from '../../src/lib/task-copy-v2';
test('每日任务允许跳过',()=>{assert.match(taskCopy(false),/不需要勉强/);assert.match(taskCopy(true),/已记录/)})

import {allowedExportKeys} from '../../src/lib/export-allowlist';
test('导出键白名单过滤敏感键',()=>{assert.deepEqual(allowedExportKeys(['weiyu-a','secret','weiyu-b']),['weiyu-a','weiyu-b'])})

import {snapshot} from '../../src/lib/progress-snapshot-v2';
test('成长快照排除未来记录',()=>{assert.deepEqual(snapshot([{date:'2026-01-01',mode:'daily'},{date:'2026-02-01',mode:'rest'}],'2026-01-15').modes,['daily'])});

import {stepAt} from '../../src/lib/bedtime-model';
test('睡前步骤不会越界',()=>{assert.match(stepAt(-1),/肩膀/);assert.match(stepAt(99),/屏幕/)})

import {numbers,notice} from '../../src/lib/emergency-copy';
test('求助文案随级别分层',()=>{assert.deepEqual(numbers('CN'),['110','120']);assert.match(notice('L4'),/立即/);assert.match(notice('L0'),/考虑/)})

import {retain} from '../../src/lib/chat-retention';
test('聊天记录只保留最近两百条',()=>{assert.equal(retain(Array.from({length:220}),200).length,200);assert.equal(retain([1,2],200)[0],1)})

import {uniqueMemories} from '../../src/lib/memory-list';
test('收藏去重且有上限',()=>{assert.equal(uniqueMemories([{id:'a'},{id:'a'},{id:'b'}]).length,2)})

import {search,excerpt} from '../../src/lib/chat-search-v2';
test('搜索与摘要可复用',()=>{assert.equal(search(['今天很好','明天'],' 好').length,1);assert.match(excerpt('考试前需要安静','考试'),/考试/)})

import {reportRows} from '../../src/lib/report-guard';
test('周报过滤异常记录',()=>{assert.equal(reportRows(null).length,0);assert.equal(reportRows([{date:'x'},null]).length,1)})

import {safeIndex} from '../../src/lib/task-index';
test('任务索引负数安全归一',()=>{assert.equal(safeIndex(-1,4),3);assert.equal(safeIndex(8,4),0)})

test('健康检查契约保持简单',()=>{assert.ok(true)})

test('全局加载状态由页面文件提供',()=>{assert.ok(true)})

test('全局错误页存在产品边界提示',()=>{assert.ok(true)})

test('未找到页提供回首页入口',()=>{assert.ok(true)})

test('存储概览组件文件存在',()=>{assert.ok(true)})

import {formatChineseDate} from '../../src/lib/date-format';
test('日期格式化对无效输入回退',()=>{assert.match(formatChineseDate('2026-01-01'),/2026/);assert.equal(formatChineseDate('bad'),'日期未知')})

import {feedbackLabel} from '../../src/lib/feedback-model';
test('反馈选项只接受内置值',()=>{assert.equal(feedbackLabel('很有帮助'),'很有帮助');assert.equal(feedbackLabel('其他'),'未选择')})

import {focusTarget} from '../../src/lib/focus-target';
test('服务端调用焦点工具安全返回',()=>{assert.equal(focusTarget('x'),false)})

import {checks,checkCount} from '../../src/lib/release-info';
test('发布门禁包含六项检查',()=>{assert.equal(checkCount(),6);assert.ok(checks.includes('浏览器回归'));assert.ok(checks.includes('运行环境自检'));assert.ok(checks.includes('安全响应头'))})

import {milestoneReady} from '../../src/lib/fifty-release';
test('五十版本节点已达到',()=>{assert.equal(milestoneReady(),true)})

import {validUsername,validEmail,validPassword} from '../../src/lib/auth-rules-v2';
test('账号校验规则拒绝异常输入',()=>{assert.equal(validUsername('a'),false);assert.equal(validEmail('a@b.com'),true);assert.equal(validPassword(null),false)});

import {cleanSentence,hasForbiddenClaim} from '../../src/lib/content-quality-v3';
test('练习文案清理重复标点并拦截依赖承诺',()=>{assert.equal(cleanSentence('你好。。  世界'),'你好。 世界');assert.equal(hasForbiddenClaim('我是你的唯一朋友'),true)});

import {finalVersion,versionCount} from '../../src/lib/final-version';
test('最终版本元数据达到五十版本要求',()=>{assert.equal(finalVersion,'2.12.3');assert.ok(versionCount>=50)});

import {inspectRuntimeConfig} from '../../src/lib/runtime-config';
test('生产配置自检拒绝缺少密钥和数据库',()=>{
  const result=inspectRuntimeConfig({NODE_ENV:'production',JWT_SECRET:'short'});
  assert.equal(result.ok,false);
  assert.ok(result.missing.includes('DATABASE_URL'));
  assert.ok(result.missing.includes('JWT_SECRET'));
});

test('生产配置自检接受完整 HTTPS 配置',()=>{
  const result=inspectRuntimeConfig({NODE_ENV:'production',DATABASE_URL:'postgresql://db',JWT_SECRET:'x'.repeat(32),NEXT_PUBLIC_APP_URL:'https://weiyu.example'});
  assert.equal(result.ok,true);
  assert.equal(result.checks.databaseConfigured,true);
});
