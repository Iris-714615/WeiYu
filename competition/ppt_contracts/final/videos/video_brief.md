# Video Brief — 未语 WeiYu 路演 PPT 视频动效方案

> 生成：Video Motion Agent (video-motion-agent)
> 日期：2025-07-14
> 基于：`video_slots.json` + `deck_brief.md` + `frontend-slides/index.html`
> 环境：Remotion 未安装 — 输出规划文档 + HyperFrames 适配器备选方案

---

## 1. 动效设计哲学

| 原则 | 说明 |
|------|------|
| **非瞬时 (Non-instant)** | 所有动效都有可感知的持续时长，拒绝瞬间出现 |
| **Spring 缓动** | 默认 `spring(0.7, 0.9)` 或 `cubic-bezier(0.4, 0, 0.2, 1)`，模拟真实物理 |
| **呼吸循环 (Breathe)** | Logo 光晕、S3 节点、CTA 边框持续 pulse 动画 |
| **Stagger 逐条** | 子元素间 80-150ms 延迟，形成韵律感 |
| **暗场美学** | `#0B0F1A` 底 + 品牌紫光晕 + 毛玻璃卡片，投影仪可读 |

品牌色参考：
```
--bg-deep:          #0B0F1A (深蓝黑底)
--brand-purple:     #7C6CFF (品牌紫)
--brand-purple-light: #A6B1FF (淡紫蓝)
--accent-gold:      #FFD700 (暖金)
```

---

## 2. 全局动效规格

### 2.1 页面过渡

| 过渡类型 | 适用页面 | 时长 | 缓动 |
|----------|---------|------|------|
| `crossfade` (default) | 大部分页面间 | 500ms | ease-in-out |
| `darken-then-reveal` | P3→P4 | 800ms | ease-out |
| `node-to-map` | P4→P5 (S3→日本光点) | 800ms | ease-out |
| `expand-to-grid` | P6→P7 (表格→卡片网格) | 600ms | spring |
| `chart-to-donut` | P10→P11 (柱状图→环形图) | 600ms | ease-out |
| `fade-to-black-then-logo` | P11→P12 (结尾呼应) | 1200ms | ease-out |

### 2.2 数据计数动画

所有数字计数器使用统一规格：
- 时长：800ms
- 缓动：ease-out
- 适用数字：33%, 42亿, 196亿, +47%, $8.2亿, $3.1亿, 3天, 1512, 720万, 2880万, 1.48亿, 40:1, $5, $12, $200, 50万

---

## 3. 逐页动效方案 & 优先级

### P1 封面 (slide-01) — 🔥 品牌冲击

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `logo-reveal` | 断裂声波 Logo | 音波线条从中心向外逐条亮起 (stagger 100ms)，中间光晕脉动 | 2000ms | slide-enter | 🔴 P0 |
| `slogan-typewriter` | 中英双语 Slogan | 中文逐字浮现 80ms/字，英文延迟 600ms | 3000ms | logo-reveal-end | 🔴 P0 |
| `logo-breathe` | Logo 光晕 | 光晕 scale 1.0↔1.05 脉动，3s 循环 | ∞ loop | logo-reveal-end | 🟡 P1 |
| `bg-particle-drift` | 背景微粒子 | 随机光点缓慢漂移上升 | ∞ continuous | slide-enter | 🟢 P2 |

**过渡出**: Logo 光晕缩小并位移至左上角水印位 (600ms)

### P2 团队简介 (slide-02) — 🔥 高开延续

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `card-expand` | Iris 简介卡片 | 毛玻璃卡片从左上水印位展开至完整尺寸 | 500ms | slide-enter | 🔴 P0 |
| `stats-counter` | 四个统计数字 (1/3/0/1512) | 数字 Counter 跳动，stagger 100ms | 1200ms | card-expand-end | 🔴 P0 |
| `agent-icons-appear` | Vibe Coding 四角色图标 | 四个图标依次浮现+上移，stagger 100ms | 800ms | stats-counter-end | 🟡 P1 |

**过渡出**: 数字收拢变形为 "33%"，其余淡出 (500ms)

