#!/bin/bash

# Aesthetic Moodboard 启动脚本
# 双击此文件启动应用

cd "$(dirname "$0")"

# 颜色
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}🎨 启动 Aesthetic Moodboard...${NC}"

# 检查后端是否运行
if ! lsof -i :3001 >/dev/null 2>&1; then
    echo -e "${YELLOW}启动后端服务...${NC}"
    cd backend
    nohup npx tsx src/server.ts > /tmp/moodboard-backend.log 2>&1 &
    cd ..
    sleep 2
fi

# 检查前端是否运行
if ! lsof -i :5173 >/dev/null 2>&1; then
    echo -e "${YELLOW}启动前端服务...${NC}"
    cd frontend
    nohup npm run dev > /tmp/moodboard-frontend.log 2>&1 &
    cd ..
    sleep 3
fi

echo -e "${GREEN}✓ 服务已启动${NC}"
echo ""
echo "打开浏览器..."

# 打开浏览器
open "http://localhost:5173"

# 迷你模式（可选）
# open "http://localhost:5173?mode=mini"

echo ""
echo -e "${GREEN}🎉 Aesthetic Moodboard 已启动！${NC}"
echo ""
echo "主界面: http://localhost:5173"
echo "迷你模式: http://localhost:5173?mode=mini"
echo ""
echo "关闭此窗口不会停止服务。"
echo "要停止服务，运行: ./stop.command"
