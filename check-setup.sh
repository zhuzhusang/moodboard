#!/bin/bash

# 简化的启动脚本 - 仅用于测试 Electron 配置

echo "🔍 检查项目状态..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未安装 Node.js"
    exit 1
fi

echo "✓ Node.js 版本: $(node --version)"

# 检查 electron 模块
if [ ! -d "node_modules/electron" ]; then
    echo "⚙️  安装 Electron 依赖..."
    npm install
fi

# 检查前后端依赖
if [ ! -d "frontend/node_modules" ]; then
    echo "⚙️  安装前端依赖..."
    cd frontend && npm install && cd ..
fi

if [ ! -d "backend/node_modules" ]; then
    echo "⚙️  安装后端依赖..."
    cd backend && npm install && cd ..
fi

echo ""
echo "✅ 项目配置完成！"
echo ""
echo "接下来："
echo "1. 配置 API Key: node electron/configure.js"
echo "2. 启动应用: ./start-electron.sh"
echo ""