### P3 痛点数据 (slide-03) — 💧 下沉

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `big-number-33` | 33% 大字报 | 从上一页变形，放大至 hero size + 弹跳 | 800ms | slide-enter | 🔴 P0 |
| `number-arrow` | 42亿→196亿 | 数字从左侧滑入，箭头脉冲 | 600ms | big-number-33-end+200ms | 🔴 P0 |
| `number-glow` | +47% | 数字从底部弹入，暖金光晕 | 600ms | number-arrow-end+200ms | 🔴 P0 |
| `map-dots-fade` | 世界地图光点 | 全球城市光点依次亮起 | 1500ms | slide-enter+500ms | 🟢 P2 |

**过渡出**: 画面暗下 → 留一个问题文字 (600ms)

### P4 产品方案 (slide-04) — ✨ 转机 ⭐ 核心页

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `character-cards-enter` | 三角色卡片 | 三张卡片从底部滑入+上浮，stagger 150ms | 1200ms | slide-enter | 🔴 P0 |
| `state-machine-reveal` | S0→S3 状态机 | **阶梯点亮**：S0→箭头延长→S1→箭头→S2→箭头→S3，每节点脉冲光晕 | 3500ms | character-cards-end+500ms | 🔴 P0 ⭐ |
| `state-pulse` | S3 节点 | S3 持续呼吸光晕 | ∞ loop | state-machine-reveal-end | 🟡 P1 |
| `irreversible-badge` | "不可回退"徽章 | 在 S3 旁弹入 | 400ms | state-machine-reveal-end+300ms | 🔴 P0 |

**交互**: 角色卡片 hover → 上浮 8px + 边框光晕增强

**过渡出**: S3 节点缩小为光点飞向日本位置 (800ms)

### P5 市场数据 (slide-05) — 📊 爬升

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `map-japan-glow` | 日本区域 | 品牌紫光晕高亮脉冲 | 800ms | slide-enter | 🔴 P0 |
| `map-korea-glow` | 韩国区域 | 淡紫蓝光晕高亮 | 600ms | map-japan-glow-end+300ms | 🔴 P0 |
| `data-cards-enter` | 数据卡片 | 两张卡片从左右滑入并排 | 600ms | map-korea-glow-end | 🔴 P0 |
| `expansion-dots` | 扩张路径时间线 | 四个市场节点从左到右依次点亮 | 1200ms | data-cards-enter-end+300ms | 🟡 P1 |

**过渡出**: 地图暗下 → 竞品对比表格浮现 (500ms)

### P6 竞品矩阵 (slide-06) — 📊 爬升

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `table-rows-enter` | 六行表格 | 逐行滑入 stagger 80ms，未语列预高亮 | 1000ms | slide-enter | 🔴 P0 |
| `star-blink` | ⭐ 星标闪烁 | 未语列每行星标依次闪烁一次 | 800ms | table-rows-enter-end+200ms | 🟡 P1 |
| `insight-banner` | 底部洞察横幅 | 从底部滑入 + 轻微光晕 | 500ms | star-blink-end | 🔴 P0 |

**过渡出**: 表格缩小 → 六张亮点卡片扇形展开 (600ms)

### P7 产品亮点 (slide-07) — 🚀 冲高 ⭐ 核心页

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `feature-cards-grid` | 六张亮点卡片 | 3×2 网格 stagger 出场，每张卡片翻转 revealing | 1500ms | slide-enter | 🔴 P0 |
| `vibe-coding-numbers` | 效率对比 | 表格行从底部滑入，"3天"和"0传统代码" Counter 跳动 | 1000ms | feature-cards-grid-end | 🔴 P0 |
| `card-hover-glow` | 卡片交互 | hover 上浮 4px + 边框光晕变品牌紫 | 300ms | user-hover | 🟢 P2 |

**过渡出**: 卡片暗下 → 文化映射表浮现 (500ms)

### P8 文化映射 (slide-08) — 🌏 扩展 ⭐ 核心页

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `culture-table-enter` | 文化映射表 | 三行从左到右滑入 stagger 150ms | 1200ms | slide-enter | 🔴 P0 |
| `prompt-code-reveal` | Prompt 代码块 | 逐行打字机效果 | 1500ms | culture-table-enter-end+300ms | 🟡 P1 |
| `compliance-hex-enter` | 合规六边形网格 | 六个六边形从中心向外依次旋转浮现 | 1200ms | prompt-code-reveal-end | 🔴 P0 |
| `compliance-check` | ✅ 图标 | 每个六边形出现后 ✅ 弹入 | 600ms | per-hexagon-enter | 🟡 P1 |

