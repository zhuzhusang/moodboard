# 🔧 公司代理环境配置指南

根据你的情况，有以下几种方案：

## 方案 1：使用公司 Proxy + API Key 🏢

如果公司提供了 Claude API 代理服务和 API Key：

```bash
node electron/configure-proxy.js <代理地址> <API-Key>
```

**示例：**
```bash
node electron/configure-proxy.js https://claude-proxy.company.com/v1 e1f3bc4a-3b56-4f5c-8a71-2456a93e13b4
```

配置后会创建：
```json
{
  "claudeApiKey": "e1f3bc4a-3b56-4f5c-8a71-2456a93e13b4",
  "claudeBaseURL": "https://claude-proxy.company.com/v1"
}
```

---

## 方案 2：使用本地 Claude Code CLI ⭐ 推荐

你已经在使用 Claude Code（就是现在在跟你对话的我），可以直接利用它！

### 配置步骤：

1️⃣ **创建配置文件**（使用 Claude Code 模式）
```bash
mkdir -p ~/.aesthetic-moodboard
cat > ~/.aesthetic-moodboard/config.json << 'EOF'
{
  "useClaudeCode": true
}
EOF
```

2️⃣ **修改启动脚本**

编辑 `electron/main.js`，在环境变量部分添加：
```javascript
env.USE_CLAUDE_CODE = 'true';
```

或者在启动时设置环境变量：
```bash
USE_CLAUDE_CODE=true ./start-electron.sh
```

### 优点：
- ✅ **不需要 API Key**
- ✅ **使用你已有的 Claude Code 订阅**
- ✅ **不受公司网络限制**

### 缺点：
- ⚠️ 需要 Claude Code CLI 在后台运行
- ⚠️ 可能稍慢一些（因为是交互式调用）

---

## 方案 3：询问 IT 部门获取正确配置 📧

联系公司 IT 或 AI 平台负责人，询问：

1. **Claude API 的代理地址是什么？**
   - 格式类似：`https://api-proxy.company.com/anthropic/v1`

2. **API Key 的格式是什么？**
   - 标准 Claude Key：`sk-ant-api03-xxxxx`
   - 或公司自定义格式

3. **是否需要额外的认证头？**
   - 比如 `Authorization: Bearer xxx`
   - 或其他自定义 header

---

## 方案 4：暂时使用模拟数据测试 UI 🎨

如果暂时无法连接 AI，可以先测试界面功能：

修改 `backend/src/server.ts`，直接返回固定术语：

```typescript
async function generateDesignTerminologies(imagePath: string) {
  // 模拟数据，用于测试
  return [
    { zh: '极简主义', en: 'Minimalism' },
    { zh: '现代感', en: 'Modern' },
    { zh: '渐变色', en: 'Gradient' },
    { zh: '几何形状', en: 'Geometric' },
    { zh: '温暖色调', en: 'Warm Tone' },
  ];
}
```

这样可以先测试应用的其他功能（上传、展示、管理等）。

---

## 推荐行动方案 🎯

**立即可用的方案：**

1. **尝试方案 2**（使用本地 Claude Code）
   ```bash
   mkdir -p ~/.aesthetic-moodboard
   echo '{"useClaudeCode":true}' > ~/.aesthetic-moodboard/config.json
   USE_CLAUDE_CODE=true npm run electron:dev
   ```

2. **同时联系 IT 部门**确认公司代理的正确配置

3. **如果都不行，先用方案 4** 测试其他功能

---

## 测试连接

创建测试脚本：
```bash
# 测试公司代理
curl -X POST https://your-proxy-url/v1/messages \
  -H "x-api-key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":100,"messages":[{"role":"user","content":"Hello"}]}'
```

---

需要我帮你实现哪个方案？或者你有公司代理的具体信息可以分享吗？
