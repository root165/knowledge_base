# 知识库 Agent 平台

个人知识管理平台，集成知识库管理、Chrome 内容采集、语义搜索、LLM 配置管理与 AI Agent 对话功能。

## 技术栈

### 前端
- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS + shadcn/ui
- TanStack Query (React Query) - 服务端状态管理
- TipTap - 富文本编辑器

### 后端
- Next.js API Routes
- Prisma ORM
- PostgreSQL + pgvector (向量存储)
- MinIO (S3 兼容对象存储)

### Chrome 扩展
- Vite + React + TypeScript
- Manifest V3

### AI / 向量
- OpenAI Embedding API (text-embedding-3-small)
- pgvector - PostgreSQL 向量扩展
- LangChain.js - RAG 流程编排

## 项目结构

```
knowledge-agent-platform/
├── apps/
│   ├── web/                          # Next.js 主应用
│   │   ├── src/
│   │   │   ├── app/                  # App Router 页面
│   │   │   │   ├── (main)/           # 主要页面
│   │   │   │   │   ├── kbs/          # 知识库管理
│   │   │   │   │   ├── agents/       # Agent 平台
│   │   │   │   │   ├── chat/         # AI 对话
│   │   │   │   │   ├── search/       # 语义搜索
│   │   │   │   │   └── settings/     # 设置页面
│   │   │   │   ├── api/              # API Routes
│   │   │   │   │   ├── auth/         # 认证
│   │   │   │   │   ├── kbs/          # 知识库 API
│   │   │   │   │   ├── articles/     # 文章 API
│   │   │   │   │   ├── llm/          # LLM 配置 API
│   │   │   │   │   ├── agents/       # Agent API
│   │   │   │   │   ├── search/       # 搜索 API
│   │   │   │   │   └── chat/         # 对话 API
│   │   │   │   └── layout.tsx
│   │   │   ├── components/           # 业务组件
│   │   │   │   ├── ui/               # shadcn/ui 组件
│   │   │   │   └── editor/           # 富文本编辑器
│   │   │   ├── lib/                  # 工具函数
│   │   │   │   ├── db.ts             # Prisma 客户端
│   │   │   │   ├── auth.ts           # 认证工具
│   │   │   │   ├── embeddings.ts     # 向量化处理
│   │   │   │   ├── llm.ts            # LLM 客户端封装
│   │   │   │   └── minio.ts          # 文件存储
│   │   │   └── providers/            # React Provider
│   │   ├── prisma/
│   │   │   └── schema.prisma         # 数据库 Schema
│   │   ├── package.json
│   │   └── next.config.js
│   │
│   └── chrome-extension/             # Chrome 插件
│       ├── src/
│       │   ├── content/              # Content Script (网页提取)
│       │   ├── popup/                # Popup UI
│       │   └── lib/                  # 共享工具
│       ├── manifest.json
│       ├── vite.config.ts
│       └── dist/                     # 构建输出
│
├── packages/
│   ├── shared/                       # 共享类型和工具
│   │   ├── src/
│   │   │   ├── types/               # 通用类型定义
│   │   │   └── utils/               # 工具函数
│   │   └── package.json
│   │
│   └── ui/                           # 共享 UI 组件
│       ├── src/
│       │   └── components/           # Avatar, Skeleton, Loading
│       └── package.json
│
├── docker/
│   ├── docker-compose.yml            # PG + pgvector + MinIO
│   └── Dockerfile                    # Docker 配置示例
│
├── turbo.json                        # Turborepo 配置
├── pnpm-workspace.yaml              # pnpm workspace 配置
├── package.json                      # 根 package.json
└── README.md
```

## 功能特性

### 知识库管理
- 创建、编辑、删除知识库
- 知识库分类与标签
- 文章 CRUD 操作
- 富文本编辑器 (TipTap) 支持图片上传、拖拽
- 文件附件管理

### 语义搜索
- 基于 pgvector 的向量相似度搜索
- 关键词全文检索 (to_tsvector)
- 搜索结果相关性排序
- 混合搜索支持

### AI 对话 (RAG)
- 基于知识库的智能问答
- 自动检索相关文档作为上下文
- 支持多轮对话
- 流式输出 (SSE)
- 引用溯源显示

### LLM 配置管理
- 多提供商支持：OpenAI、Claude、Kimi、Qwen、DeepSeek、Ollama 等
- API Key 管理
- 默认模型设置
- 自定义 Base URL

### Agent 平台
- 创建自定义 Agent
- 绑定 LLM 模型
- 绑定知识库（支持多知识库）
- 自定义 System Prompt
- 公开/私有 Agent
- Agent 对话界面

### Chrome 扩展
- 网页正文自动提取
- 一键剪藏到知识库
- 选择目标知识库

## 快速开始

### 1. 环境要求

- Node.js 18+
- Docker & Docker Compose

### 2. 启动基础设施

#### 选项 A: 仅启动数据库服务
```bash
cd docker
docker-compose up -d
```

#### 选项 B: 完整开发环境 (数据库 + Web 应用)
```bash
cd docker
docker-compose -f docker-compose.dev.yml up -d --build
```

#### 选项 C: 生产环境
```bash
cd docker
cp .env.example .env  # 编辑 .env 填入实际配置
docker-compose -f docker-compose.prod.yml up -d --build
```

