# 🧪 快速测试指南

## 启动应用

### 1. 后端测试

```bash
cd backend
npm run dev
```

**预期输出：**
```
Server running on http://localhost:3001
Upload directory: /path/to/backend/uploads
```

**测试健康检查：**
```bash
curl http://localhost:3001/api/health
```

应该返回：
```json
{
  "status": "ok",
  "timestamp": "2026-04-15T..."
}
```

### 2. 前端测试

```bash
cd frontend
npm run dev
```

**预期输出：**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

浏览器访问：http://localhost:5173

## 功能测试清单

### ✅ UI 渲染
- [ ] 页面正确加载
- [ ] 显示当前周数和日期范围
- [ ] 显示三行布局（周一到周三、周四到周末、笔记区）
- [ ] 琥珀色主题正确应用
- [ ] 手写字体正确加载

### ✅ 图片上传
- [ ] 点击虚线框打开文件选择器
- [ ] 选择图片后能预览
- [ ] 拖拽图片到格子内能上传
- [ ] 多张图片同时上传
- [ ] 图片显示为宝丽来风格
- [ ] 随机装饰（胶带/图钉等）正确显示

### ✅ AI 术语生成
- [ ] 上传后显示"AI 生成中..."
- [ ] 几秒后显示生成的术语
- [ ] 术语数量为 5-10 个
- [ ] 术语内容与图片相关

### ✅ 术语交互
- [ ] 默认显示第一个术语 + "+N"
- [ ] 鼠标悬停展开所有术语
- [ ] 点击术语复制到剪贴板
- [ ] 复制成功显示绿色✓
- [ ] 悬停术语显示删除按钮
- [ ] 点击 X 删除单个术语

### ✅ 图片管理
- [ ] 悬停图片显示删除按钮
- [ ] 点击删除按钮移除图片
- [ ] 删除动画流畅

### ✅ 笔记功能
- [ ] 能在笔记区输入文字
- [ ] 拖拽手柄调整高度
- [ ] 高度变化流畅

### ✅ 周导航
- [ ] 点击左箭头切换到上一周
- [ ] 点击右箭头切换到下一周
- [ ] 点击"今天"回到当前周
- [ ] 周数和日期范围正确更新

### ✅ 响应式和动画
- [ ] 组件进入有淡入动画
- [ ] 图片卡片有轻微旋转
- [ ] 鼠标悬停有缩放效果
- [ ] 过渡动画流畅

## 常见问题排查

### 问题 1：前端无法连接后端

**症状：** 上传图片后一直显示"AI 生成中..."

**检查：**
```bash
# 1. 后端是否运行
curl http://localhost:3001/api/health

# 2. 查看浏览器控制台
# 应该看到 POST http://localhost:3001/api/upload 请求
```

**解决：**
- 确保后端在 3001 端口运行
- 检查 CORS 配置
- 查看后端控制台错误

### 问题 2：AI 不生成术语

**症状：** 术语始终显示默认值或空

**检查：**
```bash
# 查看后端日志
# 应该看到 Gemini API 调用信息
```

**解决：**
- 检查 `.env` 文件中的 `GEMINI_API_KEY`
- 确认 API Key 有效
- 查看是否有 API 限额问题

### 问题 3：样式异常

**症状：** 页面样式不正确，没有琥珀色主题

**检查：**
```bash
# 确认 Tailwind CSS 已正确安装
cd frontend
ls node_modules/tailwindcss

# 检查 tailwind.config.js 是否存在
ls tailwind.config.js
```

**解决：**
```bash
# 重新安装依赖
rm -rf node_modules
npm install
```

### 问题 4：字体未加载

**症状：** 没有手写字体效果

**检查：**
- 打开浏览器开发者工具 > Network
- 过滤 "font"
- 查看是否加载 Google Fonts

**解决：**
- 检查网络连接
- 确认 `src/index.css` 中的 `@import` 语句

## 性能测试

### 图片加载性能
```bash
# 测试上传 10 张图片
# 预期：每张图片 < 1 秒上传完成
```

### AI 生成速度
```bash
# 测试单张图片术语生成
# 预期：< 5 秒完成
```

### 内存使用
```bash
# 打开浏览器 Performance Monitor
# 上传 20 张图片
# 预期：内存使用 < 200MB
```

## 浏览器兼容性

### 推荐测试浏览器
- [ ] Chrome 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Edge 90+

### 已知问题
- Safari 可能有拖拽上传问题
- Firefox 的 backdrop-filter 支持较晚

## API 测试

### 上传接口测试

```bash
# 使用 curl 测试上传
curl -X POST http://localhost:3001/api/upload \
  -F "image=@/path/to/your/image.jpg" \
  -F "imageId=test-123"
```

**预期响应：**
```json
{
  "success": true,
  "imageId": "test-123",
  "imageUrl": "/uploads/xxx.jpg",
  "terminologies": ["极简主义", "渐变色", "现代感", ...]
}
```

## 日志查看

### 后端日志
```bash
cd backend
npm run dev

# 应该看到：
# - Server running on...
# - Upload directory...
# - (上传时) Gemini API 调用信息
```

### 前端日志
```
打开浏览器控制台 (F12)
Console 标签页

应该看到：
- Vite HMR 信息
- (上传时) Upload 相关日志
```

## 提交 Bug 报告

如果发现问题，请包含以下信息：

1. **环境信息**
   - 操作系统
   - Node.js 版本
   - 浏览器版本

2. **重现步骤**
   - 具体操作步骤
   - 预期结果
   - 实际结果

3. **错误信息**
   - 浏览器控制台截图
   - 后端日志
   - 网络请求详情

4. **附件**
   - 测试图片（如果相关）
   - 配置文件

## 成功标准

所有测试通过后，你应该能够：
- ✅ 上传多张设计图片
- ✅ AI 自动生成准确的设计术语
- ✅ 流畅地管理图片和术语
- ✅ 在笔记区记录想法
- ✅ 切换不同周查看历史

祝测试顺利！🎉
