# MedAudit AI

医疗审计智能平台 — 上传 PPTX，自动审计，生成 HTML 报告。

## 功能

- **文件上传**：拖拽或点击上传 PPTX 格式的医疗文件
- **实时追踪**：3 秒轮询，仪表进度条（amber→rose 渐变）显示审计进度
- **工作台联动**：点击右侧时间线任意记录，左侧卡片即时切换展示该任务
- **报告预览**：任务完成后卡片体直接变为 iframe 报告区，零点击即可查看
- **上下文工具栏**：进行中显示"刷新"，完成后显示"全屏查看 / 下载 / 关闭"
- **历史记录**：所有审计记录持久化到 localStorage，刷新不丢失
- **断点续查**：页面刷新后自动恢复未完成任务的进度轮询

## 技术栈

| 层 | 技术 |
|----|------|
| 前端框架 | Vue 3 + TypeScript |
| 构建工具 | Vite 6 |
| UI 组件库 | Element Plus |
| 路由 | Vue Router 4 |
| HTTP 客户端 | axios |
| 后端 | FastAPI (待实现) |

## 快速开始

### 前端

```bash
cd frontend
npm install
npm run dev
```

浏览器访问 http://localhost:5173

### 后端

后端需运行在 `localhost:8000`，前端通过 Vite 反向代理转发 `/api` 请求。

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## 项目结构

```
MedAudit_AI/
├── frontend/                  # Vue 3 前端
│   ├── src/
│   │   ├── main.ts            # 应用入口
│   │   ├── App.vue            # 根组件
│   │   ├── router/index.ts    # 路由配置
│   │   ├── api/
│   │   │   ├── request.ts     # axios 实例 + 拦截器
│   │   │   └── audit.ts       # API 接口封装
│   │   ├── views/
│   │   │   └── AuditDashboard.vue  # 审计面板（核心页面）
│   │   └── styles/
│   │       └── global.css     # 全局样式 + 主题变量
│   ├── vite.config.ts         # Vite 配置 + 代理规则
│   └── package.json
├── backend/                   # FastAPI 后端（待实现）
├── AGENT.md                   # AI Agent 开发指引
└── README.md                  # 本文件
```

## API 接口

### 上传文件

```
POST /api/audit/upload
Content-Type: multipart/form-data

Body: file (PPTX)

Response:
{
  "task_id": "abc123",
  "status": "pending",
  "message": "上传成功"
}
```

### 查询状态

```
GET /api/audit/{task_id}

Response:
{
  "task_id": "abc123",
  "status": "processing",
  "progress": 45,
  "message": ""
}
```

status 取值：`pending` → `processing` → `success` / `completed` | `failed`

> 前端同时接受 `success` 和 `completed` 作为完成状态，后端返回任意一个即可。

### 获取报告

```
GET /api/audit/{task_id}/report

Response: text/html（完整 HTML 文档）
```

## 界面交互

```
┌─────────────────────────────────┬──────────────┐
│  上传区域（拖拽 PPTX）           │  审计记录     │
│  [开始审计]                      │  ├ item 1 ●  │
├─────────────────────────────────┤  ├ item 2 ●  │
│  任务卡片                        │  └ item 3 ●  │
│  ┌─ 文件名 ── 状态标签 ── [工具栏]│              │
│  │                               │  点击条目     │
│  │  pending/processing: 进度条   │  切换左侧卡片 │
│  │  failed: 错误信息             │              │
│  │  success/completed: iframe    │              │
│  └───────────────────────────────│              │
└─────────────────────────────────┴──────────────┘
```

## 开发说明

- 前端开发服务器端口：`5173`
- 后端服务端口：`8000`
- 跨域方案：Vite `server.proxy` 将 `/api` 代理到后端，开发环境无需 CORS 配置
- 持久化方案：审计记录存储在浏览器 localStorage（key: `medaudit_history`）
- 完成状态兼容：前端同时识别 `success` 和 `completed`，修改时需同步更新类型定义、模板条件、状态映射和 CSS 类

## License

MIT
