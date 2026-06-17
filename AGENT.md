# AGENT.md — MedAudit AI

本文件为 AI Agent 提供项目上下文、约定和操作指引。

## 项目概述

MedAudit AI 是一个医疗审计智能平台。用户上传 PPTX 格式的医疗文件，系统自动审计并生成 HTML 报告。

**当前状态**：前端核心功能已完成（上传、轮询、报告预览、历史持久化），后端待实现。

## 目录结构

```
MedAudit_AI/
├── AGENT.md              # 本文件
├── README.md             # 项目文档
├── frontend/             # Vue 3 前端
│   ├── src/
│   │   ├── main.ts       # 入口：挂载 Element Plus + Router
│   │   ├── App.vue       # 根组件（白色顶栏 + router-view）
│   │   ├── router/       # Vue Router 配置
│   │   ├── api/
│   │   │   ├── request.ts  # axios 实例 + 错误拦截器
│   │   │   └── audit.ts    # 后端 API 封装
│   │   ├── views/
│   │   │   └── AuditDashboard.vue  # 核心页面
│   │   └── styles/
│   │       └── global.css  # 全局样式 + Element Plus 主题覆盖
│   ├── vite.config.ts    # Vite 配置（含 /api 反向代理）
│   ├── tsconfig*.json    # TypeScript 配置
│   └── package.json
└── backend/              # FastAPI 后端（待实现）
```

## 后端 API 合约

前端已按以下合约编码，后端实现时必须遵守：

| 方法 | 路径 | 说明 | 请求 | 响应 |
|------|------|------|------|------|
| POST | `/api/audit/upload` | 上传 PPTX | `multipart/form-data` (field: `file`) | `{ task_id: string, status: string, message?: string }` |
| GET | `/api/audit/{task_id}` | 查询任务状态 | — | `{ task_id: string, status: string, progress?: number, message?: string }` |
| GET | `/api/audit/{task_id}/report` | 获取 HTML 报告 | — | `text/html`（直接返回 HTML 内容） |

**status 状态机**：`pending` → `processing` → `success` / `completed` | `failed`

> **注意**：前端同时接受 `success` 和 `completed` 作为完成状态，两者行为完全一致。后端返回其中任意一个即可。

**关键约定**：
- `upload` 返回的 `task_id` 是后续所有请求的唯一标识
- `progress` 为 0-100 的整数，`processing` 阶段返回
- `report` 端点返回完整可渲染的 HTML，前端通过 `<iframe>` 嵌入
- 后端监听 `localhost:8000`，前端开发服务器通过 Vite proxy 转发 `/api` 请求

## 前端技术栈

- **框架**：Vue 3 (Composition API + `<script setup>`)
- **构建**：Vite 6
- **语言**：TypeScript (strict)
- **UI 库**：Element Plus（全量引入 + 图标全局注册）
- **路由**：Vue Router 4
- **HTTP**：axios（实例封装在 `api/request.ts`）
- **持久化**：localStorage（审计记录，key: `medaudit_history`）

## 前端核心设计决策

1. **工作台联动流**：左侧工作区卡片根据 `activeAudit.status` 动态渲染内容。`pending`/`processing` 显示进度条，`failed` 显示错误信息，`success`/`completed` 时卡片体直接变为 iframe 报告预览区——无需额外点击。
2. **localStorage 持久化**：审计记录存储在 localStorage，刷新页面后自动恢复。进行中的任务在 `onMounted` 时自动重启轮询。
3. **双栏布局**：左侧工作区（上传 + 当前任务详情），右侧时间线面板（所有历史记录，按时间倒序）。点击右侧条目可切换左侧卡片内容。
4. **上下文工具栏**：卡片头部按钮根据状态动态变化——进行中显示"刷新状态"，完成时显示"全屏查看"和"下载"，始终显示"关闭"。
5. **Vite Proxy**：开发环境通过 `vite.config.ts` 的 `server.proxy` 将 `/api` 代理到 `http://localhost:8000`，无需后端配置 CORS。

## 编码约定

### 前端

- Vue 组件使用 `<script setup lang="ts">` 语法
- 组件文件名 PascalCase（`AuditDashboard.vue`）
- 工具/类型文件名 camelCase（`audit.ts`, `request.ts`）
- 设计令牌通过 CSS 变量定义在组件 `.dashboard` 选择器内
- Element Plus 组件样式覆盖使用 `:deep()` 选择器
- API 函数统一在 `api/` 目录封装，不在组件内直接调用 axios
- 状态判断必须同时覆盖 `success` 和 `completed` 两个值（见 `AuditRecord.status` 类型）

### 后端（建议）

- Python 3.12+, FastAPI + uvicorn
- 异步任务处理（建议 asyncio 或 Celery）
- 审计报告输出为自包含 HTML（内联 CSS，可独立渲染）
- 任务完成时返回 `success` 或 `completed`（前端均识别）

## 常用命令

```bash
# 前端开发
cd frontend
npm install          # 安装依赖
npm run dev          # 启动开发服务器 (http://localhost:5173)
npm run build        # 生产构建
npm run preview      # 预览生产构建

# 后端（待实现）
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## 注意事项

- 前端 `api/request.ts` 未设置 `baseURL`，依赖 Vite proxy。生产部署时需配置 nginx 反向代理或修改 baseURL。
- Element Plus 全量引入，生产环境可优化为按需引入以减小包体积。
- localStorage 容量约 5MB，大量审计记录时需注意清理策略。时间线面板提供"清空"按钮。
- 报告 iframe 使用 `sandbox="allow-same-origin"` 限制权限，`scrolling="yes"` 确保长报告可滚动。
- 新增状态值时需同步更新：`AuditRecord` 类型、`TaskStatusResponse` 类型、模板 `v-if` 条件、`statusLabel` 映射、CSS 状态类（`.status-dot.xxx`、`.timeline-dot.xxx`、`.task-status-tag.xxx`）。
