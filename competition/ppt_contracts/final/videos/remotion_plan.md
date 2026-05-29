# Remotion 渲染计划 — 未语 WeiYu 路演视频

> 状态：规范草案 (Remotion CLI 未安装，待环境配置后执行)
> 输出：12 个 Composition → 1 个 MP4 (1920×1080, 30fps, ~8min46s)
> 基于：`video_slots.json` v1.0

---

## 1. 项目初始化

```bash
# 在 final/videos/ 目录初始化 Remotion 项目
cd "E:\AI工作空间\情感陪伴聊天AI\competition\ppt_contracts\final\videos"

# 创建 Remotion 项目
npx create-video@latest weiyu-pitch-video

# 或手动搭建最小项目结构:
mkdir -p weiyu-pitch-video/src/compositions
mkdir -p weiyu-pitch-video/src/components
mkdir -p weiyu-pitch-video/src/hooks
mkdir -p weiyu-pitch-video/public/assets
```

### 依赖

```json
{
  "dependencies": {
    "remotion": "^4.x",
    "@remotion/cli": "^4.x",
    "@remotion/player": "^4.x",
    "react": "^18.x",
    "react-dom": "^18.x"
  }
}
```

---

## 2. Composition 结构

### Root.tsx — 入口

```tsx
import { Composition } from 'remotion';
import { WeiYuPitchVideo } from './compositions/WeiYuPitchVideo';
import { Slide01Cover } from './compositions/Slide01Cover';
import { Slide02Team } from './compositions/Slide02Team';
// ... all 12 slides

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Full pitch video — all 12 slides sequenced */}
      <Composition
        id="WeiYuFullPitch"
        component={WeiYuPitchVideo}
        durationInFrames={15780}  // 8min46s * 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />

      {/* Individual slide compositions for preview & debugging */}
      <Composition id="Slide01" component={Slide01Cover} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="Slide02" component={Slide02Team} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="Slide03" component={Slide03PainPoint} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="Slide04" component={Slide04Product} durationInFrames={270} fps={30} width={1920} height={1080} />
      <Composition id="Slide05" component={Slide05Market} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="Slide06" component={Slide06Competitive} durationInFrames={150} fps={30} width={1920} height={1080} />
      <Composition id="Slide07" component={Slide07Features} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="Slide08" component={Slide08Culture} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="Slide09" component={Slide09Business} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="Slide10" component={Slide10Financial} durationInFrames={210} fps={30} width={1920} height={1080} />
      <Composition id="Slide11" component={Slide11Fundraise} durationInFrames={180} fps={30} width={1920} height={1080} />
      <Composition id="Slide12" component={Slide12Closing} durationInFrames={180} fps={30} width={1920} height={1080} />
    </>
  );
};
```

### 时间线 (30fps)

| Composition | 帧数 | 起始帧 | 结束帧 | 时长 |
|-------------|------|--------|--------|------|
| Slide01Cover | 180 | 0 | 179 | 6.0s |
| → transition (crossfade) | 15 | 180 | 194 | 0.5s |
| Slide02Team | 150 | 195 | 344 | 5.0s |
| → transition (crossfade) | 15 | 345 | 359 | 0.5s |
| Slide03PainPoint | 150 | 360 | 509 | 5.0s |
| → transition (darken) | 24 | 510 | 533 | 0.8s |
| Slide04Product | 270 | 534 | 803 | 9.0s |
| → transition (node-to-map) | 24 | 804 | 827 | 0.8s |
| Slide05Market | 180 | 828 | 1007 | 6.0s |
| → transition (crossfade) | 15 | 1008 | 1022 | 0.5s |
| Slide06Competitive | 150 | 1023 | 1172 | 5.0s |
| → transition (expand-to-grid) | 18 | 1173 | 1190 | 0.6s |
| Slide07Features | 180 | 1191 | 1370 | 6.0s |
| → transition (crossfade) | 15 | 1371 | 1385 | 0.5s |
| Slide08Culture | 210 | 1386 | 1595 | 7.0s |
| → transition (crossfade) | 15 | 1596 | 1610 | 0.5s |
| Slide09Business | 210 | 1611 | 1820 | 7.0s |
| → transition (crossfade) | 15 | 1821 | 1835 | 0.5s |
| Slide10Financial | 210 | 1836 | 2045 | 7.0s |
| → transition (chart-to-donut) | 18 | 2046 | 2063 | 0.6s |
| Slide11Fundraise | 180 | 2064 | 2243 | 6.0s |
| → transition (fade-black-logo) | 36 | 2244 | 2279 | 1.2s |
| Slide12Closing | 180 | 2280 | 2459 | 6.0s |
| **TOTAL** | **2460** | — | — | **82s (1m22s)** |

