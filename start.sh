#!/bin/bash

echo "🚀 启动 Aesthetic Moodboard 应用..."
echo ""

# 检查是否配置了 API Key
if [ ! -f backend/.env ]; then
    echo "⚠️  警告：未找到 backend/.env 文件"
    echo "   请先配置 Gemini API Key："
    echo "   1. cd backend"
    echo "   2. cp .env.example .env"
    echo "   3. 编辑 .env 文件添加 GEMINI_API_KEY"
    echo ""
    read -p "是否继续启动？(y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 检查端口是否被占用
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  端口 5173 已被占用"
    echo "   尝试关闭占用进程..."
    lsof -ti:5173 | xargs kill -9 2>/dev/null
fi

if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  端口 3001 已被占用"
    echo "   尝试关闭占用进程..."
    lsof -ti:3001 | xargs kill -9 2>/dev/null
fi

echo "📦 启动后端服务器..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo "✅ 后端已启动 (PID: $BACKEND_PID)"
echo "📦 启动前端开发服务器..."

cd frontend
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo "✅ 前端已启动 (PID: $FRONTEND_PID)"
echo ""
echo "🎉 应用启动成功！"
echo ""
echo "访问地址："
echo "  🌐 前端: http://localhost:5173"
echo "  🔧 后端: http://localhost:3001"
echo ""
echo "查看日志："
echo "  tail -f logs/frontend.log"
echo "  tail -f logs/backend.log"
echo ""
echo "停止应用："
echo "  ./stop.sh"
echo "  或手动: kill $FRONTEND_PID $BACKEND_PID"
echo ""
echo "保存 PID 到文件..."
mkdir -p logs
echo $FRONTEND_PID > logs/frontend.pid
echo $BACKEND_PID > logs/backend.pid

echo ""
echo "按 Ctrl+C 不会停止后台服务，请使用 ./stop.sh 停止"
