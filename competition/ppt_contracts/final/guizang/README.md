# 未语 WeiYu — 路演 PPT（归藏版）

> 生成时间：2025-07-14
> 渲染引擎：Guizang Renderer（中文稳定版）
> 设计系统：暗色毛玻璃 + 品牌紫 #7C6CFF + 深夜美学

## 文件说明

- `index.html` — 单文件自包含 HTML PPT（12页），浏览器直接打开即可
- `images/` — 图片素材目录（当前使用 CSS/SVG 内联，无需外部图片）
- `videos/` — 视频素材目录（当前未使用）

## 使用方式

1. 直接用浏览器打开 `index.html`
2. 键盘 ← → 翻页，Home/End 跳首尾
3. 底部圆点指示器可点击跳转
4. 触摸屏支持左右滑动

## 设计系统

| 变量 | 值 |
|------|-----|
| 背景色 | `#0B0F1A` 深蓝黑 |
| 主色 | `#7C6CFF` 品牌紫 |
| 强调色 | `#A6B1FF` 淡紫蓝 |
| 点缀色 | `#FFD700` 暖金 |
| 卡片 | `rgba(255,255,255,0.04)` + `backdrop-filter: blur(20px)` |
| 标题字体 | Noto Serif SC（Google Fonts CDN） |
| 正文字体 | Inter（Google Fonts CDN） |
| 等宽字体 | JetBrains Mono（Google Fonts CDN） |

## 页面主题节奏

| 页码 | 类型 | 主题节奏 | 情绪段 |
|------|------|---------|--------|
| 01 | cover | hero-dark | 🔥 高开 |
| 02 | team-intro | light | 🔥 高开 |
| 03 | pain-point | dark | 💧 下沉 |
| 04 | product-showcase | dark | ✨ 转机 |
| 05 | market-analysis | dark | 📊 爬升 |
| 06 | competitive-matrix | dark | 📊 爬升 |
| 07 | feature-highlights | dark | 🚀 冲高 |
| 08 | localization | dark | 🌏 扩展 |
| 09 | business-model | dark | 💰 落地 |
| 10 | financial-projection | dark | 💰 落地 |
| 11 | fundraising | dark | 🎯 收束 |
| 12 | closing | hero-dark | 🌙 余韵 |

## 素材缺口 & Fallback

| 资产 | 状态 | Fallback |
|------|------|----------|
| 断裂声波 Logo | ✅ 内联 SVG | CSS 动画呼吸光晕 |
| Iris 头像 | ⚠️ 使用字母占位 | 紫蓝渐变圆形 + "I" |
| Demo 二维码 | ⚠️ 文字占位 | 毛玻璃卡片 + 提示文字 |
| 世界地图 | ⚠️ 简化处理 | TAM/SAM/SOM 漏斗替代 |
| 角色卡片截图 | ✅ 纯 HTML/CSS | 毛玻璃卡片 |
| 关系状态机流程图 | ✅ CSS 组件 | 阶梯节点 + 箭头 |

## 已知问题

1. Demo 二维码需替换为真实 weiyu-omega.vercel.app 二维码图片
2. Iris 头像可替换为真实照片
3. 世界地图为简化文字版，可用 SVG 地图替换
4. 粒子动画在低性能设备上可能掉帧（已限制 40 个粒子）
5. 投影仪暗场环境建议提高紫色光晕 opacity（当前 CSS 变量可调）

## 修改指南

- 搜索替换数据：直接 Ctrl+F 搜索数字（如 `$720万`、`33%`）
- 调整颜色：修改 `:root` 中的 CSS 变量
- 调整动画速度：修改 `transition` 和 `animation` 中的 duration 值
- 调整毛玻璃强度：修改 `--bg-card` 和 `--glass-blur`