**过渡出**: 六边形缩小 → 三层金字塔升起 (600ms)

### P9 商业模式 (slide-09) — 💰 落地

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `pyramid-build` | 三层订阅金字塔 | 从 Free 层开始逐层堆叠 stagger 300ms | 2000ms | slide-enter | 🔴 P0 |
| `addon-tags` | 增值服务标签 | 四个标签依次从右侧滑入 | 800ms | pyramid-build-end | 🟡 P1 |
| `ltv-highlight` | LTV:CAC 40:1 | 数字 Counter 0→40:1，暖金光晕脉冲 | 1200ms | addon-tags-end+300ms | 🔴 P0 |
| `metrics-row` | CAC/ARPU/LTV | 三列从左到右浮现 | 600ms | ltv-highlight-end | 🔴 P0 |

**过渡出**: 金字塔暗下 → 柱状图升起 (600ms)

### P10 财务预测 (slide-10) — 💰 落地

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `bar-year1` | Year 1 柱 | 从0生长至 $720万，数字跟随 | 800ms | slide-enter | 🔴 P0 |
| `bar-year2` | Year 2 柱 | 从0生长至 $2880万 | 800ms | bar-year1-end+200ms | 🔴 P0 |
| `bar-year3` | Year 3 柱 | 暖金柱从0→$1.48亿，光晕脉冲 | 1000ms | bar-year2-end+200ms | 🔴 P0 |
| `dashboard-metrics` | 关键指标 | 四个指标卡片 2×2 stagger 翻转 | 1000ms | bar-year3-end | 🔴 P0 |
| `growth-drivers` | 增长引擎图标 | 四个图标从左到右滑入 | 800ms | dashboard-metrics-end | 🟡 P1 |

**过渡出**: 柱状图缩小 → 环形图展开 (600ms)

### P11 融资计划 (slide-11) — 🎯 收束

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `donut-draw` | 环形图 | 从0度绘制，四段依次填充 stagger 200ms | 1500ms | slide-enter | 🔴 P0 |
| `milestone-dots` | 里程碑时间线 | 三个节点从左到右点亮+连线延长 | 1200ms | donut-draw-end+200ms | 🔴 P0 |
| `cta-pulse` | CTA 横幅 | 从底部滑入+暖金边框呼吸 | 800ms | milestone-dots-end+200ms | 🔴 P0 |
| `cta-breathe-loop` | CTA 边框光晕 | 持续呼吸循环 | ∞ loop | cta-pulse-end | 🟡 P1 |

**过渡出**: 画面暗下 → Logo 浮现 (800ms)

### P12 结尾 (slide-12) — 🌙 余韵

| ID | 目标 | 描述 | 时长 | 触发 | 优先级 |
|----|------|------|------|------|--------|
| `logo-final-reveal` | Logo | 从暗场浮现，音波线条逐条亮起 (比P1更慢) | 2500ms | slide-enter | 🔴 P0 |
| `slogan-final` | Slogan | 中文先浮现，英文延迟 800ms | 2000ms | logo-final-reveal-end | 🔴 P0 |
| `contact-fade` | 联系方式 | 从底部缓慢淡入 | 1000ms | slogan-final-end+500ms | 🟢 P2 |
| `logo-final-breathe` | Logo 光晕 | 持续呼吸至讲者说"谢谢" | ∞ loop | logo-final-reveal-end | 🟡 P1 |

**过渡出**: 静帧 3 秒 → 暗下进入 Q&A (3000ms)

---

## 4. 动效优先级汇总

### 🔴 P0 — 必须实现 (16项)

