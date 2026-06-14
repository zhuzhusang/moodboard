#!/bin/bash

# 测试脚本 - 验证所有功能是否正常

echo "🧪 测试 Aesthetic Moodboard"
echo ""

# 1. 检查服务状态
echo "1️⃣ 检查服务状态..."
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "   ✅ 后端运行正常"
else
    echo "   ❌ 后端未运行"
    echo "   运行: ./start.command"
    exit 1
fi

if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo "   ✅ 前端运行正常"
else
    echo "   ❌ 前端未运行"
    exit 1
fi

# 2. 检查上传目录
echo ""
echo "2️⃣ 检查存储目录..."
if [ -d "$HOME/.aesthetic-moodboard/uploads" ]; then
    COUNT=$(ls -1 "$HOME/.aesthetic-moodboard/uploads" 2>/dev/null | wc -l)
    echo "   ✅ 上传目录存在"
    echo "   📁 已有 $COUNT 张图片"
else
    echo "   ❌ 上传目录不存在"
fi

# 3. 检查配置
echo ""
echo "3️⃣ 检查配置..."
if [ -f "$HOME/.aesthetic-moodboard/config.json" ]; then
    echo "   ✅ 配置文件存在"
    cat "$HOME/.aesthetic-moodboard/config.json"
else
    echo "   ⚠️  未找到配置文件"
fi

# 4. 测试 Claude CLI
echo ""
echo "4️⃣ 测试 Claude CLI..."
if command -v claude > /dev/null 2>&1; then
    echo "   ✅ Claude CLI 可用"
else
    echo "   ❌ Claude CLI 未安装或不在 PATH 中"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 测试步骤："
echo ""
echo "1. 打开浏览器: http://localhost:5173"
echo "2. 拖拽一张图片到页面上"
echo "3. 等待 5-10 秒（AI 分析需要时间）"
echo "4. 检查是否生成了专业术语（不是默认值）"
echo "5. 刷新页面，检查图片是否还在"
echo ""
echo "✅ 如果都正常，说明一切就绪！"
echo "❌ 如果有问题，查看后端日志:"
echo "   tail -f /private/tmp/claude-*/tasks/*.output"
echo ""