> ⚠️ **注意**: 以上为纯动画时序。若嵌入演讲音频轨，需要扩展至 ~8min (14400 帧)。纯视频渲染 82s 是演讲动效的动画层时长。演讲者可在每页停留，动画层自动完成。

### 演讲时长版本 (完整 Pitch 视频)

| Composition | 帧数 (演讲版) | 时长 |
|-------------|-------------|------|
| P1-P2 | 1350 | 45s |
| P3 | 900 | 30s |
| P4 | 1800 | 60s |
| P5-P6 | 2700 | 90s |
| P7 | 1800 | 60s |
| P8 | 1800 | 60s |
| P9-P10 | 2700 | 90s |
| P11 | 1350 | 45s |
| P12 | 900 | 30s |
| 页间过渡 (11次) | 280 | ~9.3s |
| **TOTAL** | **15580** | **~8m40s** |

---

## 3. 组件树 & Props 定义

### 3.1 全局组件

```tsx
// WeiYuBackground.tsx — 复用品牌背景
interface WeiYuBackgroundProps {
  showGrid?: boolean;        // 是否显示网格叠加
  particlesEnabled?: boolean; // 是否显示粒子
  purpleGlowIntensity?: number; // 0-1 紫色光晕强度 (投影仪适配)
}

// WeiYuLogo.tsx — 断裂声波 Logo
interface WeiYuLogoProps {
  size?: number;             // px, default 180
  revealProgress?: number;   // 0-1 音波条逐条亮起进度
  breatheEnabled?: boolean;  // 是否呼吸循环
  breatheIntensity?: number; // 0-1 呼吸幅度
  showGlowGap?: boolean;     // 中心光晕圆环
  watermark?: boolean;       // 水印模式
}

// GlassCard.tsx — 毛玻璃卡片
interface GlassCardProps {
  children: React.ReactNode;
  hoverable?: boolean;
  accentColor?: 'purple' | 'gold' | 'none';
  width?: number | string;
}

// CounterNumber.tsx — 数字跳动计数器
interface CounterNumberProps {
  from?: number;
  to: number;
  unit?: string;             // "亿", "%", "万", "天", "行"
  prefix?: string;           // "$", "+", "¥"
  durationMs?: number;       // default 800
  easing?: 'ease-out' | 'spring';
  color?: 'purple' | 'gold' | 'white' | 'light-purple';
  fontSize?: number;         // px
  startFrame: number;        // 从第几帧开始计数
}

// Typewriter.tsx — 打字机效果
interface TypewriterProps {
  text: string;
  charDelayMs?: number;      // default 80
  startFrame: number;
  color?: string;
}
```

### 3.2 逐页 Composition Props

