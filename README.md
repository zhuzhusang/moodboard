# 🎨 Aesthetic Moodboard - 设计灵感剪切板

一个优雅的手账式设计灵感管理应用，自动使用 AI 为你的设计截图生成专业术语标签。

## ✨ 特性

- 📅 **按周组织** - 手账式三行布局（周一至周三、周四至周末、全宽笔记区）
- 📸 **拖拽上传** - 支持拖拽或点击上传图片
- 🎭 **宝丽来风格** - 图片以拍立得卡片形式展示，随机装饰（胶带/图钉/回形针/和纸胶带)
- 🤖 **AI 术语生成** - 自动使用 Gemini AI 分析图片并生成 5-10 个设计术语关键词
- 🏷️ **智能标签** - 点击复制术语，悬停展开完整列表，可删除单个关键词
- 🌙 **深色模式** - 支持亮色/暗色主题切换
- 🎨 **温暖配色** - 琥珀色系主题，营造温馨的手账氛围
- 📝 **可调笔记区** - 拖拽调整笔记区高度

## 🛠️ 技术栈

### 前端
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Framer Motion** - 流畅动画
- **date-fns** - 日期处理
- **Lucide Icons** - 精美图标

### 后端
- **Node.js + Express** - API 服务
- **TypeScript** - 类型安全
- **Multer** - 文件上传处理
- **Gemini API** - AI 图片分析

### 数据库（计划中）
- **PostgreSQL** - 关系型数据库
- **Drizzle ORM** - 类型安全的 ORM

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- Gemini API Key（从 [Google AI Studio](https://makersuite.google.com/app/apikey) 获取）

### 安装

1. **克隆项目**
\`\`\`bash
git clone <repository-url>
cd aesthetic-moodboard
\`\`\`

2. **安装前端依赖**
\`\`\`bash
cd frontend
npm install
\`\`\`

3. **安装后端依赖**
\`\`\`bash
cd backend
npm install
\`\`\`

4. **配置环境变量**
\`\`\`bash
cd backend
cp .env.example .env
\`\`\`

编辑 `.env` 文件，添加你的 Gemini API Key：
\`\`\`env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
\`\`\`

### 运行

**方式一：使用启动脚本（推荐）**

\`\`\`bash
# 启动应用
./start.sh

# 停止应用
./stop.sh
\`\`\`

**方式二：手动启动**

终端 1 - 启动后端：
\`\`\`bash
cd backend
npm run dev
\`\`\`

终端 2 - 启动前端：
\`\`\`bash
cd frontend
npm run dev
\`\`\`

然后在浏览器打开 [http://localhost:5173](http://localhost:5173)

## 📖 使用指南

### 上传图片

1. 点击日期格中的虚线框，或直接拖拽图片到格子内
2. 支持同时上传多张图片
3. 上传后会自动调用 AI 生成设计术语

### 管理术语标签

- **查看完整标签** - 鼠标悬停在标签上展开完整列表
- **复制术语** - 点击任意标签复制到剪贴板
- **删除术语** - 悬停标签后点击 × 删除单个关键词

### 删除图片

- 鼠标悬停在图片卡片上，点击右上角的 × 按钮删除

### 笔记功能

- 在页面底部的笔记区记录本周的想法和灵感
- 拖拽顶部手柄调整笔记区高度

### 周导航

- 点击顶部的左右箭头切换上一周/下一周
- 点击"今天"按钮快速回到当前周

## 🎨 设计理念

本应用采用手账美学，结合了：
- **拟物化元素** - 宝丽来相片、胶带、图钉等实体装饰
- **手写感** - 使用 Klee One 等手写风格字体
- **温暖色调** - 琥珀色系营造亲切感
- **纸张质感** - 细微的横线纹理增加真实感
- **随机布局** - 轻微的旋转和偏移模拟真实手账

## 🔮 未来计划

- [ ] 数据持久化（PostgreSQL + Drizzle ORM）
- [ ] 用户系统和多用户支持
- [ ] 导出功能（PDF/图片）
- [ ] 搜索和过滤术语
- [ ] 自定义标签
- [ ] 图片编辑功能
- [ ] 分享功能
- [ ] 移动端适配

## 📝 项目结构

\`\`\`
aesthetic-moodboard/
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/    # React 组件
│   │   │   ├── WeekView.tsx
│   │   │   ├── WeekGrid.tsx
│   │   │   ├── DayCell.tsx
│   │   │   ├── PolaroidCard.tsx
│   │   │   └── NotesArea.tsx
│   │   ├── lib/           # 工具函数
│   │   │   └── utils.ts
│   │   ├── types/         # TypeScript 类型
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/               # 后端 API
    ├── src/
    │   └── server.ts      # Express 服务器
    ├── uploads/           # 上传的图片
    ├── .env.example
    └── package.json
\`\`\`

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [Gemini API](https://ai.google.dev/) - 强大的 AI 图片分析
- [Tailwind CSS](https://tailwindcss.com/) - 优秀的 CSS 框架
- [Framer Motion](https://www.framer.com/motion/) - 流畅的动画库
- [Lucide Icons](https://lucide.dev/) - 精美的图标库
