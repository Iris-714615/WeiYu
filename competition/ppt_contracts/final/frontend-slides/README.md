# 未语 WeiYu — 路演 HTML PPT

## 文件说明

- `index.html` — 完整的 12 页路演幻灯片，自包含 (inline CSS/JS)，零依赖。
- 设计系统：暗色毛玻璃 + 品牌紫 `#7C6CFF` + 深夜美学

## 预览方式

### 方式 1：直接浏览器打开
双击 `index.html`，或用浏览器打开：
```
file:///E:/AI工作空间/情感陪伴聊天AI/competition/ppt_contracts/final/frontend-slides/index.html
```

### 方式 2：本地服务器（推荐，字体加载更稳定）
```bash
cd final/frontend-slides
npx serve .
# 然后打开 http://localhost:3000
```

## 导航操作

| 操作 | 按键 |
|------|------|
| 下一页 | `→` / `↓` / `Space` / 滚轮向下 |
| 上一页 | `←` / `↑` / 滚轮向上 |
| 首页 | `Home` |
| 末页 | `End` |
| 指定页 | 数字键 `1`-`9` |
| 右侧导航点 | 点击跳转 |

## 部署方案

### 方案 A：CloudStudio 一键部署

使用 WorkBuddy 内置的 CloudStudio 部署：
```
部署目录：final/frontend-slides/
入口文件：index.html
```

### 方案 B：Vercel 部署（推荐）

```bash
# 1. 安装并登录 Vercel CLI
npx vercel login

# 2. 在项目目录执行部署脚本
bash "C:/Users/Administrator/.workbuddy/plugins/marketplaces/experts/plugins/humanize-ppt-team/skills/frontend-slides/scripts/deploy.sh" "E:/AI工作空间/情感陪伴聊天AI/competition/ppt_contracts/final/frontend-slides/"
```

部署后获得永久 URL，支持任何设备访问。

### 方案 C：GitHub Pages

1. 将 `final/frontend-slides/` 推送到 GitHub 仓库
2. 在仓库 Settings → Pages 启用，选择分支
3. 访问 `https://<username>.github.io/<repo>/`

## PDF 导出方案

### 方案 A：Playwright 脚本导出（推荐，高质量）

```bash
bash "C:/Users/Administrator/.workbuddy/plugins/marketplaces/experts/plugins/humanize-ppt-team/skills/frontend-slides/scripts/export-pdf.sh" "E:/AI工作空间/情感陪伴聊天AI/competition/ppt_contracts/final/frontend-slides/index.html"

# 紧凑模式（文件更小）
bash .../export-pdf.sh .../index.html --compact
```

原理：Playwright 启动无头浏览器，1920×1080 逐页截图，合并为 PDF。

### 方案 B：浏览器打印导出（备选）

1. 用 Chrome/Edge 打开 `index.html`
2. `Ctrl+P` 打开打印对话框
3. 设置：
   - 布局：横向 (Landscape)
   - 边距：无 (None)
   - 背景图形：开启
   - 纸张大小：A4 或自定义 1920×1080
4. 目标：另存为 PDF

### 方案 C：在线截图工具

如果本地导出有问题，可以使用：
- ScreenshotOne API
- Puppeteer Screenshot 在线服务

## 12 页结构

| 页码 | 类型 | 标题 |
|------|------|------|
| 01 | 封面 | 未语 / WeiYu |
| 02 | 简介 | 未语 OPC — 一人公司 |
| 03 | 痛点 | 全球33%成年人孤独 |
| 04 | 产品⭐ | 三角色 + 关系状态机 S0→S3 |
| 05 | 市场 | 日韩首发策略 |
| 06 | 竞品 | vs Replika/Character.AI |
| 07 | 亮点⭐ | 六大技术产品亮点 |
| 08 | 出海⭐ | 日韩文化重映射 + 合规 |
| 09 | 商业 | Freemium 三层订阅 |
| 10 | 财务 | 三年营收预测 |
| 11 | 融资 | 种子轮 $50万 |
| 12 | 结尾 | Slogan + 联系方式 |

## 设计系统

```css
--bg-deep: #0B0F1A;
--brand-purple: #7C6CFF;
--brand-purple-light: #A6B1FF;
--accent-gold: #FFD700;
--text-primary: rgba(255,255,255,0.92);
--text-secondary: rgba(255,255,255,0.60);
```

## 已知问题与修复建议

### 1. PDF导出时动画丢失
PDF 是静态快照，动画效果不会被保留。导出前确保所有 `.reveal` 元素可见。

### 2. 投影仪暗场对比度
在暗场环境下，毛玻璃边框（1px rgba 0.08）可能不明显。
修复：在 `:root` 中提高 `--border-glass` 至 `rgba(255,255,255,0.12)`。

### 3. 字体加载依赖网络
首次打开需要从 Google Fonts CDN 加载字体。离线环境需预下载字体文件到本地。

### 4. 小屏设备图表溢出
在 `max-height: 500px` 断点下，部分图表（如瀑布流）可能被截断。已通过 `@media` 适配主流程。

### 5. Logo 为纯 CSS/SVG 内联
断裂声波 Logo 使用内联 SVG 实现，无需外部资源。如需替换为设计稿，替换 `.weiyu-logo svg` 部分。

## 技术栈

- 纯 HTML/CSS/JS，零依赖
- CSS Scroll Snap 实现分页
- CSS 变量驱动的设计系统
- Intersection Observer 替代方案：手动 class 切换
- 响应式 clamp() 排版
- prefers-reduced-motion 支持
