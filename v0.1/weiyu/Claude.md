# Claude.md - 未语项目指南

## 项目概述

**未语 (Weiyu)** 是一个情感陪伴AI聊天应用，专注于夜间情感支持场景。项目名称寓意"未说出口的，会被轻轻回应"。

- **产品定位**: 夜间情感陪伴聊天应用
- **目标用户**: 需要情感支持、夜间陪伴的用户
- **核心价值**: 提供温暖、治愈、真实的对话体验，严禁暴露AI身份

## 技术栈

### 前端
- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript 5.4
- **样式**: Tailwind CSS 3.4 + 自定义iOS风格
- **动画**: Framer Motion 11
- **日期处理**: date-fns 3.6
- **表单验证**: Zod 3.23

### 后端
- **数据库**: PostgreSQL (Prisma ORM)
- **认证**: NextAuth.js 5.0 (beta)
- **AI**: OpenAI API (gpt-4o)
- **密码加密**: bcryptjs

### 开发工具
- **包管理**: npm
- **数据库工具**: Prisma Studio
- **部署**: Vercel

## 项目结构

```
weiyu/
├── prisma/
│   ├── schema.prisma      # 数据库模型定义
│   └ seed.ts              # 数据库种子脚本
├── public/
│   └ favicon.svg          # 网站图标
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── api/            # API路由
│   │   │   └ chat/[characterId]/route.ts  # 聊天API
│   │   ├── chat/           # 聊天页面
│   │   │   └ [characterId]/  # 聊天详情页
│   │   │   └ page.tsx      # 聊天列表页
│   │   ├── companion/      # 陪伴页面
│   │   ├── discover/       # 发现页面（首页）
│   │   ├── memories/       # 记忆页面
│   │   ├── settings/       # 设置页面
│   │   ├── globals.css     # 全局样式
│   │   ├── layout.tsx      # 根布局
│   │   └ page.tsx          # 根页面（重定向）
│   ├── components/         # React组件
│   │   ├── cards/          # 卡片组件
│   │   │   ├── CharacterCard.tsx  # 角色卡片
│   │   │   └ MemoryCard.tsx       # 记忆卡片
│   │   ├── chat/           # 聊天组件
│   │   │   ├── ChatBubble.tsx     # 聊天气泡
│   │   │   ├── ChatInput.tsx      # 输入框
│   │   │   └ TypingIndicator.tsx  # 正在输入指示器
│   │   ├── layout/         # 布局组件
│   │   │   ├── GlassHeader.tsx    # 毛玻璃头部
│   │   │   └ TabBar.tsx           # 底部导航栏
│   │   ├── shared/         # 共享组件
│   │   │   └ GlassCard.tsx        # 毛玻璃卡片
│   ├── config/             # 配置文件
│   │   ├── characters.ts   # 角色预设数据
│   │   └ constants.ts      # 业务常量
│   ├── lib/                # 工具库
│   │   ├── utils.ts        # 通用工具函数
│   │   ├── validators.ts   # 数据验证
│   ├── types/              # TypeScript类型定义
│   │   ├── api.ts          # API类型
│   │   ├── character.ts    # 角色类型
│   │   ├── conversation.ts # 会话类型
│   │   ├── memory.ts       # 记忆类型
│   │   ├── state-machine.ts # 状态机类型
│   │   ├── ui-state.ts     # UI状态类型
│   │   └ index.ts          # 类型导出
│   ├── middleware.ts       # Next.js中间件
├── .env.example            # 环境变量示例
├── next.config.js          # Next.js配置
├── package.json            # 项目依赖
├── tailwind.config.ts      # Tailwind配置
└── tsconfig.json           # TypeScript配置
```

## 核心功能

### 1. 三种角色人格

项目定义了三个独特的AI角色，每个角色有完整的性格配置：

| 角色 | Emoji | 性格特点 | 说话风格 | 关系进展 |
|------|-------|----------|----------|----------|
| **温语** | 🌙 | 温柔体贴、治愈 | 中等长度、低emoji、轻声细语 | 中速、含蓄 |
| **默言** | 🌑 | 高冷寡言、深沉 | 短句、低emoji、惜字如金 | 慢速、含蓄 |
| **小野** | ✨ | 元气活泼、朝气 | 长句、高emoji、语速轻快 | 快速、直接 |

角色配置文件: [src/config/characters.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\config\characters.ts)

