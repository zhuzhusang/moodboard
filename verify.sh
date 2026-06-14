#!/bin/bash

echo "🧪 验证 Aesthetic Moodboard 应用..."
echo ""

# 测试前端
echo "1️⃣ 测试前端 (http://localhost:5173)"
if curl -s -f http://localhost:5173 > /dev/null; then
    echo "   ✅ 前端页面可访问"
else
    echo "   ❌ 前端页面无法访问"
    exit 1
fi

echo ""

# 测试后端健康检查
echo "2️⃣ 测试后端 API (http://localhost:3001)"
HEALTH_CHECK=$(curl -s http://localhost:3001/api/health)
if echo "$HEALTH_CHECK" | grep -q "ok"; then
    echo "   ✅ 后端 API 响应正常"
    echo "   响应: $HEALTH_CHECK"
else
    echo "   ❌ 后端 API 无响应"
    exit 1
fi

echo ""

# 检查关键依赖
echo "3️⃣ 检查前端关键依赖"
DEPS=("react" "tailwindcss" "framer-motion" "lucide-react" "date-fns")
cd frontend
for dep in "${DEPS[@]}"; do
    if [ -d "node_modules/$dep" ]; then
        echo "   ✅ $dep"
    else
        echo "   ❌ $dep (缺失)"
    fi
done
cd ..

echo ""

# 检查 Gemini API Key
echo "4️⃣ 检查 Gemini API 配置"
if [ -f backend/.env ]; then
    if grep -q "GEMINI_API_KEY=your_gemini_api_key_here" backend/.env; then
        echo "   ⚠️  使用示例 API Key - AI 功能不可用"
        echo "   👉 请配置真实的 Gemini API Key"
    elif grep -q "GEMINI_API_KEY=AIza" backend/.env; then
        echo "   ✅ Gemini API Key 已配置"
    else
        echo "   ⚠️  API Key 格式可能不正确"
    fi
else
    echo "   ❌ 配置文件不存在"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🎉 验证完成！"
echo ""
echo "📱 打开应用: http://localhost:5173"
echo ""
echo "💡 提示："
echo "   - 现在可以上传图片测试界面"
echo "   - AI 术语生成需要配置 Gemini API Key"
echo "   - 运行 ./stop.sh 停止应用"
echo ""
