# ⚡ 3 步快速开始

## 步骤 1️⃣: 安装依赖（2 分钟）

```bash
npm run install:all
```

等待安装完成。

---

## 步骤 2️⃣: 配置 Claude API Key（1 分钟）

### 获取 API Key
1. 打开 https://console.anthropic.com/
2. 注册/登录账号
3. 创建 API Key
4. 复制 API Key（以 `sk-ant-` 开头）

### 配置 API Key

**方式 A: 使用配置向导（推荐）**
```bash
node electron/configure.js
```
按提示输入 API Key。

**方式 B: 手动配置**

macOS/Linux:
```bash
mkdir -p ~/.aesthetic-moodboard
echo '{"claudeApiKey":"sk-ant-你的API密钥"}' > ~/.aesthetic-moodboard/config.json
```

Windows (PowerShell):
```powershell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.aesthetic-moodboard"
'{"claudeApiKey":"sk-ant-你的API密钥"}' | Out-File "$env:USERPROFILE\.aesthetic-moodboard\config.json"
```

---

## 步骤 3️⃣: 启动应用（10 秒）

**macOS/Linux:**
```bash
./start-electron.sh
```

**Windows:**
```cmd
start-electron.bat
```

**或使用 npm:**
```bash
npm run electron:dev
```

---

## 🎉 完成！

等待 10-20 秒，应用窗口会自动打开。

### 开始使用
1. 点击日期格中的虚线框上传图片
2. 或直接拖拽图片到日期格
3. AI 会自动分析并生成设计术语！

---

## 🆘 遇到问题？

1. **应用无法启动** → 运行 `./check-setup.sh` 检查配置
2. **API 错误** → 检查 API Key 是否正确配置
3. **图片上传失败** → 检查图片格式（JPG/PNG/GIF/WebP）和大小（<10MB）

更多帮助：查看 [USER-GUIDE.md](USER-GUIDE.md) 完整指南

---

## 📦 打包成独立应用

```bash
# 构建
npm run build

# 打包（根据你的系统）
npm run package:mac     # macOS
npm run package:win     # Windows  
npm run package:linux   # Linux
```

打包后在 `dist-electron/` 目录找到安装包！
