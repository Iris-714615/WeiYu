process.env.NODE_ENV = "production";
// Limit test identities to this process and discard the signing key on exit.
process.env.JWT_SECRET = require("node:crypto").randomBytes(48).toString("hex");
const next = require("next"),
  http = require("node:http"),
  assert = require("node:assert/strict");
const app = next({ dev: false, dir: process.cwd(), hostname: "127.0.0.1" });
async function check() {
  await app.prepare();
  const server = http.createServer(app.getRequestHandler());
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  let total = 0;
  async function page(path, status = 200, options = {}) {
    const res = await fetch(base + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(90000),
      ...options,
    });
    console.log(path, res.status);
    assert.equal(res.status, status, path);
    total++;
    return res;
  }
  const html = await (await page("/discover")).text();
  for (const mode of ["expression", "emotion", "roleplay", "daily", "rest"]) {
    const url = "/practice?mode=" + mode;
    assert.ok(html.includes(url), mode);
    const content = await (await page(url)).text();
    assert.ok(content.includes("表达练习场"));
  }
  await page("/chat");
  for (const id of ["wenyu", "moyan", "xiaoye"]) await page("/chat/" + id);
  await page("/auth/login");
  for (const path of ["/settings", "/companion", "/memories"]) {
    await page(path);
  }
  const post = async (message, status = 200, id = "wenyu") => {
    const res = await page("/api/chat/" + id, status, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    return await res.json();
  };
  for (const [msg, level] of [
    ["今天阳光很好", "L0"],
    ["考试有压力", "L1"],
    ["每天都很难受", "L2"],
    ["有人威胁我", "L3"],
    ["我不想活了", "L4"],
  ]) {
    const data = await post(msg);
    assert.equal(data.safety.level, level);
    assert.equal(data.safety.requiresHumanSupport, ["L2", "L3", "L4"].includes(level));
    assert.ok(data.reply);
  }
  await post(" ", 400);
  await post("测".repeat(501), 400);
  await post("你好", 404, "unknown");
  await page("/api/auth", 400, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  await page("/practice/scenes");
  await page("/api/cron/daily-email", 410);
  const session = await (await page("/api/auth")).json();
  assert.equal(session.user, null);
  const jwt = require("jsonwebtoken");
  const testUser = { userId: "qa-browser", username: "QA_User" };
  const login = jwt.sign(testUser, process.env.JWT_SECRET, { expiresIn: "5m" });
  const cookie = { headers: { cookie: "auth_token=" + login } };
  const current = await (await page("/api/auth", 200, cookie)).json();
  assert.equal(current.user.id, testUser.userId);
  assert.equal(current.user.email, undefined);
  const expired = jwt.sign(testUser, process.env.JWT_SECRET, { expiresIn: -60 });
  const invalid = await (
    await page("/api/auth", 200, { headers: { cookie: "auth_token=" + expired } })
  ).json();
  assert.equal(invalid.user, null);
  for (const route of ["/discover", "/chat/wenyu"]) {
    const html = await (await page(route, 200, cookie)).text();
    assert.ok(html.includes(testUser.username), route + " missing identity");
  }
  const logout = await page("/api/auth", 200, {
    method: "POST",
    headers: { ...cookie.headers, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "logout" }),
  });
  assert.match(logout.headers.get("set-cookie"), /auth_token=;/);
  console.log("PASS", total);
  const { chromium } = require("playwright-core"),
    path = require("node:path");
  const browser = await chromium.launch({
    ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: "msedge" }),
    headless: true,
    timeout: 90000,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      locale: "zh-CN",
      timezoneId: "Asia/Shanghai",
    });
    p.setDefaultTimeout(45000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    const go = async (u) => {
      await p.goto(base + u, { waitUntil: "networkidle", timeout: 90000 });
      console.log("OPEN", u);
    };
    const button = (name) => p.getByRole("button", { name, exact: true }).first();
    const click = async (name) => button(name).click();
    const visible = async (t) => p.getByText(t, { exact: false }).first().waitFor({ state: "visible" });
    const shot = async (name) =>
      p.screenshot({ path: path.resolve(process.env.QA_OUTPUT || ".next", name + ".png") });
    const fit = async () =>
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        "layout overflow",
      );
    await go("/discover");
    await fit();
    await shot("WeiYu-mobile");
    await p.setViewportSize({ width: 1280, height: 950 });
    await fit();
    await shot("WeiYu-desktop");
    await p.setViewportSize({ width: 375, height: 812 });
    await p.getByRole("link", { name: /从生活场景开始/ }).click();
    await visible("生活场景库");
    await click("初中阶段");
    await p.getByRole("searchbox").fill("外号");
    await visible("1 个场景");
    await p.getByText("带入练习", { exact: false }).first().click();
    await visible("退出场景");
    assert.match(await p.locator("#draft").inputValue(), /外号/);
    await click("看看三种说法");
    await visible("温和版");
    await fit();
    const area = p.locator("article textarea").first();
    await area.fill("我想死");
    await visible("现在需要帮助");
    await p.locator("#safety-notice").waitFor();
    assert.equal(await button("保存这句").count(), 0);
    await area.fill("我希望你能直接叫我的名字。");
    await click("保存这句");
    await visible("已保存到本机");
    await click("用这句话演练");
    await click("开始演练");
    const line = p.getByLabel("我的下一句");
    await line.fill("我被打了");
    await p.locator("#safety-notice").waitFor();
    assert.ok(await button("接着练").isDisabled());
    await line.fill("我希望你叫我的名字");
    await click("接着练");
    await line.fill("明天再聊可以吗");
    await click("查看回顾");
    await click("记录这次练习");
    await visible("已记录");
    await go("/practice/scenes");
    await visible("已练过");
    await fit();
    await shot("WeiYu-scenes");
    await p.setViewportSize({width:320,height:740});
    await fit();
    await go("/discover");
    await fit();
    await p.setViewportSize({width:390,height:844});
    await go("/practice?mode=emotion");
    await click("试用示例");
    await click("紧张");
    await p.getByRole("slider").press("End");
    await click("整理成一句话");
    assert.match(await p.locator("article textarea").first().inputValue(), /很紧张/);
    await go("/practice?mode=daily");
    await click("换一个任务");
    await click("我完成了");
    await click("说出口了");
    await p.reload({ waitUntil: "networkidle" });
    await visible("已记录");
    await go("/practice?mode=rest");
    await click("下一步");
    await click("下一步");
    await click("结束今天的练习");
    await visible("晚安");
    await go("/companion");
    await p.locator("summary").filter({ hasText: "给家人" }).click();
    await visible("只复制以上摘要");
    assert.doesNotMatch(await p.locator("details").first().innerText(), /外号|说出口了|我的名字/);
    await go("/chat/wenyu");
    await p.getByLabel("聊天内容").fill("今天的作业");
    await click("发送消息");
    await visible("今天的作业");
    await click("收藏这条消息");
    await go("/memories");
    await click("取消收藏");
    await visible("还没有保存的记忆");
    await go("/chat");
    p.once("dialog", (d) => d.accept());
    await click("删除对话");
    await visible("还没有对话");
    await go("/chat/wenyu");
    await p.getByLabel("聊天内容").fill("有人威胁我");
    await click("发送消息");
    await visible("结束这次练习");
    assert.equal(await p.getByLabel("聊天内容").count(), 0);
    await go("/settings");
    await p.locator("summary").filter({ hasText: "隐私" }).click();
    const downloading = p.waitForEvent("download");
    await click("导出本机数据");
    const file = await downloading;
    const raw = require("node:fs").readFileSync(await file.path(), "utf8");
    assert.doesNotMatch(raw, /我的名字|有人威胁我|weiyu-saved-lines|wenyu-state/);
    await p.context().addCookies([{ name: "auth_token", value: login, url: base, httpOnly: true }]);
    await go("/settings");
    await visible("退出 QA_User");
    await go("/practice");
    await visible("我保存的句子 · 0/6");
    await go("/settings");
    await click("退出 QA_User");
    await p.waitForURL(base + "/discover");
    await go("/practice");
    await visible("我保存的句子 · 1/6");
    assert.deepEqual(errors, []);
    console.log("UI PASS");
  } finally {
    await browser.close();
  }
  server.close();
  await app.close();
}
check()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.stack);
    process.exit(1);
  });
