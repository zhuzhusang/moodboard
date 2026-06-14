# 🎨 Aesthetic Moodboard - 项目概览

## 项目结构

```
aesthetic-moodboard/
├── electron/                # Electron 桌面应用
│   ├── main.js             # 主进程
│   ├── preload.js          # 预加载脚本
│   └── configure.js        # API Key 配置工具
│
├── frontend/               # React 前端
│   ├── src/
│   │   ├── components/    # React 组件
│   │   ├── lib/           # 工具函数
│   │   └── types/         # TypeScript 类型
│   └── dist/              # 构建输出
│
├── backend/               # Node.js 后端
│   ├── src/
│   │   └── server.ts     # Express 服务器
│   └── dist/             # 构建输出
│
├── assets/               # 应用资源
│   └── icon.svg         # 应用图标
│
├── start-electron.sh    # 启动脚本
├── package.json         # 项目配置
├── README-ELECTRON.md   # Electron 版文档
└── QUICKSTART-ELECTRON.md  # 快速开始指南
```

## 版本说明

### Web 版（原版）
- 需要手动启动前端和后端服务器
- 适合开发和测试

### Desktop 版（Electron）
- **新增功能**：
  - 🖥️ 原生桌面应用
  - 💾 本地持久化存储（图片不会丢失）
  - 🚀 一键启动
  - 🤖 使用 Claude API 而非 Gemini

## 运行方式

### 开发模式（推荐）

```bash
# 1. 安装依赖
npm run install:all

# 2. 配置 API Key
node electron/configure.js

# 3. 启动应用
./start-electron.sh
# 或
npm run electron:dev
```

### Web 版（仅用于开发）

```bash
# 终端 1
cd backend && npm run dev

# 终端 2
cd frontend && npm run dev
```

### 打包成独立应用

```bash
# 构建
npm run build

# 打包（根据你的系统）
npm run package:mac     # macOS
npm run package:win     # Windows
npm run package:linux   # Linux
```

## 数据存储

所有用户数据存储在：
```
~/.aesthetic-moodboard/
├── config.json              # Claude API Key 配置
├── data/
│   └── moodboard-data.json # 应用数据
└── uploads/                 # 上传的图片
```

## 技术栈

- **Desktop**: Electron 30
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **AI**: Claude 3.5 Sonnet (Anthropic API)
- **Animation**: Framer Motion
- **Icons**: Lucide React

## 下一步

查看详细文档：
- [QUICKSTART-ELECTRON.md](QUICKSTART-ELECTRON.md) - 快速开始
- [README-ELECTRON.md](README-ELECTRON.md) - 完整文档
- [README.md](README.md) - 原项目说明
