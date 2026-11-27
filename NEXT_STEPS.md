# 知识库 Agent 平台 - 项目进度与下一步工作计划

## 项目概述
本项目旨在构建一个个人知识管理平台，核心能力包括：知识库管理、Chrome 内容采集、本地向量存储、多 LLM 接入、Agent 问答系统。

## 当前进度状态 (截至 2026-04-26)

目前我们正处于**阶段 1：基础框架与知识库（Week 1-2）**的中后期。

### ✅ 已完成任务
- [x] 初始化 Turborepo 项目结构（web 目录）
- [x] 配置 Next.js + Tailwind + shadcn/ui
- [x] Docker Compose 配置 PostgreSQL + pgvector + MinIO
- [x] Prisma ORM 整合及 Schema 设计（已包含完整数据模型）
- [x] 用户认证基础 API (注册/登录/登出 - JWT/Cookie机制)
- [x] 认证相关 UI (登录页、注册页)
- [x] 知识库 CRUD API (`/api/kbs`, `/api/kbs/[id]`)
- [x] 知识库管理 UI (`/kbs` 列表页, `/kbs/new` 创建页, `/kbs/[id]` 详情页)

### 🚧 进行中/待完善任务
- 完善现有的 UI 和错误处理
- 添加未完成的基础组件
- 用户会话状态管理(在前端的全局状态)

## 下一步工作计划 (Next Steps)

请接手的开发者按照以下优先级推进项目：

### 优先级 1: 完成阶段 1 剩余任务 (文章编辑与附件)
1. **文章(Article) API 开发**
   - 创建 `/api/kbs/[id]/articles` (获取列表、创建文章)
   - 创建 `/api/articles/[id]` (查看详情、更新、删除)
2. **富文本编辑器集成**
   - 引入 TipTap 或 BlockNote
   - 实现 Markdown 支持和代码块
3. **文件上传服务集成**
   - 集成 MinIO/S3 客户端
   - 创建上传 API `/api/upload`
   - 在编辑器中实现图片上传和展示

### 优先级 2: 开始阶段 2 (搜索与向量化)
1. **集成 Embedding 引擎**
   - 接入 OpenAI text-embedding-3-small 或其他提供商
   - 编写文本分块逻辑 (LangChain.js TextSplitter)
2. **向量化工作流**
   - 文章保存/更新时触发向量化流程
   - 将向量数据存入 PostgreSQL (pgvector)
3. **搜索 API 开发**
   - 关键词全文搜索 (`to_tsvector`)
   - 语义相似度搜索 (`<=>` 运算符)
   - 混合搜索路由 `/api/search`

### 优先级 3: 开始阶段 3 (Chrome 扩展架构)
1. **初始化扩展项目**
   - 在 `apps/chrome-extension` 下初始化 Vite + React + TS 项目
   - 配置 Manifest V3
2. **基础通信机制**
   - 实现 Content Script 提取网页正文
   - 实现 Background Worker 与 Web 后端的身份认证共享

## 开发环境启动指南

1. 启动基础设施:
   ```bash
   cd docker
   docker-compose up -d
   ```
2. 启动 Web 应用:
   ```bash
   cd apps/web
   pnpm dev
   ```
*(确保 `.env.local` 包含正确的 DATABASE_URL 等配置)*

## 关键技术备忘
- 数据库操作请使用 `apps/web/src/lib/db.ts` 中的 Prisma 客户端。
- 认证信息目前可通过验证请求的 Cookie 获取，或者使用类似 `lib/auth.ts` 的方法。
- 前端请求尽量使用已配置的 React Query 钩子。
- 新增页面遵循 Next.js 14 App Router 规范。