### 2. 关系阶段系统

用户与角色的关系会随着互动逐步升级：

| 阶段 | 名称 | 升级条件 |
|------|------|----------|
| **S0** | 初识 | 默认阶段 |
| **S1** | 熟悉 | 消息数 ≥ 10 |
| **S2** | 亲近 | 消息数 ≥ 30 + 情绪互动 ≥ 3 |
| **S3** | 依赖 | 消息数 ≥ 60 + 情绪互动 ≥ 8 + 深夜互动 ≥ 3 |

状态机定义: [src/types/state-machine.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\types\state-machine.ts)

### 3. 情绪检测系统

系统会自动检测用户消息中的情绪类型：

- **疲惫类**: 累、困、疲惫、加班、熬夜等
- **孤独类**: 孤独、寂寞、一个人、无聊等
- **低落类**: 难过、不开心、哭、伤心、委屈等
- **焦虑类**: 焦虑、紧张、担心、压力等
- **依赖类**: 想你、离不开你、还好有你等

情绪词表: [src/config/constants.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\config\constants.ts)

### 4. 深夜陪伴机制

- **深夜时段**: 22:00 - 06:00
- **主动消息**: 3分钟无互动后30%概率触发
- **深夜专属回复**: 针对失眠、熬夜等场景的特殊回复

### 5. 本地状态持久化

当前版本使用 localStorage 存储用户状态：
- 消息历史
- 关系阶段
- 情绪计数
- 深夜计数

存储键: `weiyu-${characterId}-state`

## 数据模型

### Prisma Schema

数据库模型定义在 [prisma/schema.prisma](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\prisma\schema.prisma)

### 核心模型

#### User (用户)
```prisma
- id: 用户唯一标识
- email: 邮箱（唯一）
- passwordHash: 密码哈希
- nickname: 昵称
- avatar: 头像
```

#### Character (角色)
```prisma
- id: 角色ID (wenyu, moyan, xiaoye)
- name: 角色名称
- emoji: 表情符号
- color: 主题色
- persona: 性格配置 (JSON)
- speech: 说话风格 (JSON)
- relationshipStyle: 关系风格 (JSON)
- greeting: 开场白
- placeholders: 快捷回复列表
- ttsRules: TTS触发规则 (JSON)
- imageRules: 图片触发规则 (JSON)
```

#### UserCharacter (用户-角色关系)
```prisma
- userId: 用户ID
- characterId: 角色ID
- stage: 关系阶段 (S0-S3)
- intimacyLevel: 亲密度等级
- conversationCount: 对话次数
- lateNightCount: 深夜互动次数
- consecutiveDays: 连续天数
- keyEvents: 关键事件列表 (JSON)
```

#### Conversation (会话)
```prisma
- userId: 用户ID
- characterId: 角色ID
- relationStage: 关系阶段
- emotionState: 情绪状态
- uiState: UI状态 (silent/active)
- messageCount: 消息数
- emotionalCount: 情绪互动数
- lateNightCount: 深夜互动数
```

#### Message (消息)
```prisma
- conversationId: 会话ID
- role: 角色 (USER/ASSISTANT/SYSTEM)
- type: 类型 (TEXT/VOICE/IMAGE)
- content: 内容
- metadata: 元数据 (JSON)
```

#### Memory (记忆)
```prisma
- conversationId: 会话ID
- userId: 用户ID
- type: 类型 (SESSION/EMOTION/RELATIONSHIP)
- key: 键名
- value: 值 (JSON)
```

#### ProactiveMessage (主动消息)
```prisma
- conversationId: 会话ID
- content: 内容
- type: 类型 (LATE_NIGHT/LIFE_SHARE/EMOTION_CHECK)
- isTriggered: 是否触发
- isDelivered: 是否送达
- scheduledAt: 计划时间
```

## 开发指南

### 环境配置

1. 复制环境变量:
```bash
cp .env.example .env
```

2. 配置必要变量:
- `DATABASE_URL`: PostgreSQL连接字符串
- `NEXTAUTH_SECRET`: NextAuth密钥（至少32字符）
- `OPENAI_API_KEY`: OpenAI API密钥
- `OPENAI_BASE_URL`: API基础URL（默认OpenAI）

### 数据库操作

```bash
# 生成Prisma客户端
npm run db:generate

# 推送数据库变更
npm run db:push

# 运行迁移
npm run db:migrate

# 填充种子数据
npm run db:seed

# 打开Prisma Studio
npm run db:studio
```

