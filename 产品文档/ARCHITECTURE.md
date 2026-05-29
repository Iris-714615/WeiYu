# 「未语」系统架构设计文档 v1.0

> **作者**: Bob (Architect)  
> **日期**: 2025-07-10  
> **基于**: PRD v1.0 + SPEC (Final Engineering) + Prompt工程完整版 + 前端交互设计  
> **技术栈**: Next.js 14+ (App Router) / PostgreSQL / Prisma / NextAuth.js / LLM / TTS / Image Gen

---

## 目录

1. [实现方案与框架选型](#1-实现方案与框架选型)
2. [系统架构图](#2-系统架构图)
3. [目录结构](#3-目录结构)
4. [数据库设计](#4-数据库设计)
5. [API设计](#5-api设计)
6. [核心业务逻辑设计](#6-核心业务逻辑设计)
7. [前端组件树与数据流](#7-前端组件树与数据流)
8. [调用流程图](#8-调用流程图)
9. [任务列表](#9-任务列表)
10. [依赖包列表](#10-依赖包列表)
11. [共享知识](#11-共享知识)
12. [待明确事项](#12-待明确事项)

---

## 1. 实现方案与框架选型

### 1.1 为什么选 Next.js App Router 而非 Pages Router

| 维度 | App Router | Pages Router |
|------|-----------|-------------|
| **Server Components** | 原生支持，聊天消息流可直接在服务端渲染 | 不支持，全部客户端渲染 |
| **Layout 嵌套** | 支持持久化 layout，聊天界面切换角色无需重新挂载 | 不支持 |
| **Streaming** | 原生 `Suspense` + streaming，LLM 流式响应天然支持 | 需手动实现 |
| **Route Handler** | 文件系统路由，`route.ts` 直接定义 API | `pages/api` 目录 |
| **Server Actions** | 支持，表单提交 (如注册登录) 无需额外 API | 不支持 |
| **SEO** | 更优的 RSC 负载 | getServerSideProps |

**结论**: App Router 的 Server Components 和 Streaming 对 LLM 流式响应场景至关重要。

### 1.2 为什么选 Prisma 而非其他 ORM

| 维度 | Prisma | Drizzle | TypeORM |
|------|--------|---------|---------|
| **类型安全** | 自动生成类型，与 TypeScript 无缝集成 | 手动类型，也支持 | 装饰器，类型较弱 |
| **Schema 管理** | Prisma Schema DSL + 自动迁移 | SQL-first，手动迁移 | 迁移脚本 |
| **JSON 字段** | 原生支持 `Json` 类型（角色 JSON/Speech/Relationship 配置） | 支持 | 支持 |
| **Next.js 集成** | 官方指南完善，Vercel 一推 | 社区支持 | 社区支持 |
| **查询性能** | Data Proxy + 连接池 | 轻量 | 重量ORM |
| **学习曲线** | 低（声明式 DSL） | 中 | 高 |

**结论**: Prisma 的 JSON 字段支持（角色配置存储）和类型安全对角色系统至关重要。

### 1.3 状态管理方案

#### 服务端状态 (React Server Components)

- 会话历史消息：服务端获取，首次渲染 SSR
- 角色列表：服务端获取
- 用户认证态：NextAuth.js Session (RSC 中通过 `auth()`)

#### 客户端状态 (useReducer + Context)

- 聊天消息流：`ChatProvider` + `useReducer`，支持乐观更新
- UI 状态机：`UIStateProvider`（静默态/对话态/情绪态/亲密态/主动打断态）
- 正在输入状态：`typingIndicator` 随机触发逻辑
- 关系状态缓存：从 API 同步

#### 实时通信方案

| 方案 | 适用场景 | 结论 |
|------|---------|------|
| **SSE (Server-Sent Events)** | LLM 文字流式响应 | ✅ 选 SSE（Next.js Route Handler + ReadableStream） |
| **轮询** | 主动消息检测 | ✅ 前端 30s 间隔轮询 `/api/proactive/check` |
| **WebSocket** | 双向实时 | ❌ 不需要，本产品不是即时通讯工具 |

**核心原因**: PRD 明确"非确定性交互节奏"和"刻意非即时"，WebSocket 的强实时性反而破坏体验。

### 1.4 多模态策略

```
LLM 输出 JSON:
{
  "text": "回复文字（必返回）",
  "tts_trigger": true/false,
  "image_trigger": true/false,
  "image_prompt": "场景描述（仅 image_trigger=true 时）"
}
```

- **文字**：SSE 流式返回，即时渲染
- **TTS**：异步调用 TTS API，返回 URL 后推送给前端
- **图片**：异步调用 Image API，延迟 7-20s 后前端轮询获取

---

## 2. 系统架构图

### 2.1 整体架构分层图

```mermaid
graph TB
    subgraph "客户端层 Client"
        A[React Client Components<br/>Chat UI / Auth UI / Settings UI]
        B[UI State Machine<br/>5态: 静默/对话/情绪/亲密/主动打断]
        C[SSE Client<br/>流式接收LLM文字]
    end

    subgraph "Next.js 服务端 Server"
        D[App Router<br/>layout.tsx / page.tsx]
        E[API Routes<br/>auth / chat / characters / memory / proactive]
        F[Server Components<br/>RSC 数据获取]
    end

    subgraph "业务逻辑层 Services"
        G[Conversation Orchestrator<br/>对话编排器]
        H[Relationship State Machine<br/>关系状态机 S0-S3]
        I[Memory Manager<br/>记忆管理: Session/Emotion/Relationship]
        J[Multimodal Trigger Engine<br/>TTS判定 / 图片判定]
        K[Proactive Message Engine<br/>主动消息: 深夜/生活/情绪回访]
        L[Emotion Detector<br/>情绪检测模块]
        M[Prompt Assembler<br/>System + Character + State + Memory]
    end

    subgraph "外部服务 External APIs"
        N[LLM API<br/>OpenAI-compatible]
        O[TTS API<br/>语音合成]
        P[Image Gen API<br/>图片生成]
    end

    subgraph "数据层 Data"
        Q[(PostgreSQL<br/>Prisma ORM)]
        R[NextAuth.js<br/>JWT Session]
    end

    D --> F
    D --> E
    E --> G
    G --> L
    G --> M
    G --> J
    G --> I
    G --> H
    M --> N
    J --> O
    J --> P
    I --> Q
    H --> Q
    G --> Q
    R --> Q
    A --> C
    C --> E
    A --> E
```

### 2.2 数据流图

```mermaid
flowchart LR
    subgraph "用户输入"
        U[用户发送消息]
    end

    subgraph "编排器处理管道"
        S1[情绪检测<br/>EmotionDetector]
        S2[状态注入<br/>StateInjection]
        S3[Prompt组装<br/>PromptAssembler]
        S4[LLM调用<br/>OpenAI API]
        S5[多模态判定<br/>MultimodalTrigger]
        S6[记忆更新<br/>MemoryManager]
    end

    subgraph "输出"
        O1[文字 SSE流式]
        O2[TTS 异步附加]
        O3[Image 异步延迟]
    end

    U --> S1
    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> S5
    S5 --> O1
    S5 --> O2
    S5 --> O3
    S5 --> S6
```

---

## 3. 目录结构

```
weiyu/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # 根布局 (Providers, 全局样式)
│   │   ├── page.tsx                  # 入口页: 未登录→欢迎, 已登录→角色选择或聊天
│   │   ├── globals.css               # Tailwind 全局样式 + 暗色主题变量
│   │   ├── (auth)/                   # 认证相关路由组
│   │   │   ├── login/
│   │   │   │   └── page.tsx          # 登录/注册页
│   │   │   └── layout.tsx            # 认证布局 (无聊天UI)
│   │   ├── (chat)/                   # 聊天相关路由组
│   │   │   ├── layout.tsx            # 聊天布局 (Header + 消息流容器)
│   │   │   ├── chat/
│   │   │   │   └── page.tsx          # 聊天主页面
│   │   │   ├── characters/
│   │   │   │   └── page.tsx          # 角色选择页
│   │   │   └── settings/
│   │   │       └── page.tsx          # 设置页 (角色切换/账号管理)
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/
│   │   │   │   │   └── route.ts      # NextAuth.js 路由处理
│   │   │   │   ├── register/
│   │   │   │   │   └── route.ts      # POST 注册
│   │   │   │   └── login/
│   │   │   │       └── route.ts      # POST 登录 (委托给 NextAuth)
│   │   │   ├── characters/
│   │   │   │   ├── route.ts          # GET 角色列表
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts      # GET 单个角色详情
│   │   │   ├── conversations/
│   │   │   │   ├── route.ts          # GET 用户会话列表 / POST 创建会话
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts      # GET/PATCH 会话详情
│   │   │   │       └── messages/
│   │   │   │           ├── route.ts  # GET 消息列表
│   │   │   │           └── send/
│   │   │   │               └── route.ts  # POST 发送消息 (SSE)
│   │   │   ├── memory/
│   │   │   │   ├── route.ts          # POST 更新记忆
│   │   │   │   └── [conversationId]/
│   │   │   │       └── route.ts      # GET 会话记忆
│   │   │   ├── proactive/
│   │   │   │   ├── trigger/
│   │   │   │   │   └── route.ts      # POST 手动触发主动消息 (调试)
│   │   │   │   └── check/
│   │   │   │       └── route.ts      # GET 检查是否有主动消息 (轮询)
│   │   │   ├── tts/
│   │   │   │   └── route.ts          # POST 生成语音 (返回音频URL)
│   │   │   └── image/
│   │   │       └── route.ts          # POST 生成图片 (异步, 返回taskId)
│   │   └── providers.tsx             # 客户端 Providers (SessionProvider, ChatProvider, UIStateProvider)
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatContainer.tsx     # 消息流容器
│   │   │   ├── MessageBubble.tsx     # 消息气泡 (左对齐AI / 右对齐用户)
│   │   │   ├── MessageStream.tsx     # 消息列表 (虚拟滚动)
│   │   │   ├── TypingIndicator.tsx   # "正在输入..." 动画
│   │   │   ├── ChatInput.tsx         # 输入框组件
│   │   │   ├── VoiceDot.tsx          # 语音小圆点播放器
│   │   │   ├── ImageBubble.tsx       # 图片气泡 (模糊加载 → 完全显示)
│   │   │   ├── ProactiveBanner.tsx   # "他刚刚发来消息" 顶部提示
│   │   │   ├── EmotionOverlay.tsx    # 情绪态输入框上浮动画
│   │   │   └── NightMode.tsx         # 深夜模式色调切换
│   │   ├── characters/
│   │   │   ├── CharacterCard.tsx     # 角色卡片
│   │   │   └── CharacterSelector.tsx # 角色选择器
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx         # 登录表单
│   │   │   ├── RegisterForm.tsx      # 注册表单
│   │   │   └── OAuthButtons.tsx      # OAuth 登录按钮
│   │   ├── settings/
│   │   │   ├── SettingsPanel.tsx     # 设置面板
│   │   │   └── CharacterSwitcher.tsx # 角色切换确认弹窗
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx         # 顶部Header (角色名 + 设置入口)
│   │   │   └── MobileWrapper.tsx     # 移动端容器 (max-w-[480px] 居中)
│   │   └── ui/
│   │       ├── LoadingSpinner.tsx    # 加载动画
│   │       └── ConfirmDialog.tsx     # 确认弹窗
│   ├── lib/
│   │   ├── prisma.ts                 # Prisma 单例客户端
│   │   ├── auth.ts                   # NextAuth.js 配置 (Credentials + JWT)
│   │   ├── auth.config.ts            # Auth.js 配置拆分
│   │   ├── validators.ts            # Zod 验证 Schema (前后端共用)
│   │   └── utils.ts                 # 工具函数 (时间格式化、随机数生成)
│   ├── services/
│   │   ├── orchestrator.ts           # Conversation Orchestrator 对话编排器
│   │   ├── llm.ts                    # LLM 调用封装 (OpenAI-compatible)
│   │   ├── prompt-assembler.ts       # Prompt 组装器
│   │   ├── emotion-detector.ts       # 情绪检测模块
│   │   ├── state-machine.ts          # 关系状态机 (S0-S3)
│   │   ├── memory-manager.ts         # 记忆管理器 (Session/Emotion/Relationship)
│   │   ├── multimodal-trigger.ts     # 多模态触发引擎 (TTS/Image判定)
│   │   ├── tts.ts                    # TTS API 封装
│   │   ├── image-gen.ts             # 图片生成 API 封装
│   │   ├── proactive-engine.ts       # 主动消息引擎
│   │   └── character-store.ts        # 角色配置存储 (种子数据)
│   ├── types/
│   │   ├── index.ts                  # 共享类型导出
│   │   ├── character.ts             # Character, Persona, SpeechStyle, RelationshipStyle
│   │   ├── conversation.ts          # Conversation, Message, MessageType
│   │   ├── memory.ts                # SessionMemory, EmotionMemory, RelationshipMemory
│   │   ├── state-machine.ts         # RelationStage(S0-S3), StateTransitionRule
│   │   ├── api.ts                   # API 请求/响应类型
│   │   └── ui-state.ts             # UIStateMachine 类型 (5态)
│   ├── config/
│   │   ├── characters.ts            # 三角色种子数据 (完整JSON配置)
│   │   ├── llm.ts                   # LLM 配置 (temperature, max_tokens等)
│   │   └── constants.ts            # 业务常量 (深夜时段/延迟策略/触发阈值)
│   └── middleware.ts                 # Next.js Middleware (JWT鉴权路由保护)
├── prisma/
│   ├── schema.prisma                 # 数据库模型
│   ├── seed.ts                       # 种子数据 (角色 + 关系状态初始值)
│   └── migrations/                   # Prisma 迁移文件 (自动生成)
├── public/
│   ├── favicon.ico
│   ├── characters/                   # 角色静态头像
│   │   ├── gentle.png
│   │   ├── cold.png
│   │   └── youth.png
│   └── audio/                        # TTS 音频文件存储 (运行时)
├── .env.example                      # 环境变量模板
├── .env.local                        # 本地环境变量 (gitignore)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

---

## 4. 数据库设计

### 4.1 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ──────────────────────────────────────
// 枚举类型
// ──────────────────────────────────────

enum RelationStage {
  S0  // 初识
  S1  // 熟悉
  S2  // 暧昧
  S3  // 轻依赖
}

enum MessageRole {
  USER
  ASSISTANT
}

enum MessageType {
  TEXT
  VOICE
  IMAGE
}

enum MemoryType {
  SESSION
  EMOTION
  RELATIONSHIP
}

enum ProactiveType {
  LATE_NIGHT     // 深夜陪伴
  LIFE_SHARE     // 生活分享
  EMOTION_CHECK  // 情绪回访
}

// ──────────────────────────────────────
// 数据模型
// ──────────────────────────────────────

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String?
  nickname     String?
  avatar       String?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  // 关联
  accounts        Account[]       @relation("UserAccounts")
  sessions        Session[]       @relation("UserSessions")
  conversations   Conversation[]
  userCharacters  UserCharacter[]

  @@index([email])
  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation("UserAccounts", fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation("UserSessions", fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

// ──────────────────────────────────────
// 核心业务模型
// ──────────────────────────────────────

model Character {
  id               String  @id @default(cuid())
  name             String
  description      String?
  avatarUrl        String?
  persona          Json    // { tone, emotion_style, verbosity, initiative_level }
  speechStyle      Json    // { sentence_length, emoji_usage, pause_style }
  relationshipStyle Json   // { progression_speed, attachment_expression }
  isActive         Boolean @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  // 关联
  userCharacters UserCharacter[]
  conversations  Conversation[]
  memories       Memory[]

  @@map("characters")
}

model UserCharacter {
  id            String        @id @default(cuid())
  userId        String
  characterId   String
  stage         RelationStage @default(S0)
  intimacyLevel Int           @default(0) // 0-3
  isActive      Boolean       @default(true)
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  // 状态转换计数字段
  conversationCount  Int @default(0) // 有效对话轮数
  lateNightCount     Int @default(0) // 深夜互动次数
  consecutiveDays    Int @default(0) // 连续互动天数
  lastInteractionAt  DateTime?
  keyEvents          Json @default("[]") // [{ event, timestamp }]

  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  character Character @relation(fields: [characterId], references: [id])

  @@unique([userId, characterId])
  @@index([userId, characterId])
  @@map("user_characters")
}

model Conversation {
  id            String        @id @default(cuid())
  userId        String
  characterId   String
  relationStage RelationStage @default(S0)
  emotionState  String?       // lonely / tired / calm / anxious / sad
  title         String?       // 由首次消息自动生成
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  // 关联
  user             User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  character        Character         @relation(fields: [characterId], references: [id])
  messages         Message[]
  memories         Memory[]
  proactiveMessages ProactiveMessage[]

  @@index([userId, characterId])
  @@index([userId, updatedAt(sort: Desc)])
  @@map("conversations")
}

model Message {
  id             String      @id @default(cuid())
  conversationId String
  role           MessageRole
  type           MessageType @default(TEXT)
  content        String
  metadata       Json?       // TTS: { ttsUrl } / Image: { imageUrl, imagePrompt }
  createdAt      DateTime    @default(now())

  // 关联
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, createdAt])
  @@map("messages")
}

model Memory {
  id             String     @id @default(cuid())
  conversationId String
  userId         String
  type           MemoryType
  key            String     // 记忆键: "recent_topics" / "emotion_state" / "key_events"
  value          Json       // 记忆内容 (JSON)
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  // 关联
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, type])
  @@index([userId, type])
  @@map("memories")
}

model ProactiveMessage {
  id             String        @id @default(cuid())
  conversationId String
  content        String
  type           ProactiveType
  isTriggered    Boolean       @default(false)
  isDelivered    Boolean       @default(false)
  scheduledAt    DateTime?
  createdAt      DateTime      @default(now())

  // 关联
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, isDelivered])
  @@index([scheduledAt])
  @@index([isTriggered, isDelivered])
  @@map("proactive_messages")
}
```

### 4.2 索引设计说明

| 表 | 索引 | 用途 |
|----|------|------|
| `users` | `email` | 登录查询 |
| `user_characters` | `[userId, characterId]` (unique) | 用户-角色关联查询 |
| `conversations` | `[userId, characterId]` | 获取用户与角色对话 |
| `conversations` | `[userId, updatedAt DESC]` | 会话列表排序 |
| `messages` | `[conversationId, createdAt]` | 消息分页查询 |
| `memories` | `[conversationId, type]` | 按类型查询记忆 |
| `proactive_messages` | `[conversationId, isDelivered]` | 待推送消息查询 |
| `proactive_messages` | `[isTriggered, isDelivered]` | 触发引擎扫描 |

---

## 5. API设计

### 5.1 认证模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 1 | `POST` | `/api/auth/register` | ❌ | `{ email, password, nickname? }` | `{ user: { id, email, nickname } }` | 邮箱注册 |
| 2 | `POST` | `/api/auth/login` | ❌ | `{ email, password }` | `{ user, token }` | 邮箱登录 |
| 3 | `GET` | `/api/auth/session` | ✅ JWT | - | `{ user, expires }` | NextAuth 内置 |
| 4 | `POST` | `/api/auth/signout` | ✅ JWT | - | `{ success }` | NextAuth 内置 |

### 5.2 角色模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 5 | `GET` | `/api/characters` | ✅ | - | `{ characters: Character[] }` | 角色列表 |
| 6 | `GET` | `/api/characters/[id]` | ✅ | - | `{ character: Character }` | 角色详情 |
| 7 | `POST` | `/api/characters/[id]/select` | ✅ | - | `{ userCharacter: UserCharacter }` | 选择/切换角色 |
| 8 | `GET` | `/api/characters/active` | ✅ | - | `{ userCharacter: UserCharacter \| null }` | 获取当前活跃角色 |

### 5.3 会话模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 9 | `GET` | `/api/conversations` | ✅ | `?characterId=` | `{ conversations: Conversation[] }` | 用户会话列表 |
| 10 | `POST` | `/api/conversations` | ✅ | `{ characterId }` | `{ conversation: Conversation }` | 创建新会话 |
| 11 | `GET` | `/api/conversations/[id]` | ✅ | - | `{ conversation, userCharacter }` | 会话详情(含关系状态) |

### 5.4 聊天模块 (核心)

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 12 | `GET` | `/api/conversations/[id]/messages` | ✅ | `?cursor=&limit=50` | `{ messages, nextCursor }` | 消息列表 (游标分页) |
| 13 | `POST` | `/api/conversations/[id]/messages/send` | ✅ | `{ content }` | **SSE Stream**: `data: { type, content? }` | 发送消息 → 流式LLM响应 |
| 14 | `GET` | `/api/conversations/[id]/messages/pending` | ✅ | `?afterId=` | `{ pending: Message[] }` | 拉取异步附加(TTS/图片) |

### 5.5 记忆模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 15 | `GET` | `/api/memory/[conversationId]` | ✅ | `?type=` | `{ memories: Memory[] }` | 获取会话记忆 |
| 16 | `POST` | `/api/memory/update` | ✅ | `{ conversationId, type, key, value }` | `{ memory }` | 更新记忆 (后端自动调用) |

### 5.6 主动消息模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 17 | `GET` | `/api/proactive/check` | ✅ | `?conversationId=` | `{ hasMessage, message? }` | 轮询检查主动消息 |
| 18 | `POST` | `/api/proactive/trigger` | ✅ | `{ conversationId }` | `{ message }` | 手动触发 (调试/Cron) |

### 5.7 多模态模块

| # | Method | Path | Auth | Request | Response | 说明 |
|---|--------|------|------|---------|----------|------|
| 19 | `POST` | `/api/tts` | ✅ | `{ text, characterId, conversationId }` | `{ audioUrl }` | 生成语音 |
| 20 | `POST` | `/api/image` | ✅ | `{ prompt, characterId, conversationId }` | `{ taskId }` | 提交图片生成任务 |
| 21 | `GET` | `/api/image/status` | ✅ | `?taskId=` | `{ status, imageUrl? }` | 查询图片生成状态 |

### 5.8 通用响应格式

```typescript
// 成功
{ "code": 200, "data": { ... }, "message": "ok" }

// 错误
{ "code": 400, "data": null, "message": "参数错误: email 格式不正确" }
{ "code": 401, "data": null, "message": "未登录或 Token 已过期" }
{ "code": 403, "data": null, "message": "无权访问该会话" }
{ "code": 500, "data": null, "message": "服务器内部错误" }
```

### 5.9 SSE 事件格式 (聊天流式响应)

```
event: text
data: {"type":"text","content":"今天"}

event: text
data: {"type":"text","content":"有点"}

event: text
data: {"type":"text","content":"累了？"}

event: done
data: {"type":"done","messageId":"xxx","ttsTrigger":true,"imageTrigger":false}
```

---

## 6. 核心业务逻辑设计

### 6.1 对话编排器 (Conversation Orchestrator)

**消息处理管道**：

```
用户输入
  ↓
[1] 输入校验 (Zod Schema)
  ↓
[2] 保存用户消息到 DB
  ↓
[3] 情绪检测 ← 分析用户消息
  ↓
[4] 状态注入 ← 读取 UserCharacter + Memory
  ↓
[5] 关系状态评估 ← 检查升级条件
  ↓
[6] Prompt 组装 ← System + Character + State + Memory
  ↓
[7] LLM 调用 ← OpenAI-compatible API (stream: true)
  ↓
[8] 多模态判定 ← 解析 LLM 结构化 JSON
  ↓
[9] SSE 输出文字 → 前端即时渲染
  ↓
[10] 记忆更新 ← 后台异步 (Session/Emotion/Relationship)
  ↓
[11] TTS 异步生成 ← 如果 tts_trigger=true
[12] Image 异步生成 ← 如果 image_trigger=true
```

**核心代码结构**：

```typescript
// src/services/orchestrator.ts
export class ConversationOrchestrator {
  constructor(
    private prisma: PrismaClient,
    private llm: LLMService,
    private promptAssembler: PromptAssembler,
    private emotionDetector: EmotionDetector,
    private stateMachine: RelationStateMachine,
    private memoryManager: MemoryManager,
    private multimodalTrigger: MultimodalTrigger,
  ) {}

  async handleMessage(
    conversationId: string,
    userId: string,
    content: string
  ): Promise<ReadableStream<SSEEvent>> {
    // 返回 SSE Stream
  }
}
```

### 6.2 关系状态机 (State Machine)

**规则定义**：

```typescript
// src/services/state-machine.ts

export const STATE_TRANSITIONS: StateTransitionRule[] = [
  {
    from: "S0",
    to: "S1",
    conditions: [
      { field: "conversationCount", operator: "gte", value: 3 },
      { field: "hasEmotionExpression", operator: "eq", value: true },
    ],
  },
  {
    from: "S1",
    to: "S2",
    conditions: [
      { field: "lateNightCount", operator: "gte", value: 2 },
      { field: "hasActiveEmotionShare", operator: "eq", value: true },
    ],
  },
  {
    from: "S2",
    to: "S3",
    conditions: [
      { field: "consecutiveDays", operator: "gte", value: 2 },
      { field: "hasDependencyExpression", operator: "eq", value: true },
    ],
  },
];
```

**状态影响矩阵**：

```typescript
export const STAGE_IMPACT: Record<RelationStage, StageImpact> = {
  S0: { tone: "克制", initiative: 0.2, attachment: "无", responseDelay: [1, 2] },
  S1: { tone: "自然", initiative: 0.5, attachment: "轻微", responseDelay: [1, 3] },
  S2: { tone: "暧昧", initiative: 0.8, attachment: "明显但克制", responseDelay: [2, 4] },
  S3: { tone: "依赖", initiative: 0.9, attachment: "强但不占有", responseDelay: [3, 6] },
};
```

### 6.3 多模态触发引擎

```typescript
// src/services/multimodal-trigger.ts

export class MultimodalTrigger {
  /**
   * TTS 触发判定
   * 触发条件：晚安 / 安慰 / 偏爱表达 / 情绪高点
   */
  shouldTriggerTTS(
    message: string,
    emotionState: EmotionState,
    relationStage: RelationStage
  ): boolean {
    const keywords = ["晚安", "陪着你", "我在", "想你", "喜欢你", "乖"];
    const isNight = this.isNightTime();
    const isEmotionHigh = emotionState.intensity > 0.7;
    return keywords.some(k => message.includes(k)) || (isNight && isEmotionHigh);
  }

  /**
   * 图片生成触发判定
   * 触发条件：用户问"在干嘛" / AI主动生活分享 / 情绪场景 / 关系≥S1
   */
  shouldTriggerImage(
    userMessage: string,
    aiResponse: string,
    relationStage: RelationStage,
    characterId: string
  ): { trigger: boolean; prompt?: string } {
    if (relationStage === "S0") return { trigger: false };

    const isAskActivity = /在干嘛|在做什么|在哪|吃了吗/.test(userMessage);
    const isLifeScene = /外面|天气|路过|看到/.test(aiResponse);
    const isNightScene = this.isNightTime() && /夜景|路灯|安静/.test(aiResponse);

    if (isAskActivity || isLifeScene || isNightScene) {
      return {
        trigger: true,
        prompt: this.buildImagePrompt(characterId, aiResponse),
      };
    }
    return { trigger: false };
  }
}
```

### 6.4 主动消息引擎

```typescript
// src/services/proactive-engine.ts

export class ProactiveEngine {
  async checkAndGenerate(
    conversationId: string,
    userId: string
  ): Promise<ProactiveMessage | null> {
    const conv = await this.getConversation(conversationId);
    const lastInteraction = conv.updatedAt;
    const now = new Date();

    // 1. 深夜陪伴: 22:00-02:00, 30-90min 未互动
    if (this.isLateNight(now) && this.minutesSince(lastInteraction) >= 30
        && this.minutesSince(lastInteraction) <= 90) {
      return this.createProactiveMessage(conversationId, ProactiveType.LATE_NIGHT);
    }

    // 2. 生活分享: 每日 ≤ 1次, 随机时间
    if (await this.canSendLifeShare(conversationId)) {
      return this.createProactiveMessage(conversationId, ProactiveType.LIFE_SHARE);
    }

    // 3. 情绪回访: 基于情绪记忆
    if (await this.canSendEmotionCheck(conversationId)) {
      return this.createProactiveMessage(conversationId, ProactiveType.EMOTION_CHECK);
    }

    return null;
  }

  private isLateNight(date: Date): boolean {
    const hour = date.getHours();
    return hour >= 22 || hour < 2;
  }

  private minutesSince(date: Date): number {
    return (Date.now() - date.getTime()) / 60000;
  }
}
```

### 6.5 LLM Prompt 组装器

```typescript
// src/services/prompt-assembler.ts

export class PromptAssembler {
  assembleMessages(params: PromptParams): ChatMessage[] {
    const { character, userMessage, relationStage, emotionState, memories } = params;

    return [
      // System Prompt
      { role: "system", content: this.buildSystemPrompt(character) },

      // State Injection
      { role: "system", content: this.buildStateInjection(character, relationStage, emotionState, memories) },

      // Multimodal Decision Instruction
      { role: "system", content: this.buildMultimodalInstruction() },

      // Output Format Instruction
      { role: "system", content: this.buildOutputFormat() },

      // Conversation History (最近20轮)
      ...this.buildHistory(params.recentMessages),

      // Current User Message
      { role: "user", content: userMessage },
    ];
  }

  private buildOutputFormat(): string {
    return `
你必须以 JSON 格式输出：
{
  "text": "你的回复文字",
  "tts_trigger": true/false,
  "image_trigger": true/false,
  "image_prompt": "图片场景描述（仅 image_trigger=true 时填写）"
}

只输出 JSON，不要包含任何其他文字。
    `.trim();
  }
}
```

---

## 7. 前端组件树与数据流

### 7.1 组件层次结构

```mermaid
graph TB
    subgraph "Provider 层"
        P1[SessionProvider<br/>NextAuth]
        P2[ChatProvider<br/>useReducer 消息状态]
        P3[UIStateProvider<br/>5态状态机]
    end

    subgraph "Layout 层"
        L1[RootLayout<br/>layout.tsx]
        L2[ChatLayout<br/>AppHeader + 消息容器]
    end

    subgraph "Page 层"
        PG1[LoginPage<br/>登录/注册]
        PG2[CharacterSelector<br/>角色选择]
        PG3[ChatPage<br/>聊天主界面]
        PG4[SettingsPage<br/>设置]
    end

    subgraph "Component 层"
        C1[ChatContainer<br/>消息流容器]
        C2[MessageStream<br/>消息列表]
        C3[MessageBubble<br/>消息气泡]
        C4[ChatInput<br/>输入框]
        C5[TypingIndicator<br/>正在输入]
        C6[VoiceDot<br/>语音播放]
        C7[ImageBubble<br/>图片气泡]
        C8[ProactiveBanner<br/>主动消息提示]
    end

    P1 --> L1
    L1 --> P2
    P2 --> P3
    P3 --> L2
    L2 --> PG1
    L2 --> PG2
    L2 --> PG3
    L2 --> PG4
    PG3 --> C1
    C1 --> C2
    C1 --> C4
    C1 --> C5
    C2 --> C3
    C3 --> C6
    C3 --> C7
    C1 --> C8
```

### 7.2 Server Components vs Client Components

| 组件 | 类型 | 理由 |
|------|------|------|
| `layout.tsx` (Root) | Server | 仅注入 Providers |
| `layout.tsx` (Chat) | Server | 获取 session，渲染 Header |
| `page.tsx` (CharSelect) | Server | 获取角色列表，静态渲染卡片 |
| `page.tsx` (Chat) | Client | 消息流实时交互 |
| `page.tsx` (Login) | Client | 表单交互 |
| `ChatContainer` | Client | SSE 流式接收 |
| `MessageStream` | Client | 虚拟滚动 + 动画 |
| `ChatInput` | Client | 键盘交互 |
| `CharacterCard` | Server (可) | 静态展示，无交互 |

### 7.3 状态管理方案

```typescript
// src/types/ui-state.ts

// ChatProvider State
type ChatState = {
  messages: Message[];
  isLoading: boolean;
  conversationId: string | null;
  pendingTTS: Record<string, string>;  // messageId → audioUrl
  pendingImage: Record<string, { status: string; url?: string }>;
};

type ChatAction =
  | { type: "ADD_USER_MESSAGE"; payload: Message }
  | { type: "APPEND_AI_TEXT"; payload: { tempId: string; chunk: string } }
  | { type: "COMPLETE_AI_MESSAGE"; payload: { tempId: string; messageId: string; ttsTrigger: boolean; imageTrigger: boolean } }
  | { type: "ATTACH_TTS"; payload: { messageId: string; audioUrl: string } }
  | { type: "ATTACH_IMAGE"; payload: { messageId: string; imageUrl: string } }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "INSERT_PROACTIVE"; payload: Message }
  | { type: "LOAD_MESSAGES"; payload: Message[] };

// UIStateProvider State
type UIState = "SILENT" | "TALKING" | "EMOTIONAL" | "INTIMATE" | "PROACTIVE";

type UIAction =
  | { type: "USER_SENT_MESSAGE" }
  | { type: "EMOTION_DETECTED"; payload: { emotion: string } }
  | { type: "USER_IDLE"; payload: { minutes: number } }
  | { type: "PROACTIVE_RECEIVED" };
```

---

## 8. 调用流程图

### 8.1 用户发送消息完整流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as ChatPage (Client)
    participant API as /api/.../send
    participant O as Orchestrator
    participant E as EmotionDetector
    participant SM as StateMachine
    participant MM as MemoryManager
    participant PA as PromptAssembler
    participant LLM as LLM API
    participant MT as MultimodalTrigger
    participant TTS as TTS API
    participant IMG as Image API
    participant DB as PostgreSQL

    U->>C: 输入消息并发送
    C->>C: 乐观更新 (用户消息即时显示)
    C->>API: POST { content }
    API->>DB: 保存用户消息
    API->>O: handleMessage()

    O->>E: detect(content)
    E-->>O: { emotion, intensity }

    O->>DB: 读取 UserCharacter + Memories
    O->>SM: evaluate(uc, emotion)
    SM-->>O: { newStage?, stageImpact }

    O->>PA: assemble(params)
    PA-->>O: messages[]

    O->>LLM: chat.completions.create(stream: true)
    LLM-->>O: SSE chunks...

    O->>MT: parseMultimodal(jsonResponse)
    MT-->>O: { ttsTrigger, imageTrigger, imagePrompt }

    O-->>API: SSE Stream
    API-->>C: event: text "今天..."
    C->>C: 追加 AI 文字到消息流

    API-->>C: event: done { messageId, ttsTrigger, imageTrigger }
    C->>C: 完成消息渲染

    O->>DB: 保存 AI 消息
    O->>MM: 异步更新记忆
    MM->>DB: 更新 Memory 表

    opt ttsTrigger = true
        O->>TTS: generate(text, characterId)
        TTS-->>O: audioUrl
        O->>DB: UPDATE Message.metadata.ttsUrl
    end

    opt imageTrigger = true
        O->>IMG: generate(prompt, characterId)
        IMG-->>O: taskId
        O->>DB: INSERT pending image task
    end

    Note over C: 前端轮询 pending messages
    C->>API: GET /messages/pending
    API-->>C: { tts messages, image messages }
    C->>C: 附加 TTS 圆点 / 图片气泡
```

### 8.2 角色选择与初始化流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant C as CharacterSelector
    participant API as /api/characters
    participant DB as PostgreSQL

    U->>C: 进入角色选择页
    C->>API: GET /api/characters
    API->>DB: SELECT * FROM characters WHERE isActive = true
    DB-->>API: [{ 温柔型, 高冷型, 少年型 }]
    API-->>C: { characters }

    C->>C: 渲染三角色卡片

    U->>C: 点击选择"温柔型"
    C->>C: 过渡动画 (300ms)

    C->>API: POST /api/characters/{id}/select
    API->>DB: UPSERT UserCharacter (stage=S0)
    API->>DB: CREATE Conversation
    API->>DB: INSERT Memory (初始 Session)
    API->>API: 生成 AI 开场白
    API-->>C: { conversation, firstMessage }

    C->>C: 导航到 ChatPage
    C->>C: 显示 AI 开场白 (左对齐气泡)
```

### 8.3 主动消息推送流程

```mermaid
sequenceDiagram
    participant Cron as Vercel Cron / 触发
    participant PE as ProactiveEngine
    participant LLM as LLM API
    participant DB as PostgreSQL
    participant C as ChatPage (轮询)

    Cron->>PE: trigger (定时/手动)

    PE->>DB: 查询活跃会话 (updatedAt < 30min)
    DB-->>PE: [{ conversationId, userId, stage }]

    loop 每个活跃会话
        PE->>PE: 评估触发条件
        alt 深夜陪伴条件满足
            PE->>LLM: 生成主动消息 (深夜Prompt)
            LLM-->>PE: content
            PE->>DB: INSERT ProactiveMessage (type=LATE_NIGHT)
        else 生活分享条件满足
            PE->>LLM: 生成主动消息 (生活分享Prompt)
            LLM-->>PE: content
            PE->>DB: INSERT ProactiveMessage (type=LIFE_SHARE)
        else 情绪回访条件满足
            PE->>LLM: 生成主动消息 (情绪回访Prompt)
            LLM-->>PE: content
            PE->>DB: INSERT ProactiveMessage (type=EMOTION_CHECK)
        end
    end

    Note over C: 前端 30s 轮询

    loop 每 30s
        C->>DB: GET /api/proactive/check?conversationId=xxx
        DB-->>C: { hasMessage: true, message }
        C->>C: ProactiveBanner "他刚刚发来消息"
        C->>C: 消息插入聊天流 (不打断输入)
        C->>DB: PATCH isDelivered=true
    end
```

### 8.4 图片异步发送流程

```mermaid
sequenceDiagram
    participant O as Orchestrator
    participant DB as PostgreSQL
    participant IMG as Image Gen API
    participant C as ChatPage
    participant U as 用户

    Note over O: image_trigger = true

    O->>DB: INSERT Message (type=IMAGE, content="", metadata={status:"generating"})
    O->>IMG: POST generate(prompt, style)
    IMG-->>O: { taskId }

    O->>C: SSE event: { imageTaskId, estimatedTime: "7-20s" }
    C->>C: 显示 "正在发送图片..." 占位气泡

    Note over IMG: 7-20s 异步生成
    IMG-->>O: webhook/image/poll → { status: "done", imageUrl }

    O->>DB: UPDATE Message content=imageUrl, metadata.status="ready"

    Note over C: 前端 5s 间隔轮询
    C->>DB: GET /api/image/status?taskId=xxx
    DB-->>C: { status: "ready", imageUrl }

    C->>C: 替换占位 → ImageBubble (模糊→清晰)
    C->>C: 渐显动画 (500ms)

    U->>C: 点击图片
    C->>C: 全屏展示 (深色背景)
```

---

## 9. 任务列表

### 任务划分说明

按照架构分层和功能模块划分，共 **5个任务**，严格遵循从基础设施到业务功能的有序依赖。

> **注意**: 本任务列表面向工程实现阶段 (Phase 2+)。Phase 1 的项目脚手架搭建 (create-next-app, 环境变量, Prisma 初始化) 视为主理人的前置准备工作，不在此任务列表中。

### 任务详情

| Task ID | 任务名称 | 源文件 | 依赖 | 优先级 |
|---------|---------|--------|------|--------|
| **T01** | 项目基础设施 | 见下方文件列表 | - | P0 |
| **T02** | 数据层与认证系统 | 见下方文件列表 | T01 | P0 |
| **T03** | 角色系统与对话编排核心 | 见下方文件列表 | T02 | P0 |
| **T04** | 聊天UI与前端交互 | 见下方文件列表 | T02, T03 | P0 |
| **T05** | 多模态系统与主动消息 | 见下方文件列表 | T03, T04 | P1 |

---

#### T01: 项目基础设施

**目标**: 搭建完整的 Next.js 项目骨架、配置文件、目录结构、全局布局和类型定义。

**源文件**:
```
package.json                           # 项目依赖声明
tsconfig.json                          # TypeScript 严格模式配置
tailwind.config.ts                     # Tailwind + 暗色主题配置
next.config.js                         # Next.js 配置
.env.example                           # 环境变量模板
src/app/globals.css                    # Tailwind 全局样式 + CSS 变量
src/app/layout.tsx                     # 根布局 (Providers, metadata)
src/app/page.tsx                       # 入口页 (路由判定: 登录/角色选择/聊天)
src/app/providers.tsx                  # 客户端 Providers 组合
src/types/index.ts                     # 共享类型导出
src/types/character.ts                 # Character 类型
src/types/conversation.ts              # Conversation, Message 类型
src/types/memory.ts                    # Memory 类型
src/types/state-machine.ts             # RelationStage, StateTransition
src/types/api.ts                       # API 请求/响应类型
src/types/ui-state.ts                  # UI 状态机类型
src/config/constants.ts                # 业务常量
src/lib/utils.ts                       # 工具函数
src/middleware.ts                       # JWT 鉴权路由保护
```

---

#### T02: 数据层与认证系统

**目标**: Prisma Schema + 数据库迁移 + 种子数据 + NextAuth.js 配置 + 注册/登录 API + 认证页面。

**源文件**:
```
prisma/schema.prisma                   # 完整数据库模型
prisma/seed.ts                         # 角色种子数据 (三角色完整配置)
src/lib/prisma.ts                      # Prisma 单例
src/lib/auth.ts                        # NextAuth.js 配置 (Credentials + JWT)
src/lib/auth.config.ts                 # Auth.js 配置拆分
src/lib/validators.ts                  # Zod 验证 Schema
src/app/api/auth/[...nextauth]/route.ts  # NextAuth 路由
src/app/api/auth/register/route.ts     # 注册 API
src/app/api/auth/login/route.ts        # 登录 API
src/app/(auth)/login/page.tsx          # 登录/注册页面
src/app/(auth)/layout.tsx              # 认证布局
src/components/auth/LoginForm.tsx      # 登录表单
src/components/auth/RegisterForm.tsx   # 注册表单
src/components/auth/OAuthButtons.tsx   # OAuth 按钮
src/components/ui/LoadingSpinner.tsx   # 加载动画
```

---

#### T03: 角色系统与对话编排核心

**目标**: 角色API、会话API、LLM编排器、Prompt组装器、情绪检测、关系状态机、记忆管理器。

**源文件**:
```
src/config/characters.ts               # 三角色完整 JSON 配置
src/config/llm.ts                      # LLM 参数配置
src/services/llm.ts                    # LLM API 封装 (OpenAI-compatible, streaming)
src/services/prompt-assembler.ts       # Prompt 组装器 (System + Character + State + Memory)
src/services/emotion-detector.ts       # 情绪检测模块
src/services/state-machine.ts          # 关系状态机 (S0-S3 转换规则)
src/services/memory-manager.ts         # 记忆管理器 (三层记忆)
src/services/orchestrator.ts           # 对话编排器 (核心管道)
src/services/character-store.ts        # 角色存储 (数据库种子读取)
src/app/api/characters/route.ts        # GET 角色列表
src/app/api/characters/[id]/route.ts   # GET 角色详情 + POST 选择
src/app/api/characters/active/route.ts # GET 当前活跃角色
src/app/api/conversations/route.ts     # GET 列表 / POST 创建
src/app/api/conversations/[id]/route.ts        # GET/PATCH 会话
src/app/api/conversations/[id]/messages/route.ts      # GET 消息列表
src/app/api/conversations/[id]/messages/send/route.ts # POST 发送 (SSE)
src/app/api/memory/route.ts            # POST 更新记忆
src/app/api/memory/[conversationId]/route.ts  # GET 会话记忆
```

---

#### T04: 聊天UI与前端交互

**目标**: 完整的聊天界面、消息气泡、输入框、UI状态机、正在输入动画、情绪态反馈、角色选择页、设置页。

**源文件**:
```
src/app/(chat)/layout.tsx              # 聊天布局
src/app/(chat)/chat/page.tsx           # 聊天主页面
src/app/(chat)/characters/page.tsx     # 角色选择页
src/app/(chat)/settings/page.tsx       # 设置页
src/components/layout/AppHeader.tsx    # 顶部 Header
src/components/layout/MobileWrapper.tsx # 移动端容器
src/components/characters/CharacterCard.tsx      # 角色卡片
src/components/characters/CharacterSelector.tsx  # 角色选择器
src/components/chat/ChatContainer.tsx   # 消息流容器 (SSE + 状态管理)
src/components/chat/MessageStream.tsx   # 消息列表
src/components/chat/MessageBubble.tsx   # 消息气泡
src/components/chat/ChatInput.tsx       # 输入框
src/components/chat/TypingIndicator.tsx # "正在输入..." 动画
src/components/chat/EmotionOverlay.tsx  # 情绪态 UI 变化
src/components/chat/ProactiveBanner.tsx # "他刚刚发来消息" 提示
src/components/chat/NightMode.tsx       # 深夜模式切换
src/components/settings/SettingsPanel.tsx      # 设置面板
src/components/settings/CharacterSwitcher.tsx  # 角色切换弹窗
src/components/ui/ConfirmDialog.tsx     # 通用确认弹窗
```

---

#### T05: 多模态系统与主动消息

**目标**: TTS语音、AI图片生成、主动消息引擎、多模态触发判定、异步消息轮询。

**源文件**:
```
src/services/multimodal-trigger.ts     # 多模态触发引擎
src/services/tts.ts                    # TTS API 封装
src/services/image-gen.ts              # 图片生成 API 封装
src/services/proactive-engine.ts       # 主动消息引擎
src/app/api/tts/route.ts              # POST 生成语音
src/app/api/image/route.ts            # POST 生成图片 (异步)
src/app/api/image/status/route.ts     # GET 查询图片状态
src/app/api/proactive/check/route.ts  # GET 轮询主动消息
src/app/api/proactive/trigger/route.ts # POST 触发主动消息
src/app/api/conversations/[id]/messages/pending/route.ts  # GET 拉取异步消息
src/components/chat/VoiceDot.tsx       # 语音小圆点播放器
src/components/chat/ImageBubble.tsx    # 图片气泡 (模糊→清晰加载)
```

---

### 任务依赖图

```mermaid
graph TD
    T01[T01: 项目基础设施] --> T02[T02: 数据层与认证系统]
    T01 --> T03[T03: 角色系统与对话编排核心]
    T02 --> T03
    T02 --> T04[T04: 聊天UI与前端交互]
    T03 --> T04
    T03 --> T05[T05: 多模态系统与主动消息]
    T04 --> T05
```

---

## 10. 依赖包列表

```json
{
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "next-auth": "^4.24.0",
    "@auth/prisma-adapter": "^2.0.0",
    "@prisma/client": "^5.15.0",
    "bcryptjs": "^2.4.3",
    "zod": "^3.23.0",
    "openai": "^4.50.0",
    "date-fns": "^3.6.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  },
  "devDependencies": {
    "prisma": "^5.15.0",
    "typescript": "^5.4.0",
    "@types/node": "^20.12.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/bcryptjs": "^2.4.0",
    "tsx": "^4.11.0",
    "eslint": "^8.57.0",
    "eslint-config-next": "^14.2.0",
    "@tailwindcss/typography": "^0.5.0"
  }
}
```

**说明**:
- `next-auth@4`: 稳定版，v5 (Auth.js) 尚在 beta，生产环境暂缓
- `openai`: 兼容 OpenAI API 格式的 LLM 调用 (GPT-4o / DeepSeek / Moonshot 等)
- `bcryptjs`: 纯 JS 实现，无需原生编译，Vercel 部署友好
- `date-fns`: 轻量时间处理 (深夜判断/随机调度)
- `tsx`: 运行 Prisma seed 脚本
- 不使用 UI 组件库 (如 MUI/shadcn)：产品定位"去工具化"，全自定义组件

---

## 11. 共享知识

### 11.1 API 响应格式约定

```typescript
// 所有 API 统一使用此格式
type ApiResponse<T> = {
  code: number;     // HTTP 状态码
  data: T | null;   // 业务数据
  message: string;  // 提示信息
};
```

### 11.2 错误处理模式

```typescript
// src/lib/validators.ts - 所有输入使用 Zod 校验
// 所有 API Route 统一错误处理
// try { ... } catch (e) {
//   if (e instanceof ZodError) return NextResponse.json({ code:400, data:null, message: e.message }, {status:400})
//   return NextResponse.json({ code:500, data:null, message: 'Internal Error' }, {status:500})
// }
```

### 11.3 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | kebab-case | `emotion-detector.ts` |
| 类名 | PascalCase | `ConversationOrchestrator` |
| 函数名 | camelCase | `assemblePrompt()` |
| 常量 | UPPER_SNAKE | `STATE_TRANSITIONS` |
| 类型/接口 | PascalCase | `RelationStage` |
| 数据库表 | snake_case | `user_characters` |
| Prisma Model | PascalCase | `UserCharacter` |
| CSS class | Tailwind 原生 | `flex flex-col` |

### 11.4 时间处理约定

- 所有时间存储使用 UTC (Prisma `DateTime @default(now())`)
- 前端展示转换为用户本地时间 (`date-fns`)
- 深夜时段判断基于用户本地时间 (`new Date().getHours()`)

### 11.5 安全约定

- 密码: bcrypt hash，`rounds=12`
- JWT: 7天过期
- API鉴权: 所有 `/api/*` 路由通过 `middleware.ts` 校验 (除 `/api/auth/register`, `/api/auth/login`)
- 用户隔离: 所有会话/消息/记忆查询必须带 `userId` 过滤

### 11.6 LLM 调用约定

```typescript
const LLM_CONFIG = {
  model: "gpt-4o",          // 或通过环境变量覆盖
  temperature: 0.8,          // PRD 要求 0.7-0.9
  max_tokens: 500,           // 短句为主，限制长度
  stream: true,              // 永远开启流式
  response_format: { type: "json_object" }, // 结构化输出 (文字+TTS判定+图片判定)
};
```

---

## 12. 待明确事项

### 12.1 技术选型确认

| # | 事项 | 当前假定 | 需确认 |
|---|------|---------|--------|
| 1 | **LLM 具体选型** | 假定使用 OpenAI GPT-4o (兼容 API 格式) | 若使用国产模型 (DeepSeek/Moonshot)，需验证 JSON mode + streaming 兼容性 |
| 2 | **TTS 服务选型** | 假定使用 OpenAI TTS API (tts-1-hd, alloy/nova 音色) | 若需中文优化 TTS (Fish Audio/火山引擎)，需更换 API 封装 |
| 3 | **Image Gen 选型** | 假定使用 OpenAI DALL-E 3 | 若使用 SD API，需额外处理风格一致性 (ControlNet/LoRA) |
| 4 | **图片存储** | 假定 TTS/Image API 返回临时 URL | 是否需要上传到自有 CDN/OSS 做长期存储和缓存？ |

### 12.2 架构决策确认

| # | 事项 | 当前假定 | 需确认 |
|---|------|---------|--------|
| 5 | **主动消息触发** | 方案A: Vercel Cron Jobs (免费额度有限) | 是否接受 Cron 方案？若不满足，需独立部署调度服务 (如 Trigger.dev) |
| 6 | **"正在输入"随机逻辑** | 前端独立决策 (60-70%概率，非后端控制) | 是否需要后端控制该逻辑以支持 A/B 测试？ |
| 7 | **图片延迟模拟** | 前端 5s 轮询 + 后端控制返回时机 | 延迟是否应该在后端精确控制 (如固定的 7/12/18秒)？ |
| 8 | **关系状态不可回退** | 严格不可回退 (PRD 明确) | 长期未登录 (30天+) 是否需特殊处理？当前设计"不回退" |

### 12.3 待细化需求

| # | 事项 | 说明 |
|---|------|------|
| 9 | **多角色并行** | PRD 提及 MVP "单角色"，但 UserCharacter 表已支持多角色。架构上已预留扩展性，但前端当前仅支持单活跃角色 |
| 10 | **称呼系统** | AI 对用户的称呼演化 (S0: "你" → S3: "你啊"/昵称)。需要用户设置偏好昵称吗？当前未包含此字段 |
| 11 | **内容安全** | 用户发送违规内容、LLM 生成不合规内容时如何处理？当前设计不包含内容审核层 |
| 12 | **日志与监控** | LLM 调用日志、状态转换日志、错误日志的范围与存储？建议至少记录到 Vercel Logs + PostgreSQL `logs` 表 |

---

> **文档版本**: v1.0 | **下次评审**: 技术方案评审后进入开发
