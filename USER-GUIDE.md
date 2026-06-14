# 🎯 完整使用指南

## 📋 目录
- [安装前准备](#安装前准备)
- [安装步骤](#安装步骤)
- [配置 API Key](#配置-api-key)
- [启动应用](#启动应用)
- [使用功能](#使用功能)
- [打包发布](#打包发布)
- [故障排查](#故障排查)

---

## 安装前准备

### 必需软件

1. **Node.js 18+**
   - 下载: https://nodejs.org/
   - 推荐版本: LTS (Long Term Support)
   - 验证安装: 
     ```bash
     node --version
     npm --version
     ```

2. **Claude API Key**
   - 注册: https://console.anthropic.com/
   - 创建 API Key
   - 格式: `sk-ant-api03-...`

### 系统要求

- **macOS**: 10.13 或更高
- **Windows**: 10 或更高
- **Linux**: Ubuntu 18.04+, Debian 10+, Fedora 32+
- **内存**: 至少 4GB RAM
- **磁盘**: 至少 500MB 可用空间

---

## 安装步骤

### 1. 克隆或下载项目

```bash
# 如果使用 Git
git clone <repository-url>
cd aesthetic-moodboard

# 或直接下载 ZIP 并解压
```

### 2. 安装所有依赖

```bash
npm run install:all
```

这会安装：
- 根目录的 Electron 相关依赖
- 前端的 React 及相关库
- 后端的 Node.js 服务器依赖

**预计时间**: 2-5 分钟（取决于网速）

### 3. 验证安装

```bash
./check-setup.sh        # macOS/Linux
# 或
check-setup.bat         # Windows
```

---

## 配置 API Key

### 方法一：使用配置向导（推荐）

```bash
node electron/configure.js
```

按提示输入 API Key。

### 方法二：手动创建配置文件

**macOS/Linux:**
```bash
mkdir -p ~/.aesthetic-moodboard
cat > ~/.aesthetic-moodboard/config.json << EOF
{
  "claudeApiKey": "sk-ant-你的API密钥"
}
EOF
```

**Windows (PowerShell):**
```powershell
$dir = "$env:USERPROFILE\.aesthetic-moodboard"
New-Item -ItemType Directory -Force -Path $dir
'{"claudeApiKey":"sk-ant-你的API密钥"}' | Out-File "$dir\config.json"
```

### 验证配置

**macOS/Linux:**
```bash
cat ~/.aesthetic-moodboard/config.json
```

**Windows:**
```cmd
type %USERPROFILE%\.aesthetic-moodboard\config.json
```

---

## 启动应用

### 开发模式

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

### 首次启动

第一次启动需要：
1. 启动后端服务器（约 3-5 秒）
2. 启动前端服务器（约 5-10 秒）
3. 打开 Electron 窗口

**等待约 10-20 秒**，直到应用窗口出现。

### 后续启动

配置保存后，后续启动会更快（约 5-10 秒）。

---

## 使用功能

### 1. 上传图片

#### 方法 A: 点击上传
1. 找到任意日期格子
2. 点击中间的虚线框
3. 选择一张或多张图片
4. 点击"打开"

#### 方法 B: 拖拽上传
1. 从文件管理器选择图片
2. 直接拖到日期格子上
3. 释放鼠标

**支持格式**: JPG, PNG, GIF, WebP
**大小限制**: 单张 10MB

### 2. AI 分析

上传后，Claude AI 会自动：
1. 分析图片内容
2. 识别设计风格
3. 生成 5-8 个专业术语标签

**标签示例**:
- 极简主义 Minimalism
- 渐变色 Gradient
- 几何形状 Geometric
- 温暖色调 Warm Tone

### 3. 管理标签

#### 查看完整标签
- 鼠标悬停在标签区域
- 展开显示所有标签

#### 复制术语
- 点击任意标签
- 自动复制到剪贴板
- 可直接粘贴使用

#### 删除术语
1. 鼠标悬停在标签上
2. 点击标签右侧的 ×
3. 确认删除

### 4. 删除图片

1. 鼠标悬停在图片卡片上
2. 点击右上角的 × 按钮
3. 图片会从本地存储删除

### 5. 周导航

#### 切换周
- 点击顶部左箭头：上一周
- 点击顶部右箭头：下一周
- 点击"今天"按钮：返回当前周

#### 周信息
- 显示当前周数
- 显示日期范围
- 自动更新

### 6. 笔记功能

#### 打开笔记区
1. 滚动到页面底部
2. 找到笔记区域

#### 调整高度
1. 鼠标悬停在笔记区顶部
2. 出现手柄图标
3. 拖拽调整高度

#### 编辑笔记
- 直接在文本框中输入
- 支持多行文本
- 自动保存

### 7. 深色模式

- 点击右上角的月亮图标
- 切换亮色/暗色主题
- 设置会自动保存

---

## 打包发布

### 构建应用

```bash
# 构建前后端
npm run build
```

### 打包桌面应用

**macOS:**
```bash
npm run package:mac
```
输出: `dist-electron/Aesthetic Moodboard-1.0.0.dmg`

**Windows:**
```bash
npm run package:win
```
输出: `dist-electron/Aesthetic Moodboard Setup 1.0.0.exe`

**Linux:**
```bash
npm run package:linux
```
输出: `dist-electron/Aesthetic Moodboard-1.0.0.AppImage`

### 安装打包后的应用

1. 在 `dist-electron/` 目录找到安装包
2. 双击安装
3. 首次运行时配置 API Key
4. 开始使用！

---

## 故障排查

### 问题 1: 应用无法启动

**症状**: 运行启动命令后无反应

**解决方案**:
1. 检查 Node.js 安装:
   ```bash
   node --version  # 应该 >= v18.0.0
   ```

2. 重新安装依赖:
   ```bash
   rm -rf node_modules frontend/node_modules backend/node_modules
   npm run install:all
   ```

3. 检查端口占用:
   ```bash
   # macOS/Linux
   lsof -i :3001  # 后端端口
   lsof -i :5173  # 前端端口
   
   # Windows
   netstat -ano | findstr :3001
   netstat -ano | findstr :5173
   ```

### 问题 2: Claude API 错误

**症状**: 上传图片后提示 API 错误

**解决方案**:
1. 检查 API Key 配置:
   ```bash
   cat ~/.aesthetic-moodboard/config.json  # macOS/Linux
   type %USERPROFILE%\.aesthetic-moodboard\config.json  # Windows
   ```

2. 验证 API Key 格式:
   - 应该以 `sk-ant-` 开头
   - 长度约 150-200 字符

3. 测试 API 连接:
   ```bash
   curl https://api.anthropic.com/v1/messages \
     -H "x-api-key: $YOUR_API_KEY" \
     -H "anthropic-version: 2023-06-01"
   ```

4. 检查 API 配额:
   - 登录 https://console.anthropic.com/
   - 查看用量和额度

### 问题 3: 图片上传失败

**症状**: 选择图片后无法上传

**解决方案**:
1. 检查图片格式（支持: JPG, PNG, GIF, WebP）
2. 检查图片大小（限制: 10MB）
3. 检查上传目录权限:
   ```bash
   ls -la ~/.aesthetic-moodboard/uploads/
   ```

4. 手动创建上传目录:
   ```bash
   mkdir -p ~/.aesthetic-moodboard/uploads
   chmod 755 ~/.aesthetic-moodboard/uploads
   ```

### 问题 4: 应用窗口空白

**症状**: 应用启动但窗口显示空白

**解决方案**:
1. 等待 10-20 秒（服务器启动需要时间）

2. 检查开发工具控制台:
   - macOS: Cmd+Option+I
   - Windows: Ctrl+Shift+I
   - 查看错误信息

3. 检查后端服务:
   ```bash
   curl http://localhost:3001/api/health
   ```

4. 检查前端服务:
   ```bash
   curl http://localhost:5173
   ```

### 问题 5: 数据丢失

**症状**: 重启后图片或数据不见了

**解决方案**:
1. 检查数据目录:
   ```bash
   ls -la ~/.aesthetic-moodboard/
   ```

2. 应该包含:
   ```
   config.json
   data/moodboard-data.json
   uploads/
   ```

3. 手动恢复数据（如果有备份）

4. 设置定期备份:
   ```bash
   # 创建备份脚本
   cp -r ~/.aesthetic-moodboard ~/.aesthetic-moodboard-backup-$(date +%Y%m%d)
   ```

### 问题 6: 打包失败

**症状**: `npm run package` 报错

**解决方案**:
1. 先构建前后端:
   ```bash
   npm run build
   ```

2. 检查构建输出:
   ```bash
   ls -la frontend/dist/
   ls -la backend/dist/
   ```

3. 清理后重试:
   ```bash
   rm -rf dist-electron/
   npm run package
   ```

---

## 高级配置

### 修改端口

编辑 `electron/main.js`:
```javascript
const BACKEND_PORT = 3001;   // 后端端口
const FRONTEND_PORT = 5173;  // 前端端口
```

### 自定义图标

替换 `assets/` 目录下的图标文件：
- macOS: `icon.icns`
- Windows: `icon.ico`
- Linux: `icon.png`

### 修改应用名称

编辑 `package.json`:
```json
{
  "name": "your-app-name",
  "productName": "Your App Name",
  "build": {
    "appId": "com.yourcompany.yourapp"
  }
}
```

---

## 性能优化

### 减少启动时间

1. 使用生产构建:
   ```bash
   npm run build
   npm run package
   ```

2. 预编译后端:
   ```bash
   cd backend
   npm run build
   ```

### 减少内存占用

1. 关闭开发工具
2. 限制图片大小
3. 定期清理旧图片

### 加速 AI 分析

- 使用更小的图片（推荐 < 2MB）
- 批量上传时会自动排队处理

---

## 获取帮助

- **文档**: [README-ELECTRON.md](README-ELECTRON.md)
- **快速开始**: [QUICKSTART-ELECTRON.md](QUICKSTART-ELECTRON.md)
- **Issues**: 提交到项目仓库

---

## 更新日志

### v1.0.0 (2026-04-15)
- ✨ Electron 桌面应用版本
- 🤖 集成 Claude API
- 💾 本地持久化存储
- 🎨 手账式界面设计
- 📸 拖拽上传图片
- 🏷️ AI 自动生成设计术语
