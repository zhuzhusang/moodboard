#!/bin/bash

echo "🔍 检查 Aesthetic Moodboard 状态..."
echo ""

# 检查前端
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "✅ 前端正在运行 (http://localhost:5173)"
    FRONTEND_PID=$(lsof -ti:5173)
    echo "   PID: $FRONTEND_PID"
else
    echo "❌ 前端未运行"
fi

echo ""

# 检查后端
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "✅ 后端正在运行 (http://localhost:3001)"
    BACKEND_PID=$(lsof -ti:3001)
    echo "   PID: $BACKEND_PID"

    # 测试健康检查
    echo "   测试连接..."
    if curl -s http://localhost:3001/api/health > /dev/null; then
        echo "   ✅ API 响应正常"
    else
        echo "   ⚠️  API 无响应"
    fi
else
    echo "❌ 后端未运行"
fi

echo ""

# 检查 .env 配置
if [ -f backend/.env ]; then
    echo "✅ 环境配置文件存在"
    if grep -q "GEMINI_API_KEY=your_gemini_api_key_here" backend/.env; then
        echo "   ⚠️  请配置真实的 Gemini API Key"
    elif grep -q "GEMINI_API_KEY=" backend/.env; then
        echo "   ✅ Gemini API Key 已配置"
    else
        echo "   ⚠️  未找到 GEMINI_API_KEY 配置"
    fi
else
    echo "❌ 环境配置文件不存在 (backend/.env)"
    echo "   运行: cd backend && cp .env.example .env"
fi

echo ""

# 检查依赖
echo "📦 依赖检查..."
if [ -d "frontend/node_modules" ]; then
    echo "✅ 前端依赖已安装"
else
    echo "❌ 前端依赖未安装 (运行: cd frontend && npm install)"
fi

if [ -d "backend/node_modules" ]; then
    echo "✅ 后端依赖已安装"
else
    echo "❌ 后端依赖未安装 (运行: cd backend && npm install)"
fi

echo ""

# 检查日志
if [ -d "logs" ]; then
    echo "📝 最近日志："
    if [ -f "logs/frontend.log" ]; then
        echo "   前端: tail -f logs/frontend.log"
    fi
    if [ -f "logs/backend.log" ]; then
        echo "   后端: tail -f logs/backend.log"
    fi
fi
