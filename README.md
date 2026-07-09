# 🎮 GameSpark

AI 驱动的游戏开发 SaaS 平台 — 使用自然语言描述，一键生成游戏代码、资产和关卡。

## ✨ 功能特性

- 🔐 **用户认证** — JWT 注册/登录系统
- 💰 **三级订阅** — Free / Pro / Enterprise
- 🤖 **AI 工具集** — 游戏生成器、资产创建器、代码助手、关卡设计、音效生成、NPC 创建
- 🎯 **在线游戏体验馆** — 星际猎手、像素骑士、泡泡龙三个可玩 Demo
- 🌙 **暗色主题** — 现代化 UI 设计
- 📱 **响应式布局** — 适配桌面和移动端

## 🏗️ 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 18 + TypeScript + Vite 5 + Tailwind CSS 3 |
| **后端** | Express.js + JWT + bcrypt |
| **构建** | Vite (ESBuild) |
| **路由** | React Router v6 |

## 📂 项目结构

```
gamespark/
├── client/                 # React 前端
│   └── src/
│       ├── components/     # 可复用组件
│       ├── pages/          # 页面组件
│       ├── App.tsx         # 应用入口
│       └── main.tsx        # 渲染入口
├── server/                 # Express 后端
│   ├── middleware/         # 中间件
│   │   └── auth.js         # JWT 鉴权中间件
│   ├── routes/             # API 路由
│   │   ├── auth.js         # 用户认证
│   │   ├── subscription.js # 订阅管理
│   │   └── aiTools.js      # AI 工具
│   ├── config.js           # 配置模块
│   └── index.js            # 服务入口
└── package.json            # 根启动脚本
```

## 🚀 快速开始

### 前置要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
# 安装根依赖
npm install

# 安装前后端依赖
npm run install:all
```

### 启动开发环境

```bash
# 同时启动前后端
npm run dev

# 或分别启动
npm run dev:server   # 后端 → http://localhost:3001
npm run dev:client   # 前端 → http://localhost:5173
```

### 环境变量

在 `server/.env` 中配置（可选，提供默认值）：

```env
JWT_SECRET=your-secret-key
PORT=3001
```

## 📡 API 端点

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/api/health` | 健康检查 | ❌ |
| POST | `/api/auth/register` | 用户注册 | ❌ |
| POST | `/api/auth/login` | 用户登录 | ❌ |
| GET | `/api/auth/me` | 当前用户信息 | ✅ |
| GET | `/api/subscription/plans` | 套餐列表 | ❌ |
| POST | `/api/subscription/subscribe` | 订阅套餐 | ✅ |
| GET | `/api/subscription/status` | 订阅状态 | ✅ |
| GET | `/api/subscription/history` | 订阅历史 | ✅ |
| GET | `/api/ai-tools/tools` | AI 工具列表 | ❌ |
| GET | `/api/ai-tools/tools/:id` | 工具详情 | ❌ |
| POST | `/api/ai-tools/generate` | AI 代码生成 | ✅ |
| GET | `/api/ai-tools/projects` | 用户项目列表 | ✅ |

## 📝 License

MIT