| # | 页面 | ID | 描述 |
|---|------|-----|------|
| 1 | P1 | `logo-reveal` | Logo 音波逐条亮起 |
| 2 | P1 | `slogan-typewriter` | Slogan 逐字浮现 |
| 3 | P2 | `card-expand` | 简介卡片展开 |
| 4 | P2 | `stats-counter` | 统计数字跳动 |
| 5 | P3 | `big-number-33` | 33% hero 大字报 |
| 6 | P3 | `number-arrow` | 42亿→196亿 |
| 7 | P3 | `number-glow` | +47% 暖金光晕 |
| 8 | P4 | `character-cards-enter` | 三角色卡片入场 |
| 9 | P4 | `state-machine-reveal` | S0→S3 阶梯点亮 ⭐ |
| 10 | P4 | `irreversible-badge` | 不可回退徽章 |
| 11 | P5 | `map-japan-glow` / `map-korea-glow` | 日韩地图高亮 |
| 12 | P5 | `data-cards-enter` | 数据卡片 |
| 13 | P6 | `table-rows-enter` | 竞品表格逐行 |
| 14 | P6 | `insight-banner` | 洞察横幅 |
| 15 | P7 | `feature-cards-grid` | 3×2 卡片网格 |
| 16 | P7 | `vibe-coding-numbers` | 效率数字 Counter |
| 17 | P8 | `culture-table-enter` | 文化映射表 |
| 18 | P8 | `compliance-hex-enter` | 合规六边形 |
| 19 | P9 | `pyramid-build` | 金字塔逐层 |
| 20 | P9 | `ltv-highlight` | 40:1 数字 |
| 21 | P9 | `metrics-row` | CAC/ARPU/LTV |
| 22 | P10 | `bar-year1/2/3` | 柱状图生长 |
| 23 | P10 | `dashboard-metrics` | 指标仪表盘 |
| 24 | P11 | `donut-draw` | 环形图绘制 |
| 25 | P11 | `milestone-dots` | 里程碑时间线 |
| 26 | P11 | `cta-pulse` | CTA 横幅 |
| 27 | P12 | `logo-final-reveal` | Logo 最终浮现 |
| 28 | P12 | `slogan-final` | Slogan 淡入 |

### 🟡 P1 — 建议实现 (9项)

Logo 呼吸循环 (P1/P12)、角色图标出场 (P2)、状态机 S3 pulse (P4)、扩张时间线 (P5)、星标闪烁 (P6)、Prompt 代码块 (P8)、✅ 图标 (P8)、增值标签 (P9)、增长引擎 (P10)、CTA 呼吸 (P11)

### 🟢 P2 — 可选实现 (3项)

背景粒子 (P1)、地图光点 (P3)、卡片 hover 交互 (P4/P7)

---

## 5. 时长估算

### 演讲总时长 (关键路径)

```
P1 封面动画:         2000ms (logo) + 3000ms (slogan parallel) ≈ 3.5s
P2 团队:            500ms + 1200ms + 800ms ≈ 2.5s  
P3 痛点:            800ms + 600ms + 600ms ≈ 2.0s
P4 产品 (核心):     1200ms + 3500ms + 400ms ≈ 5.1s ← 最长的动画页面
P5 市场:            800ms + 600ms + 600ms ≈ 2.0s
P6 竞品:            1000ms + 800ms + 500ms ≈ 2.3s
P7 亮点 (核心):     1500ms + 1000ms ≈ 2.5s
P8 文化:            1200ms + 1500ms + 1200ms ≈ 3.9s
P9 商业:            2000ms + 800ms + 1200ms + 600ms ≈ 4.6s
P10 财务:           800ms + 800ms + 1000ms + 1000ms ≈ 3.6s
P11 融资:           1500ms + 1200ms + 800ms ≈ 3.5s
P12 结尾:           2500ms + 2000ms ≈ 4.5s

页间过渡: 11次 × 600ms avg ≈ 6.6s
─────────────────────────────────────────
动效总时长 (纯动画):             ≈ 46.6s
演讲内容 + 动画并行:             ≈ 8 min (480s)
───
总路由时间:                       ≈ 8 min 46s
```

**关键发现**: P4 关系状态机是整个 PPT 中最长的动画序列（5.1s），需要在演讲每页停留时间中自然消化。

---

## 6. Fallback 策略

### 6.1 HTML PPT 内嵌动画 (当前已实现)

现有 `index.html` 已包含 CSS 动画：
- `.reveal` + `.slide.active` → opacity + translateY 过渡
- `.reveal-stagger > *` → 逐条延迟过渡
- `.logo-glow` → `logo-breathe` 呼吸 keyframe
- `.cta-banner` → `cta-pulse` 呼吸 keyframe
- `.glass-card:hover` → 卡片悬浮交互

**差距**: 缺少 Counter 动画、缺少状态机阶梯动画、缺少柱状图生长动画、缺少打字机效果、缺少粒子效果。

### 6.2 静态 Poster 方案

当无法播放视频/动画时，每页提供静态 poster：
- 截取动画完成态的静态帧
- 所有内容可见，无动画依赖
- 关键数字/状态以最终值静态展示

### 6.3 渐进增强策略