```tsx
// Slide01Cover — P1 封面
interface Slide01CoverProps {
  logoRevealStart: number;      // default: 0
  sloganStart: number;           // default: 60 (2s)
  breatheStart: number;          // default: 90 (3s)
  particlesEnabled: boolean;     // default: false (P2)
  transitionOutStart: number;    // 水印缩小起始帧
}

// Slide04Product — P4 产品方案 (核心页) ⭐
interface Slide04ProductProps {
  characterCardsStart: number;   // default: 0
  stateMachineStart: number;     // default: 50 (≈1.7s)
  irreversibleBadgeStart: number;// default: 130 (≈4.3s)
  s3PulseStart: number;          // default: 145 (≈4.8s)
  transitionOutStart: number;
}

// Slide07Features — P7 产品亮点 (核心页) ⭐
interface Slide07FeaturesProps {
  cardsGridStart: number;        // default: 0
  vibeCodingNumbersStart: number;// default: 50
  transitionOutStart: number;
}

// Slide10Financial — P10 财务预测
interface Slide10FinancialProps {
  barYear1Start: number;         // default: 0
  barYear2Start: number;         // default: 30
  barYear3Start: number;         // default: 60
  dashboardStart: number;        // default: 100
  growthDriversStart: number;    // default: 130
  transitionOutStart: number;
}
```

### 3.3 页面过渡组件

```tsx
// Transition.tsx
type TransitionType = 'crossfade' | 'darken-reveal' | 'node-to-map' 
  | 'expand-to-grid' | 'chart-to-donut' | 'fade-black-logo';

interface TransitionProps {
  type: TransitionType;
  fromSlide: number;
  toSlide: number;
  startFrame: number;
  durationFrames: number;  // 15 = 500ms @ 30fps
}

// WeiyuPitchVideo.tsx — 主序列
// 使用 <Sequence from={...}> 编排 12 页 + 11 个过渡
```

---

## 4. 核心动画实现规格

### 4.1 Logo 音波逐条亮起 (logo-reveal)

```tsx
// 5 条矩形音波条，从中心 (index 2) 向外展开
const bars = [0, 1, 2, 3, 4]; // 对应 5 条 rect

// stagger: 中心先亮 → 相邻 100ms 后 → 最外 200ms 后
const barDelays = [200, 100, 0, 100, 200]; // ms

// 每条 bar 动画: opacity 0→target_opacity, 带 spring
// 中心光晕圆: scale 0→1.0, 3s ease-out
// 完成后 → logo-breathe: scale 1.0↔1.05, 3s cycle sin wave
```

### 4.2 Slogan 打字机 (slogan-typewriter)

```tsx
// "未说出口的，会被轻轻回应。" — 12 字符 × 80ms = 960ms
// 延迟 600ms → "Where unspoken feelings find responses."
// 使用 <Typewriter> 组件逐字渲染
// 每个字符 opacity 0→1，带微弱 translateY(-2px→0)
```

### 4.3 关系状态机 S0→S3 阶梯点亮 ⭐ (state-machine-reveal)

这是全场最关键的叙事动画，时长 3500ms (105 frames @ 30fps)。

```
Timeline (frame-based @ 30fps):
Frame 0-10:   S0 节点出现 (opacity 0→1 + scale 0.8→1.0, spring)
Frame 10-25:  箭头 S0→S1 延长 (width 0→full, 从 S0 向右生长)
Frame 25-40:  S1 节点出现 + pulse 光晕
              转换条件文字 "≥3轮有效对话+情绪表达" 淡入
Frame 40-60:  箭头 S1→S2 延长
Frame 60-75:  S2 节点出现 + pulse 光晕
              转换条件文字 "≥2次深夜互动+主动分享情绪" 淡入
Frame 75-95:  箭头 S2→S3 延长
Frame 95-105: S3 节点出现 + 强烈 gold pulse 光晕
              转换条件文字 "连续2天互动+依赖表达" 淡入
              光晕持续呼吸
Frame 110:    "不可回退"徽章从 S3 旁弹入 (spring)
```

实现方式：
- 每个状态节点使用 SVG `<circle>` + `<g>` 组合
- 使用 `useCurrentFrame()` 判断当前帧驱动动画
- 箭头使用 `<line>` + `stroke-dasharray` 生长动画
- S3 pulse 使用 `Math.sin(frame * 0.1)` 驱动 opacity/scale

