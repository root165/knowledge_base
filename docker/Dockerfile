# 知识库 Agent 平台 - 完整 Docker 配置
# 用于本地开发环境

FROM node:18-alpine AS base

# 安装 pnpm
RUN corepack enable && corepack prepare pnpm@8 --activate

# ===========================================
# Stage 1: 依赖安装
# ===========================================
FROM base AS deps

WORKDIR /app

# 复制 workspace 文件
COPY pnpm-workspace.yaml package.json ./
COPY packages/ui/package.json packages/ui/
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
COPY apps/chrome-extension/package.json apps/chrome-extension/

# 安装依赖
RUN npm install --frozen-lockfile --ignore-scripts

# ===========================================
# Stage 2: 构建 Next.js 应用
# ===========================================
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 设置环境变量
ENV NEXT_TELEMETRY_DISABLED=1

# 构建 Web 应用
WORKDIR /app/apps/web
RUN pnpm build

# ===========================================
# Stage 3: 运行应用
# ===========================================
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 复制构建产物
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/package.json ./apps/web/
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules/.prisma ./apps/web/node_modules/.prisma
COPY --from=deps /app/apps/web/node_modules/@prisma ./apps/web/node_modules/@prisma

WORKDIR /app/apps/web

EXPOSE 3000

CMD ["pnpm", "start"]