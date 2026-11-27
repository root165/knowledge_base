# 知识库 Agent 平台 - 项目进展与下一步工作指南

## 1. 项目当前状态 (截至 2026-04-27)

本项目是一个基于 Next.js 14 (App Router) + Prisma + PostgreSQL (pgvector) + Tailwind CSS 构建的个人知识管理平台。目标是集成知识库管理、Chrome 内容采集、多 LLM 接入、Agent 问答系统（RAG）。

**已完成阶段（MVP 架构与基础）**:
- [x] Turborepo (pnpm) 项目结构初始化 (web 目录已建)。
- [x] 基础设施搭建 (Docker Compose: PostgreSQL + pgvector + MinIO)。
- [x] Prisma ORM 整合及 Schema 设计完成 (包含 User, KnowledgeBase, Article, Attachment, Embedding, LLMConfig, Agent 等)。
- [x] 基础认证功能 (注册/登录/登出)。
- [x] 知识库(KnowledgeBase)基础 CRUD API (`/api/kbs`, `/api/kbs/[id]`)。
- [x] 知识库管理基础 UI (`/kbs` 列表页, `/kbs/new` 创建页, `/kbs/[id]` 详情页)。

---

## 2. 下一步核心任务 (Next Steps)

当前最高优先级是完成**阶段 1 (基础框架与知识库)**的剩余任务，重点在于**文章编辑器与文件存储集成**。这部分规划详见 `ethereal-crafting-minsky.md` 计划。

### 优先任务 1：集成 MinIO 文件上传服务
*目标：为文章中的图片和附件提供存储能力。*

1. **安装依赖**：
   在 `apps/web` 目录下执行：
   ```bash
   pnpm add minio
   pnpm add -D @types/minio
   ```
2. **MinIO 客户端配置**：
   - 创建 `apps/web/src/lib/minio.ts`。
   - 使用环境变量（`MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`）初始化 MinIO Client。
   - 编写工具函数，用于接收 File Buffer，上传至 MinIO 指定 Bucket 并返回可访问的 URL。
3. **实现上传 API**：
   - 创建 `apps/web/src/app/api/upload/route.ts` (POST)。
   - 包含：验证用户认证 -> 解析 `multipart/form-data` -> 调用 MinIO 工具函数 -> 返回文件 URL。

### 优先任务 2：开发 Article (文章) API
*目标：提供文章的 CRUD 能力，与知识库关联。*

1. **创建文章路由** (`apps/web/src/app/api/kbs/[id]/articles/route.ts`)：
   - **GET**: 获取指定 KB 下的所有文章（需校验当前用户是否为该 KB 的 owner）。
   - **POST**: 在指定 KB 下创建新文章，接收字段：`title`, `content` (HTML/纯文本), `summary`, `tags`。
2. **单篇文章路由** (`apps/web/src/app/api/articles/[articleId]/route.ts`)：
   - **GET**: 获取特定文章详情。
   - **PATCH/PUT**: 更新文章内容。
   - **DELETE**: 删除文章。

### 优先任务 3：集成富文本编辑器 (TipTap)
*目标：提供流畅的文章编写体验，并支持图片直接上传。*

1. **创建编辑器组件** (`apps/web/src/components/editor/rich-text-editor.tsx`)：
   - 基于 `@tiptap/react` 和 `StarterKit` 初始化编辑器。
   - 引入插件 `@tiptap/extension-image` 和 `@tiptap/extension-placeholder`。
2. **实现图片上传交互**：
   - 拦截剪贴板粘贴(Paste)和拖切(Drop)事件。
   - 检测到图片文件时，调用 `/api/upload` 接口上传。
   - 拿到 URL 后，通过 `editor.chain().focus().setImage({ src: url }).run()` 将图片插入光标位置。
3. **完善工具栏**：
   - 添加加粗、斜体、各级标题、列表等基础格式化按钮。

### 优先任务 4：构建文章管理前端页面
*目标：串联 API 与编辑器，完成闭环。*

1. **新建文章页** (`apps/web/src/app/kbs/[id]/articles/new/page.tsx`)：
   - 包含标题输入框和 `RichTextEditor` 组件。
   - 提交表单调用 `POST /api/kbs/[id]/articles`。
2. **编辑/查看文章页** (`apps/web/src/app/kbs/[id]/articles/[articleId]/page.tsx`)：
   - 加载现有文章数据并回显。
   - 提交更新调用 `PATCH /api/articles/[articleId]`。
3. **更新知识库详情页** (`apps/web/src/app/kbs/[id]/page.tsx`)：
   - 添加“新建文章”入口。
   - 展示该 KB 下的文章列表，点击可跳转至编辑页。

---

## 3. 开发规范与提示

- **技术栈约束**：Next.js 14 (App Router), Tailwind CSS, shadcn/ui。
- **数据库访问**：统一使用 Prisma Client，注意在 API 中校验数据归属权（确保只能操作自己的数据）。
- **环境变量**：涉及 MinIO 和数据库的配置需在 `.env.local` 中配置正确，参考 `docker/docker-compose.yml` 中的设置。
- **验证流程 (DoD)**：
  - [ ] 能在知识库详情页看到文章列表。
  - [ ] 点击“新建文章”能打开带有富文本编辑器的页面。
  - [ ] 在编辑器中拖入图片，能成功上传到 MinIO 并显示在编辑器中。
  - [ ] 保存文章后数据落库，并在列表中可见。
  - [ ] 可修改并成功保存已存在的文章。
  - [ ] 删除文章功能正常。

## 4. 后续规划预览 (Phase 2 & 3)

完成上述任务后，项目将具备完整的内容沉淀能力。接下来将进入：
- **阶段 2 (搜索与向量化)**：集成 Embedding API (如 OpenAI text-embedding-3-small)，在文章保存时自动进行文本分块与向量化存储，实现基于 pgvector 的语义搜索。
- **阶段 3 (Chrome 扩展)**：基于 Vite + TS 开发浏览器插件，实现网页正文提取和快速剪藏至服务器。