服务启动：
- PostgreSQL (pgvector): `localhost:5432`
- MinIO: `localhost:9000` (Console: `localhost:9001`)
- Web 应用: `localhost:3000`
- 账号: `minioadmin` / `minioadmin`

### 3. 配置环境变量

在 `apps/web/` 目录下创建 `.env.local`:

```env
# 数据库
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/knowledge_base"

# 认证
AUTH_SECRET=your-secret-key-min-32-chars-long-here

# MinIO 文件存储
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=knowledge-base
MINIO_PUBLIC_URL=http://localhost:9000

# OpenAI API (Embedding 和 LLM)
OPENAI_API_KEY=sk-xxx
OPENAI_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

### 4. 安装依赖并初始化数据库

```bash
# 安装根依赖
npm install

# 安装各 workspace 依赖 (如需)
# npm install

# 生成 Prisma 客户端
cd apps/web && npm run db:generate

# 迁移数据库
npm run db:migrate
```

### 5. 启动开发服务器

```bash
# 根目录运行 (Turborepo)
npm run dev

# 或单独运行 web
cd apps/web && npm run dev
```

访问 http://localhost:3000

## 开发指南

### API 端点

| 路径 | 方法 | 描述 |
|------|------|------|
| **认证** | | |
| `/api/auth/register` | POST | 用户注册 |
| `/api/auth/login` | POST | 用户登录 |
| `/api/auth/logout` | POST | 用户登出 |
| **知识库** | | |
| `/api/kbs` | GET/POST | 获取/创建知识库 |
| `/api/kbs/[id]` | GET/PATCH/DELETE | 知识库 CRUD |
| `/api/kbs/[id]/articles` | GET/POST | 文章列表/创建 |
| **文章** | | |
| `/api/articles/[id]` | GET/PATCH/DELETE | 文章 CRUD |
| **文件** | | |
| `/api/upload` | POST | 文件上传 (MinIO) |
| **搜索** | | |
| `/api/search` | POST | 语义搜索 |
| **LLM** | | |
| `/api/llm` | GET/POST | LLM 配置列表/创建 |
| `/api/llm/[id]` | GET/PATCH/DELETE | LLM 配置 CRUD |
| **对话** | | |
| `/api/chat` | POST | 非流式 AI 对话 |
| `/api/chat/stream` | POST | 流式 AI 对话 |
| **Agent** | | |
| `/api/agents` | GET/POST | Agent 列表/创建 |
| `/api/agents/[id]` | GET/PATCH/DELETE | Agent CRUD |
| `/api/agents/[id]/chat` | POST | Agent 对话 |

### 页面路由

| 路径 | 描述 |
|------|------|
| `/` | 首页 (未登录显示登录/注册入口，已登录跳转 /kbs) |
| `/login` | 登录页 |
| `/register` | 注册页 |
| `/kbs` | 知识库列表 |
| `/kbs/new` | 创建知识库 |
| `/kbs/[id]` | 知识库详情 (含文章列表) |
| `/kbs/[id]/articles/new` | 新建文章 |
| `/kbs/[id]/articles/[articleId]` | 编辑文章 |
| `/search` | 语义搜索页面 |
| `/chat` | AI 对话助手 (流式输出) |
| `/agents` | Agent 列表 |
| `/agents/new` | 创建 Agent |
| `/agents/[id]` | Agent 设置 |
| `/agents/[id]/chat` | Agent 对话页面 |
| `/settings` | 设置主页 |
| `/settings/llm` | LLM 配置管理 |

### Chrome 扩展开发

```bash
cd apps/chrome-extension

# 构建扩展
npm run build
```

安装扩展：
1. 打开 Chrome `chrome://extensions/`
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择 `apps/chrome-extension/dist`

### 数据库 Schema 概览

- **User**: 用户账户
- **KnowledgeBase**: 知识库
- **Article**: 文章/知识条目
- **Attachment**: 附件 (图片/文件)
- **Embedding**: 向量记录 (pgvector)
- **LLMConfig**: LLM 配置
- **Agent**: Agent 定义
- **ChatSession**: 对话会话
- **ChatMessage**: 对话消息

## 关键技术决策

| 决策点 | 选择 | 理由 |
|--------|------|------|
| 向量数据库 | pgvector | 减少运维复杂度，与业务数据同库 |
| Embedding 维度 | 1536 (text-embedding-3-small) | 性价比最优 |
| 分块策略 | 1000 tokens / 200 overlap | 平衡检索精度与上下文完整性 |
| 状态管理 | Zustand + React Query | 简单高效 |
| Monorepo | Turborepo + pnpm | 前后端+扩展共享类型，构建缓存 |

## 验证清单

- [x] 用户可注册/登录/登出
- [x] 可创建多个知识库，分类管理
- [x] 可在知识库中创建富文本文章，上传图片
- [x] 文章保存后自动生成向量，支持语义搜索
- [x] Chrome 插件可提取网页内容并同步到知识库
- [x] 可配置多个 LLM (国产 + 国外)
- [x] 可选择知识库进行 RAG 对话，流式输出
- [x] 可创建 Agent，绑定特定 LLM 和知识库
- [x] 支持选择多个知识库同时查询
- [x] 对话中可查看引用来源

## 许可证

MIT