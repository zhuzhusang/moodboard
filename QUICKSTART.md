# 🚀 快速开始指南

## 当前状态

✅ **前端运行中**: http://localhost:5173  
✅ **后端运行中**: http://localhost:3001  
⚠️ **需要配置**: Gemini API Key

## 立即开始使用

### 1️⃣ 配置 API Key（重要！）

AI 术语生成功能需要 Gemini API Key：

```bash
# 1. 获取 API Key
# 访问：https://makersuite.google.com/app/apikey
# 登录 Google 账号并创建 API Key

# 2. 编辑配置文件
nano backend/.env

# 或使用其他编辑器
code backend/.env  # VS Code
open -a TextEdit backend/.env  # macOS 文本编辑器
```

将 `your_gemini_api_key_here` 替换为你的真实 API Key：

```env
GEMINI_API_KEY=AIzaSy...你的密钥...
PORT=3001
```

保存后重启后端：

```bash
# 停止当前后端
./stop.sh

# 重新启动
./start.sh
```

### 2️⃣ 打开应用

在浏览器访问：**http://localhost:5173**

### 3️⃣ 试试这些功能

1. **上传图片**
   - 点击日期格子中的虚线区域
   - 或直接拖拽图片到格子里

2. **查看 AI 生成的术语**
   - 上传后等待 3-5 秒
   - 图片下方会显示设计术语标签

3. **复制术语**
   - 点击任意标签即可复制
   - 悬停查看完整列表

4. **添加笔记**
   - 在底部笔记区记录想法
   - 拖拽调整笔记区高度

5. **切换周视图**
   - 使用顶部的 ← → 按钮
   - 或点击"今天"回到本周

## 常用命令

```bash
# 检查应用状态
./status.sh

# 启动应用
./start.sh

# 停止应用
./stop.sh

# 查看日志
tail -f logs/frontend.log  # 前端日志
tail -f logs/backend.log   # 后端日志
```

## 💡 提示

- **图片格式**: 支持 JPG, PNG, GIF, WebP
- **文件大小**: 单个文件最大 10MB
- **术语数量**: AI 会生成 5-10 个相关术语
- **数据保存**: 当前版本数据仅在内存中，刷新会丢失（未来会添加数据库）

## ❓ 遇到问题？

### 前端无法访问
```bash
# 检查前端是否运行
./status.sh

# 重启前端
cd frontend && npm run dev
```

### AI 不生成术语
```bash
# 1. 检查 API Key 是否配置
cat backend/.env

# 2. 查看后端日志
tail -f logs/backend.log

# 3. 测试后端连接
curl http://localhost:3001/api/health
```

### 端口被占用
```bash
# 释放端口
./stop.sh

# 手动释放
lsof -ti:5173 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

## 📚 更多文档

- [README.md](README.md) - 完整项目介绍
- [GUIDE.md](GUIDE.md) - 详细使用指南  
- [TESTING.md](TESTING.md) - 测试指南
- [CHECKLIST.md](CHECKLIST.md) - 功能清单

---

祝使用愉快！🎨✨

有问题随时查看文档或提 Issue。