### 4.4 柱状图生长 (bar-year1/2/3)

```tsx
// 使用 CSS height transition 或 Remotion spring
const barHeight = spring({
  frame: frame - startFrame,
  fps: 30,
  config: { damping: 12, stiffness: 80 }
});

// Year 1: 0 → 180px (代表 $720万)
// Year 2: 0 → 320px (代表 $2880万)  
// Year 3: 0 → 480px (代表 $1.48亿) — 暖金色渐变
// 数字跟随: CounterNumber 与 bar height 同步

// 柱体顶部微弹性: overshoot 后回弹
// Year 3 额外: 柱顶 glow 脉冲效果
```

### 4.5 环形图绘制 (donut-draw)

```tsx
// 使用 SVG circle + stroke-dasharray + stroke-dashoffset
// 从 0deg 开始顺时针绘制四段
// 
// Segment 1: 40% 品牌紫 (日本冷启动)
// Segment 2: 30% 淡紫蓝 (技术研发)
// Segment 3: 20% 半透明淡紫 (团队扩充)
// Segment 4: 10% 半透明紫 (合规法务)
//
// 每段 stagger 200ms
// 中心 "$50万" Counter 与第 4 段同时完成
```

### 4.6 金字塔逐层堆叠 (pyramid-build)

```tsx
// 从底部 Free 层开始
// Free → Basic → Premium → Ultimate
// 每层: translateY(50px→0) + opacity(0→1) + scale(0.95→1.0)
// Stagger: 300ms
// 每层到位时数字弹入:
//   Free: $0 淡入
//   Basic: $7.99 Counter
//   Premium: $14.99 Counter
//   Ultimate: $24.99 Counter + gold border glow
```

### 4.7 3×2 卡片网格 Stagger (feature-cards-grid)

```tsx
// 6 张卡片: 从扇形散开 → 收缩为 3×2 网格
// 每张卡片: rotateY(90deg→0) 翻转 revealing
// Stagger: 100ms
// 卡片网格位置使用 CSS Grid:
//   1  2  3
//   4  5  6
```

---

## 5. 渲染命令

```bash
# 开发环境预览
cd weiyu-pitch-video
npx remotion studio

# 渲染完整 Pitch 视频 (演讲版, 8min40s)
npx remotion render WeiYuFullPitch out/weiyu-full-pitch.mp4 \
  --codec=h264 \
  --crf=18 \
  --audio-bitrate=192k

# 渲染纯动画版 (无演讲, 82s)
npx remotion render WeiYuAnimOnly out/weiyu-anim-only.mp4 \
  --codec=h264

# 渲染单页预览
npx remotion render Slide04 out/slide-04-product.mp4

# 渲染 GIF 预览 (动效调试)
npx remotion render Slide04 out/slide-04-preview.gif --codec=gif

# 渲染静帧 poster (各页完成态)
for i in $(seq -w 1 12); do
  npx remotion still "Slide${i}" "out/posters/slide-${i}-poster.png" \
    --frame=$((DURATION_FRAMES - 1))
done
```

---

## 6. 品牌动效 Token 映射

