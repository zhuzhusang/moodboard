# 🚀 快速开始指南

## 第一步：安装依赖

在项目根目录运行：

```bash
npm run install:all
```

这会安装根目录、前端和后端的所有依赖。

## 第二步：配置 Claude API Key

### 获取 API Key

1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 注册或登录
3. 创建 API Key
4. 复制你的 API Key（以 `sk-ant-` 开头）

### 配置方式一：使用配置向导

```bash
node electron/configure.js
```

按提示输入你的 API Key。

### 配置方式二：手动配置

```bash
# macOS / Linux
mkdir -p ~/.aesthetic-moodboard
echo '{"claudeApiKey":"sk-ant-你的API-Key"}' > ~/.aesthetic-moodboard/config.json

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.aesthetic-moodboard"
'{"claudeApiKey":"sk-ant-你的API-Key"}' | Out-File -FilePath "$env:USERPROFILE\.aesthetic-moodboard\config.json"
```

## 第三步：启动应用

```bash
./start-electron.sh
```

或者：

```bash
npm run electron:dev
```

第一次启动可能需要等待一会儿（前端和后端服务启动）。

## 🎉 开始使用

1. 应用启动后会自动打开桌面窗口
2. 点击日期格中的虚线框上传图片
3. 或直接拖拽图片到日期格
4. AI 会自动分析图片并生成设计术语标签！

## 📦 打包成独立应用

如果你想将应用打包成可分发的独立应用：

```bash
# macOS
npm run package:mac

# Windows
npm run package:win

# Linux
npm run package:linux
```

打包完成后，在 `dist-electron` 目录找到安装包。

## ❓ 常见问题

### Q: 提示 "Node.js 未安装"
A: 请先安装 [Node.js 18+](https://nodejs.org/)

### Q: 提示 "API Key 未配置"
A: 运行 `node electron/configure.js` 配置 API Key

### Q: 应用启动但看不到界面
A: 等待 10-20 秒，前后端服务需要启动时间

### Q: 图片上传后没有生成术语
A: 检查：
1. API Key 是否正确
2. 网络连接是否正常
3. 查看终端的错误信息

## 📖 完整文档

查看 [README-ELECTRON.md](README-ELECTRON.md) 了解更多详情。

---

**需要帮助？** 提交 Issue 或联系开发者。