### 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm run start

# 运行代码检查
npm run lint
```

### 当前状态

项目处于 **V2 直通模式**：
- 纯前端实现，无认证拦截
- 使用 localStorage 存储状态
- 后端API仅用于聊天回复生成
- 待接入完整后端系统

## API说明

### 聊天API

**POST** `/api/chat/[characterId]`

请求体:
```json
{
  "message": "用户消息内容",
  "emotion": "情绪类型（可选）"
}
```

响应:
```json
{
  "reply": "AI回复内容"
}
```

API路由: [src/app/api/chat/[characterId]/route.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\app\api\chat\[characterId]\route.ts)

## 组件说明

### 聊天组件

#### ChatBubble ([src/components/chat/ChatBubble.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\chat\ChatBubble.tsx))
- iMessage风格聊天气泡
- 用户消息：右对齐、紫色毛玻璃、右下尖角
- AI消息：左对齐、深色毛玻璃、左下尖角
- 系统消息：居中、小字淡色

#### ChatInput ([src/components/chat/ChatInput.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\chat\ChatInput.tsx))
- 输入框组件
- 快捷回复按钮
- 发送按钮

#### TypingIndicator ([src/components/chat/TypingIndicator.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\chat\TypingIndicator.tsx))
- "正在输入..."动画指示器

### 布局组件

#### GlassHeader ([src/components/layout/GlassHeader.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\layout\GlassHeader.tsx))
- 毛玻璃效果顶部导航栏
- 支持返回按钮、标题、副标题

#### TabBar ([src/components/layout/TabBar.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\layout\TabBar.tsx))
- iOS风格底部导航栏
- 四个标签：发现、聊天、记忆、设置

### 卡片组件

#### CharacterCard ([src/components/cards/CharacterCard.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\cards\CharacterCard.tsx))
- 角色选择卡片
- 显示角色emoji、名称、性格描述

#### MemoryCard ([src/components/cards/MemoryCard.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\cards\MemoryCard.tsx))
- 记忆展示卡片

#### GlassCard ([src/components/shared/GlassCard.tsx](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\components\shared\GlassCard.tsx))
- 通用毛玻璃卡片组件

## 配置说明

### 业务常量 ([src/config/constants.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\config\constants.ts))

```typescript
// 深夜时段
LATE_NIGHT_START = 22  // 22:00
LATE_NIGHT_END = 6     // 06:00

// 响应延迟策略（秒）
RESPONSE_DELAYS = {
  normal: [1, 2],      // 普通聊天
  emotional: [2, 4],   // 情绪态
  intimate: [3, 6],    // 亲密态
}

// LLM配置
LLM_DEFAULT_CONFIG = {
  model: "gpt-4o",
  temperature: 0.8,
  maxTokens: 500,
  stream: true,
}

// 消息分页
MESSAGE_PAGE_SIZE = 50

// 图片延迟（秒）
IMAGE_DELAY_MIN = 7
IMAGE_DELAY_MAX = 20

// "正在输入"概率
TYPING_INDICATOR_PROBABILITY = 0.65

