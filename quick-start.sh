#!/bin/bash

# 一键启动 Aesthetic Moodboard

cd /Users/I570449/aesthetic-moodboard

# 检查服务是否已在运行
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✓ 应用已在运行"
    echo "  访问: http://localhost:5173"
    open http://localhost:5173
    exit 0
fi

echo "🚀 启动 Aesthetic Moodboard..."

# 启动后端
cd backend
USE_CLAUDE_CODE=true npm run dev > /dev/null 2>&1 &
cd ..

# 等待后端启动
sleep 3

# 启动前端
cd frontend
npm run dev > /dev/null 2>&1 &
cd ..

# 等待服务启动
sleep 5

echo "✅ 应用已启动！"
echo "   访问: http://localhost:5173"

# 自动打开浏览器
open http://localhost:5173
