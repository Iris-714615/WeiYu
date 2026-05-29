# final/videos/ — 未语 WeiYu 视频动效方案

> 生成：Video Motion Agent (video-motion-agent)
> 日期：2025-07-14
> 团队：humanize-ppt-weiyu

---

## 目录文件

| 文件 | 说明 | 状态 |
|------|------|------|
| `video_brief.md` | 视频动效总方案：逐页动效、优先级、时长、fallback | ✅ 完成 |
| `remotion_plan.md` | Remotion 渲染计划：组件树、Composition、Props、渲染命令 | ✅ 完成 (规范草案) |
| `hyperframes_adapter_brief.md` | HyperFrames 适配器备选方案 + 不依赖任何工具链的务实方案 | ✅ 完成 |
| `README.md` | 本文件 | ✅ 完成 |
| `posters/` | 各页静态 fallback 截图 | ⏳ 待生成 |
| `clips/` | 渲染输出 MP4 | ⏳ 待渲染 |

---

## 环境状态

| 工具 | 状态 |
|------|------|
| Node.js | ✅ v22.22.2 |
| npx | ✅ 10.9.7 |
| Remotion CLI | ❌ 未安装 |
| HyperFrames | ❌ 未安装 |
| HTML PPT (frontend-slides) | ✅ 已生成，含基础 CSS 动画 |

---

## 快速开始

### 选项 1: 增强现有 HTML PPT (最快落地)

编辑 `../frontend-slides/index.html`，添加 JS 动画引擎。参考 `hyperframes_adapter_brief.md` § 方案 C-1。

### 选项 2: 安装 Remotion 渲染 MP4

```bash
cd weiyu-pitch-video
npm install remotion @remotion/cli react react-dom
npx remotion studio          # 预览
npx remotion render ...       # 导出 MP4
```

参考 `remotion_plan.md` 完整计划。

### 选项 3: Puppeteer 录屏

```bash
npx serve ../frontend-slides -p 3000
node scripts/record-slides.js   # 逐页录制
ffmpeg -f concat ...             # 合成 MP4
```

---

## 动效优先级速览

- 🔴 **P0 (28项)**: 必须实现 — Logo reveal, State machine S0→S3, 柱状图生长, 环形图, Counter
- 🟡 **P1 (9项)**: 建议实现 — 呼吸循环, 星标闪烁, Prompt 打字机
- 🟢 **P2 (3项)**: 可选 — 背景粒子, 地图光点, hover 交互

---

## 嵌入 PPT 路径建议

### HTML PPT (frontend-slides/index.html)

所有动效已内嵌在 HTML 中，不需要外部视频文件。如需视频：

```html
<!-- 备选：嵌入 MP4 作为演讲者提示 -->
<video src="../videos/clips/weiyu-full-pitch.mp4" controls style="display:none;"></video>
```

### Keynote/PowerPoint

将渲染的 MP4 嵌入为全屏背景视频，或按页拆分为 12 个独立视频片段。

---

## 品牌资源

- 背景色：`#0B0F1A`
- 品牌紫：`#7C6CFF`
- 淡紫蓝：`#A6B1FF`
- 暖金：`#FFD700`
- 卡片：`rgba(255,255,255,0.04)` + `backdrop-filter: blur(20px)`
- 字体：Noto Serif SC (标题) / Inter (正文) / JetBrains Mono (代码)