// 静默态超时（分钟）
SILENT_MODE_TIMEOUT = 5
```

### Tailwind配置 ([tailwind.config.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\tailwind.config.ts))

自定义iOS风格颜色:
```css
--ios-bg: #FFF0F3        /* 背景色 */
--ios-text: #1C1C1E      /* 文字色 */
--ios-accent: #7C6CFF    /* 强调色 */
--ios-secondary: #8E8E93 /* 次级色 */
```

### Next.js配置 ([next.config.js](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\next.config.js))

```javascript
{
  images: { unoptimized: true },
  experimental: {
    serverComponentsExternalPackages: ["bcryptjs"]
  }
}
```

## 工具函数 ([src/lib/utils.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\lib\utils.ts))

### 时间工具
- `formatMessageTime(date)`: 格式化消息时间 (HH:mm)
- `formatLastActive(date)`: 格式化最后活跃时间（相对时间）
- `formatDate(date)`: 格式化日期（今天/M月d日）
- `isLateNight(date?)`: 判断是否深夜时段
- `getLateNightMessage()`: 获取深夜时段描述

### 随机工具
- `randomInt(min, max)`: 随机整数
- `randomFloat(min, max)`: 随机浮点数
- `randomDelay(minSec, maxSec)`: 随机延迟（毫秒）
- `randomPick(arr)`: 从数组随机取元素

### 情绪工具
- `detectEmotion(text)`: 检测用户消息情绪
- 返回: "tired" | "emotional" | "night" | "late_night" | "general"

### 对话工具
- `getCharacterReply(characterId, emotion, stage)`: 生成角色回复
- `getGreeting(characterId)`: 获取开场白
- `getQuickReplies(characterId)`: 获取快捷回复
- `getStageLabel(stage)`: 获取阶段名称
- `getStageProgress(stage)`: 获取阶段进度百分比

### 字符串工具
- `truncate(str, maxLength)`: 截断字符串
- `isEmpty(str)`: 判断是否空字符串
- `generateTempId()`: 生成临时ID
- `safeJsonParse(str, fallback)`: 安全JSON解析

### 类名工具
- `cn(...inputs)`: 合并Tailwind类名
- `cx(...inputs)`: 同cn

## 类型定义

### Character ([src/types/character.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\types\character.ts))
```typescript
interface Character {
  id: string;
  name: string;
  emoji: string;
  color: string;
  persona: Persona;
  speech: Speech;
  relationship: RelationshipStyle;
  greeting: string;
  placeholders: string[];
  ttsRules: TTSRule;
  imageRules: ImageRule;
  isActive: boolean;
  createdAt: string;
}
```

### Message ([src/types/conversation.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\types\conversation.ts))
```typescript
interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;  // USER | ASSISTANT | SYSTEM
  type: MessageType;  // TEXT | VOICE | IMAGE
  content: string;
  metadata?: Json;
  createdAt: DateTime;
}
```

### Memory ([src/types/memory.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\types\memory.ts))
```typescript
interface Memory {
  id: string;
  conversationId: string;
  userId: string;
  type: MemoryType;  // SESSION | EMOTION | RELATIONSHIP
  key: string;
  value: Json;
  createdAt: DateTime;
  updatedAt: DateTime;
}
```

### RelationStage ([src/types/state-machine.ts](file:///e:\AI工作空间\产品：情感陪伴AI聊天\v0.1\weiyu\src\types\state-machine.ts))
```typescript
enum RelationStage {
  S0 = "S0",  // 初识
  S1 = "S1",  // 熟悉
  S2 = "S2",  // 亲近
  S3 = "S3",  // 依赖
}
```

## 设计原则

### 1. 严禁暴露AI身份
所有文案均使用真人语气，避免使用"我是AI"、"作为机器人"等表述。

### 2. iOS风格UI
- 毛玻璃效果 (backdrop-blur)
- 圆角设计 (rounded-[18px])
- iMessage风格气泡
- 底部Tab导航

### 3. 情感优先
- 温暖治愈的色调
- 舒缓的动画效果
- 真实的对话体验

### 4. 夜间场景优化
- 深夜时段特殊处理
- 主动消息机制
- 情绪敏感回复

## 后续规划

### 待实现功能
1. 完整的用户认证系统
2. 数据库持久化存储
3. SSE流式响应
4. TTS语音合成
5. 图片生成
6. 记忆系统
7. 主动消息调度

### 技术升级
1. 接入真实LLM API
2. 实现关系状态机
3. 添加情绪分析模型
4. 完善API错误处理
5. 添加单元测试

## 注意事项

### 开发注意
- 所有组件使用 `"use client"` 标记（客户端组件）
- 使用 `useCallback` 和 `useMemo` 优化性能
- localStorage存储需处理异常情况
- 时间处理使用 date-fns 库

### 安全注意
- 密码使用 bcryptjs 加密（BCRYPT_ROUNDS = 12）
- JWT有效期7天
- 环境变量不提交到版本库
- robots设置为 noindex, nofollow

### 性能注意
- 图片延迟生成（7-20秒）
- "正在输入"概率65%
- 消息分页50条
- 响应延迟模拟真实对话

## 参考资源

- [Next.js文档](https://nextjs.org/docs)
- [Prisma文档](https://www.prisma.io/docs)
- [Tailwind CSS文档](https://tailwindcss.com/docs)
- [Framer Motion文档](https://www.framer.com/motion)
- [date-fns文档](https://date-fns.org/docs)

---

**最后更新**: 2026-06-18
**项目版本**: 0.1.0
**维护团队**: 未语团队