| 环境 | 策略 |
|------|------|
| **Modern browser (展示机)** | 完整 CSS + JS 动画 |
| **投影仪 (暗场)** | 增强紫色光晕 30%，边框 1.5px |
| **PDF 导出** | 静态帧，无动画 |
| **低性能设备** | 禁用粒子，减少 stagger，仅 opacity 过渡 |

---

## 7. 技术实现路径

### 路径 A: 增强现有 HTML PPT (推荐)
- 在 `index.html` 中添加 JS 计数器动画、状态机阶梯动画、柱状图 growth 动画
- 使用 `requestAnimationFrame` + CSS custom properties
- 优点：无需额外工具链，可即开即用
- 缺点：无法导出 MP4

### 路径 B: Remotion 渲染 (MP4 输出)
- 创建 Remotion project，定义 12 个 composition
- 使用 `@remotion/player` 预览，`npx remotion render` 导出 MP4
- 优点：高质量 MP4，可嵌入 PPT/Keynote
- 缺点：需要 Node.js 22+ 和 Remotion 依赖

### 路径 C: Puppeteer 录屏
- Headless Chrome 逐页截图 + FFmpeg 合成视频
- 优点：复用现有 HTML，无需重写动画
- 缺点：需要 FFmpeg，时序控制复杂

### 路径 D: HyperFrames 适配器
- 将 `video_slots.json` 转换为 HyperFrames brief
- 参见 `hyperframes_adapter_brief.md`

---

## 8. 当前 HTML PPT 动画覆盖分析

现有 CSS 实现的动画 vs video_slots.json 需求：

| 需求动画 | 现有 CSS | 缺失 | 补充方案 |
|---------|---------|------|---------|
| Logo 音波逐条亮起 | ❌ (无 stagger) | 需要 5 条 rect 依次 opacity 过渡 | JS `IntersectionObserver` + inline style delay |
| Slogan 逐字浮现 | ❌ | 需要打字机效果 | JS `setInterval` 逐字插入 `<span>` |
| 统计数字 Counter | ❌ | 需要数字跳动 | JS `requestAnimationFrame` ease-out counter |
| 状态机 S0→S3 阶梯 | ❌ | 需要分步点亮 | JS sequential class add with timeout |
| 柱状图生长 | ❌ (静态 height) | 需要 height 过渡 | CSS `transition: height 1s` on `.slide.active` |
| 环形图绘制 | ❌ (静态 conic) | 需要绘制动画 | SVG stroke-dasharray 动画 |
| 背景粒子 | ❌ | 需要 canvas/粒子 | Canvas 粒子系统 (P2 可省略) |
| Logo 呼吸 | ✅ | - | - |
| 卡片 stagger | ✅ (5 级) | 需要扩展到 6 级 | 添加 CSS nth-child 规则 |
| 页面过渡 | ✅ (scroll-snap) | - | - |
| 卡片 hover | ✅ | - | - |
| CTA 呼吸 | ✅ | - | - |

**覆盖度**: 约 40% — 基础入场动画已覆盖，核心叙事动效 (状态机、图表、Counter、打字机) 缺失。

---

## 9. 开发优先级与里程碑

```
Milestone 1 (MVP — 演示可用)
├── P1: Logo reveal + Slogan typewriter (Counter 动画引擎)
├── P4: state-machine-reveal (阶梯点亮核心动画)
├── P7: feature-cards-grid stagger
├── P9/P10: 柱状图/金字塔生长
└── 页间过渡

Milestone 2 (增强)
├── P2/P3: 所有 Counter 数字动画
├── P6: 表格逐行 + 星标闪烁
├── P8: 文化映射 + 合规六边形
├── P11: 环形图绘制 + 里程碑
└── Logo 呼吸循环 (P1/P12)

Milestone 3 (完整体验)
├── 背景粒子系统
├── 地图光点动画
├── Hover 交互增强
└── 投影仪暗场适配
```

---

## 10. 文件清单

| 文件 | 说明 |
|------|------|
| `video_brief.md` | 本文件 — 视频动效总方案 |
| `remotion_plan.md` | Remotion 渲染计划 |
| `hyperframes_adapter_brief.md` | HyperFrames 适配器备选方案 |
| `README.md` | video 目录总览 |
| `posters/` | 各页静态 fallback 截图 |
| `clips/` | 渲染输出 MP4 (如有) |
