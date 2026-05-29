# HyperFrames 适配器方案 — 未语 WeiYu

> 状态：备选方案 (环境无 Remotion Skill，HyperFrames 也未安装)
> 目标：将 `video_slots.json` 转换为 HyperFrames Brief，驱动 AI 动画生成管线

---

## 1. 适配策略

如果环境中有 HyperFrames：
- 读取同一份 `video_slots.json`
- 按 HyperFrames brief 格式重组
- 每个 `slot` → 一个 HyperFrames clip spec
- 利用 HyperFrames 的 AI 动效引擎生成片段

如果环境中既无 Remotion 也无 HyperFrames：
- 回退到增强现有 HTML PPT 的 CSS/JS 动画
- 使用 Puppeteer + FFmpeg 录屏合成

---

## 2. HyperFrames Brief 格式 (假设规范)

```json
{
  "project": "未语 WeiYu — AI出海新势力黑客松路演",
  "output": {
    "resolution": "1920x1080",
    "fps": 30,
    "duration_seconds": 526,
    "format": "mp4",
    "codec": "h264"
  },
  "brand": {
    "background": "#0B0F1A",
    "primary": "#7C6CFF",
    "secondary": "#A6B1FF",
    "accent": "#FFD700",
    "glass_border": "rgba(255,255,255,0.08)",
    "glass_active": "rgba(124,108,255,0.40)"
  },
  "clips": [
    {
      "clip_id": "slide-01-cover",
      "start_second": 0,
      "duration_seconds": 6.0,
      "layers": [
        {
          "layer": "background",
          "type": "gradient",
          "spec": "radial-gradient #0B0F1A -> rgba(124,108,255,0.12) center"
        },
        {
          "layer": "particles",
          "type": "particle_field",
          "spec": "50 slow-rising dots, opacity 0.1-0.3, drift speed 5px/s"
        },
        {
          "layer": "logo",
          "type": "svg_stagger_reveal",
          "spec": "5 sound wave bars, stagger 100ms center-out, glow filter"
        },
        {
          "layer": "slogan_cn",
          "type": "typewriter",
          "spec": "\"未说出口的，会被轻轻回应。\" 12 chars × 80ms, serif font"
        },
        {
          "layer": "slogan_en",
          "type": "fade_in",
          "spec": "\"Where unspoken feelings find responses.\" delay 600ms after CN"
        }
      ]
    },
    {
      "clip_id": "slide-04-product",
      "start_second": 21.5,
      "duration_seconds": 9.0,
      "priority": "CRITICAL",
      "layers": [
        {
          "layer": "character_cards",
          "type": "card_grid_slide_in",
          "spec": "3 cards bottom→up, stagger 150ms, spring(0.7,0.8)"
        },
        {
          "layer": "state_machine",
          "type": "sequential_node_reveal",
          "spec": {
            "nodes": ["S0 初识", "S1 熟悉", "S2 暧昧", "S3 轻依赖"],
            "stagger": 800,
            "arrow_grow": true,
            "condition_text": true,
            "final_node_glow": "gold pulse infinite"
          }
        },
        {
          "layer": "irreversible_badge",
          "type": "spring_pop_in",
          "spec": "\"不可回退\" badge, spring, delay 300ms after S3"
        }
      ]
    }
    // ... 其余 10 个 clip specs
  ],
  "transitions": [
    {
      "from_clip": "slide-03-pain",
      "to_clip": "slide-04-product",
      "type": "darken_then_reveal",
      "duration_ms": 800
    }
    // ... 其余 10 个 transition specs
  ]
}
```

---

## 3. 完整 Clip Spec 映射

将 `video_slots.json` 中 12 个 slot → 12 个 HyperFrames clip specs：

| Clip ID | Start (s) | Duration (s) | Priority | Key Layers |
|---------|-----------|-------------|----------|------------|
| `slide-01-cover` | 0 | 6.0 | HIGH | bg, particles, logo_stagger, typewriter_cn, typewriter_en |
| `slide-02-team` | 6.5 | 5.0 | HIGH | bg, card_expand, counter_stats, icons_appear |
| `slide-03-pain` | 12.0 | 5.0 | HIGH | bg, hero_33_pct, arrow_42_196, plus_47, map_dots |
| `slide-04-product` | 17.5 | 9.0 | CRITICAL | bg, character_cards, state_machine_S0_S3, s3_pulse, badge |
| `slide-05-market` | 27.0 | 6.0 | HIGH | bg, japan_glow, korea_glow, data_cards, expansion_dots |
| `slide-06-competitive` | 33.5 | 5.0 | HIGH | bg, table_rows, star_blink, insight_banner |
| `slide-07-features` | 39.0 | 6.0 | HIGH | bg, feature_grid_3x2, vibe_coding_counter, hover_glow |
| `slide-08-culture` | 45.5 | 7.0 | HIGH | bg, culture_table, code_typewriter, hex_grid, check_icons |
| `slide-09-business` | 53.0 | 7.0 | HIGH | bg, pyramid_build, addon_tags, ltv_counter, metrics_row |
| `slide-10-financial` | 60.5 | 7.0 | HIGH | bg, bar_year1_2_3, dashboard_metrics, growth_drivers |
| `slide-11-fundraise` | 68.0 | 6.0 | HIGH | bg, donut_draw, milestone_dots, cta_banner, cta_breathe |
| `slide-12-closing` | 74.5 | 6.0 | HIGH | bg, logo_final, slogan_final, contact_fade, logo_breathe |

