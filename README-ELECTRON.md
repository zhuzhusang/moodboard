# 🎨 Aesthetic Moodboard - Electron 桌面应用版

一个优雅的手账式设计灵感管理桌面应用，使用 Claude AI 为你的设计截图生成专业术语标签。

## ✨ 桌面应用特性

- 🖥️ **原生桌面应用** - 基于 Electron，支持 macOS、Windows、Linux
- 💾 **本地存储** - 所有图片和数据保存在本地，永不丢失
- 🚀 **一键启动** - 双击即可运行，无需手动启动服务器
- 🔐 **隐私保护** - 数据完全存储在你的设备上
- 🤖 **Claude AI** - 使用最先进的 Claude 3.5 Sonnet 分析图片

## 📦 安装和运行

### 方式一：开发模式（推荐测试）

1. **安装依赖**
```bash
# 在项目根目录运行
npm run install:all
```

2. **配置 Claude API Key**
```bash
# 运行配置向导
node electron/configure.js
```

或者手动创建配置文件：
```bash
# 创建配置目录和文件
mkdir -p ~/.aesthetic-moodboard
echo '{"claudeApiKey":"sk-ant-your-api-key-here"}' > ~/.aesthetic-moodboard/config.json
```

3. **启动应用**
```bash
# 使用便捷脚本
./start-electron.sh

# 或者手动启动
npm run electron:dev
```

### 方式二：打包成独立应用（生产环境）

1. **安装依赖**
```bash
npm run install:all
```

2. **构建应用**
```bash
# macOS
npm run package:mac

# Windows
npm run package:win

# Linux
npm run package:linux

# 或同时构建所有平台
npm run package
```

3. **安装应用**

构建完成后，在 `dist-electron` 目录找到安装包：

- **macOS**: `Aesthetic Moodboard-1.0.0.dmg` 或 `.zip`
- **Windows**: `Aesthetic Moodboard Setup 1.0.0.exe` 或 `.zip`
- **Linux**: `Aesthetic Moodboard-1.0.0.AppImage` 或 `.deb`

双击安装包进行安装，然后从应用程序启动。

首次运行时，应用会提示你配置 Claude API Key。

## 📂 数据存储位置

所有数据存储在用户主目录下的 `.aesthetic-moodboard` 文件夹：

```
~/.aesthetic-moodboard/
├── config.json           # API Key 配置
├── data/
│   └── moodboard-data.json  # 应用数据
└── uploads/              # 上传的图片
```

- **macOS**: `/Users/你的用户名/.aesthetic-moodboard/`
- **Windows**: `C:\Users\你的用户名\.aesthetic-moodboard\`
- **Linux**: `/home/你的用户名/.aesthetic-moodboard/`

## 🔑 获取 Claude API Key

1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 注册或登录账号
3. 进入 API Keys 页面
4. 创建新的 API Key
5. 复制 API Key（格式：`sk-ant-xxx...`）

## 🛠️ 技术架构

### 前端
- **Electron** - 跨平台桌面应用框架
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建
- **Tailwind CSS** - 样式
- **Framer Motion** - 动画

### 后端
- **Node.js + Express** - 内置 API 服务器
- **TypeScript** - 类型安全
- **Multer** - 文件上传
- **Claude API** - AI 图片分析

## 📖 使用指南

### 上传图片
1. 点击日期格中的虚线框，或直接拖拽图片
2. 支持同时上传多张图片
3. 自动调用 Claude AI 生成设计术语

### 管理术语
- **查看标签** - 鼠标悬停展开完整列表
- **复制术语** - 点击标签复制到剪贴板
- **删除术语** - 点击 × 删除关键词

### 笔记功能
- 在底部笔记区记录想法
- 拖拽调整笔记区高度

### 周导航
- 左右箭头切换周
- "今天"按钮回到当前周

## 🎨 特色功能

- 📅 按周组织，手账式三行布局
- 📸 拖拽上传图片
- 🎭 宝丽来风格卡片展示
- 🤖 AI 自动生成术语标签
- 🏷️ 智能标签管理
- 🌙 深色模式支持
- 📝 可调整笔记区

## 🚀 开发命令

```bash
# 安装所有依赖
npm run install:all

# 开发模式（Electron）
npm run electron:dev

# 仅启动前端开发服务器
npm run dev:frontend

# 仅启动后端开发服务器
npm run dev:backend

# 构建前端和后端
npm run build

# 打包 Electron 应用
npm run package        # 当前平台
npm run package:mac    # macOS
npm run package:win    # Windows
npm run package:linux  # Linux
```

## 🔧 故障排查

### 应用无法启动

1. 检查 Node.js 版本（需要 18+）
```bash
node --version
```

2. 重新安装依赖
```bash
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

### Claude API 错误

1. 检查 API Key 配置
```bash
cat ~/.aesthetic-moodboard/config.json
```

2. 验证 API Key 格式（应该以 `sk-ant-` 开头）

3. 检查 API 配额和网络连接

### 图片上传失败

1. 检查上传目录权限
```bash
ls -la ~/.aesthetic-moodboard/uploads/
```

2. 确保图片格式正确（支持 JPG、PNG、GIF、WebP）

3. 检查图片大小（限制 10MB）

## 📦 应用图标

如需自定义应用图标，请替换以下文件：

- **macOS**: `assets/icon.icns` (512x512 px)
- **Windows**: `assets/icon.ico` (256x256 px)
- **Linux**: `assets/icon.png` (512x512 px)

可使用在线工具转换：
- [CloudConvert](https://cloudconvert.com/)
- [iConvert Icons](https://iconverticons.com/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [Claude API](https://anthropic.com/) - 强大的 AI 图片分析
- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [Tailwind CSS](https://tailwindcss.com/) - 优秀的 CSS 框架
- [Framer Motion](https://www.framer.com/motion/) - 流畅的动画库

---

**提示**: 首次运行时，建议先在开发模式下测试应用功能，确认无误后再打包成独立应用。
