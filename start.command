#!/bin/bash

# 快速启动脚本（改进版）

echo "🎨 Aesthetic Moodboard"

# 检查服务是否已运行
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ 服务已在运行"
    echo "   访问: http://localhost:5173"

    # 自动打开浏览器
    if command -v open > /dev/null 2>&1; then
        open http://localhost:5173
    elif command -v xdg-open > /dev/null 2>&1; then
        xdg-open http://localhost:5173
    fi
    exit 0
fi

cd /Users/I570449/aesthetic-moodboard

echo "🚀 启动服务..."

# 启动后端
cd backend
USE_CLAUDE_CODE=true npm run dev > /dev/null 2>&1 &
echo "   后端启动中..."
cd ..

# 等待后端启动
sleep 3

# 启动前端
cd frontend
npm run dev > /dev/null 2>&1 &
echo "   前端启动中..."
cd ..

# 等待服务就绪
sleep 5

echo ""
echo "✅ 启动完成！"
echo "   访问: http://localhost:5173"
echo ""
echo "💡 使用提示:"
echo "   - 拖拽图片到页面任意位置即可上传"
echo "   - 或点击右上角的 + 按钮选择文件"
echo "   - 左上角按钮可切换上一周/下一周"
echo ""
echo "🛑 停止服务: killall node"
echo ""

# 自动打开浏览器
if command -v open > /dev/null 2>&1; then
    open http://localhost:5173
elif command -v xdg-open > /dev/null 2>&1; then
    xdg-open http://localhost:5173
fi