```tsx
// 将 deck_brief.md 设计系统映射为 Remotion 可用的常量
export const BRAND = {
  colors: {
    bgDeep: '#0B0F1A',
    bgCard: 'rgba(255, 255, 255, 0.04)',
    purple: '#7C6CFF',
    purpleLight: '#A6B1FF',
    purpleGlow: 'rgba(124, 108, 255, 0.15)',
    gold: '#FFD700',
    textPrimary: 'rgba(255, 255, 255, 0.92)',
    textSecondary: 'rgba(255, 255, 255, 0.60)',
    textTertiary: 'rgba(255, 255, 255, 0.35)',
    borderGlass: 'rgba(255, 255, 255, 0.08)',
    borderActive: 'rgba(124, 108, 255, 0.40)',
  },
  
  spring: {
    gentle: { damping: 12, stiffness: 80 },     // 柔和弹跳
    snappy: { damping: 15, stiffness: 120 },    // 快速弹入
    slow: { damping: 20, stiffness: 50 },       // 缓慢浮现
  },
  
  stagger: {
    child: 80,   // ms — 表格行 / 列表项
    card: 100,   // ms — 卡片网格
    major: 150,  // ms — 主要区块
    layer: 300,  // ms — 金字塔层
  },
  
  timing: {
    pageTransition: 500,  // ms — 默认跨页
    counterDuration: 800,  // ms — 数字跳动
    typewriterChar: 80,    // ms — 逐字
    breatheCycle: 3000,    // ms — 呼吸循环
  },
};
```

---

## 7. 目录结构

```
final/videos/
├── README.md
├── video_brief.md
├── remotion_plan.md              ← 本文件
├── hyperframes_adapter_brief.md
├── posters/                      # 各页静态 fallback
│   ├── slide-01-poster.png
│   ├── slide-04-poster.png
│   └── ...
├── clips/                        # 渲染输出
│   └── (weiyu-full-pitch.mp4)
│
└── weiyu-pitch-video/            # Remotion 项目 (待初始化)
    ├── package.json
    ├── tsconfig.json
    ├── remotion.config.ts
    ├── src/
    │   ├── Root.tsx              # Composition 注册入口
    │   ├── index.ts
    │   ├── compositions/
    │   │   ├── WeiYuPitchVideo.tsx    # 全量序列
    │   │   ├── Slide01Cover.tsx
    │   │   ├── Slide02Team.tsx
    │   │   ├── Slide03PainPoint.tsx
    │   │   ├── Slide04Product.tsx      # ⭐ 核心: 关系状态机
    │   │   ├── Slide05Market.tsx
    │   │   ├── Slide06Competitive.tsx
    │   │   ├── Slide07Features.tsx     # ⭐ 核心: 卡片网格
    │   │   ├── Slide08Culture.tsx
    │   │   ├── Slide09Business.tsx
    │   │   ├── Slide10Financial.tsx
    │   │   ├── Slide11Fundraise.tsx
    │   │   └── Slide12Closing.tsx
    │   ├── components/
    │   │   ├── WeiYuBackground.tsx
    │   │   ├── WeiYuLogo.tsx
    │   │   ├── GlassCard.tsx
    │   │   ├── CounterNumber.tsx
    │   │   ├── Typewriter.tsx
    │   │   ├── StateMachine.tsx        # ⭐ S0→S3 组件
    │   │   ├── BarChart.tsx
    │   │   ├── DonutChart.tsx
    │   │   ├── PricingPyramid.tsx
    │   │   ├── Transition.tsx
    │   │   └── ParticleField.tsx
    │   ├── hooks/
    │   │   ├── useCounter.ts
    │   │   ├── useSpringValue.ts
    │   │   └── useStaggerReveal.ts
    │   └── brand.ts               # BRAND constants
    └── public/
        └── assets/                # SVG 素材
```

---

## 8. 注意事项 & 风险

1. **Remotion 版本**: 需要 `remotion@^4.x`，Node.js ≥ 18
2. **渲染性能**: 全量 8min40s 视频渲染预计 15-30 分钟 (取决于机器)
3. **粒子系统**: Canvas 粒子在 Remotion 中需使用 `<OffthreadVideo>` 或离线预渲染
4. **字体嵌入**: 中文衬线字体 (Noto Serif SC) 需嵌入或使用系统字体
5. **音频轨道**: 演讲录音需单独录制后通过 `--audio-file` 参数混合
6. **投影仪适配**: 在渲染时适当提高紫色光晕亮度 (输出后不可调)