**总计**: 12 clips, ~526s (8min46s) 含过渡

---

## 4. 关键动效 Layer 类型 (HyperFrames 假设 API)

| Layer Type | 用途 | 参数 |
|-----------|------|------|
| `svg_stagger_reveal` | Logo 音波条 | `children: 5, direction: center-out, stagger: 100ms` |
| `typewriter` | Slogan / 代码块 | `text, char_delay_ms, font_family` |
| `counter_spring` | 数字跳动 | `from, to, duration_ms, easing` |
| `bar_grow` | 柱状图 | `height_px, duration_ms, color_gradient` |
| `donut_draw` | 环形图 | `segments: [{pct, color}], stagger_ms` |
| `sequential_node_reveal` | 状态机 | `nodes, arrow_grow, stagger_ms` |
| `card_grid_stagger` | 卡片网格 | `cols, rows, stagger_ms, flip_3d` |
| `pyramid_stack` | 定价金字塔 | `layers, direction: bottom-up, stagger_ms` |
| `particle_field` | 背景粒子 | `count, drift_speed, opacity_range` |
| `pulse_glow` | 呼吸光晕 | `scale_range, cycle_ms, color` |
| `table_row_slide` | 表格 | `rows, direction: top-down, stagger_ms` |
| `timeline_light` | 时间线 | `nodes, direction: left-right` |

---

## 5. 如果两个系统都不可用：备用方案

### 方案 C-1: 增强现有 HTML PPT (推荐务实方案)

在 `final/frontend-slides/index.html` 中添加以下 JavaScript 动画：

```javascript
// 1. Counter 动画引擎
class CounterAnimator {
  animate(el, from, to, duration = 800) {
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(from + (to - from) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

// 2. 状态机阶梯动画
function animateStateMachine() {
  const nodes = document.querySelectorAll('#slide-04 .state-node');
  const arrows = document.querySelectorAll('#slide-04 .state-arrow');
  const delays = [0, 800, 1600, 2400]; // S0, S1, S2, S3
  nodes.forEach((node, i) => {
    setTimeout(() => {
      node.style.opacity = '1';
      node.style.transform = 'scale(1)';
      // pulse effect
    }, delays[i]);
  });
}

// 3. 柱状图生长
function animateBarChart() {
  const bars = document.querySelectorAll('#slide-10 .bar');
  bars.forEach((bar, i) => {
    const targetHeight = bar.style.height; // 已由CSS设置
    bar.style.height = '0px';
    setTimeout(() => {
      bar.style.transition = `height ${800 + i*200}ms cubic-bezier(0.16,1,0.3,1)`;
      bar.style.height = targetHeight;
    }, 200 + i * 300);
  });
}
```

### 方案 C-2: Puppeteer + FFmpeg 录屏

```bash
# 1. 启动 HTTP server
npx serve "E:\AI工作空间\情感陪伴聊天AI\competition\ppt_contracts\final\frontend-slides" -p 3000

# 2. Puppeteer 脚本逐页截屏 + 录制动画
node scripts/record-slides.js

# 3. FFmpeg 拼接 + 添加音频
ffmpeg -f concat -i frames.txt -c:v libx264 -pix_fmt yuv420p out/weiyu-pitch.mp4
```

---

## 6. 推荐路径

| 条件 | 推荐方案 |
|------|---------|
| Remotion 可安装 | 路径 B: Remotion 渲染 (最高质量 MP4) |
| HyperFrames 可用 | 路径 D: HyperFrames AI 动效引擎 |
| 两系统都不可用 | 路径 C-1: 增强 HTML PPT (最快落地, 即开即用) |
| 需要 MP4 输出 | 路径 C-2: Puppeteer + FFmpeg (复用现有 HTML) |
| 仅需静态展示 | 静态 poster PNG (零风险) |

**当前环境判断**: Remotion ❌, HyperFrames ❌ → **推荐 C-1 (增强 HTML PPT) + C-2 (录屏合成 MP4)**

---

## 7. 行动计划 (如果选择 C-1)

1. 在 `index.html` 的 `<script>` 中添加 `AnimationEngine` 类
2. 实现 `CounterAnimator`, `StateMachineAnimator`, `BarChartAnimator`, `DonutAnimator`
3. 使用 `IntersectionObserver` 检测 `slide.active` 触发动画
4. 投影仪适配：检测 `matchMedia('(prefers-reduced-motion)')` 降级策略
5. 测试 12 页完整动画时序
