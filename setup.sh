#!/bin/bash

echo "🎨 设置 Aesthetic Moodboard 项目..."
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null
then
    echo "❌ 未找到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"
echo ""

# 安装根目录依赖
echo "📦 安装根目录依赖..."
npm install

# 安装前端依赖
echo "📦 安装前端依赖..."
cd frontend
npm install
cd ..

# 安装后端依赖
echo "📦 安装后端依赖..."
cd backend
npm install

# 创建 .env 文件
if [ ! -f .env ]; then
    echo "📝 创建 .env 文件..."
    cp .env.example .env
    echo ""
    echo "⚠️  请编辑 backend/.env 文件，添加你的 Gemini API Key"
    echo "   获取 API Key: https://makersuite.google.com/app/apikey"
else
    echo "✅ .env 文件已存在"
fi

cd ..

echo ""
echo "✨ 设置完成！"
echo ""
echo "下一步："
echo "1. 编辑 backend/.env 文件，添加 GEMINI_API_KEY"
echo "2. 运行 'npm run dev' 启动应用"
echo ""
