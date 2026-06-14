#!/bin/bash

# 使用 Claude Code 模式启动应用
# 不需要额外的 Electron 依赖

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}🎨 Aesthetic Moodboard - Claude Code 模式${NC}\n"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}❌ 需要安装 Node.js${NC}"
    exit 1
fi

# 配置使用 Claude Code
mkdir -p ~/.aesthetic-moodboard
cat > ~/.aesthetic-moodboard/config.json << 'EOF'
{
  "useClaudeCode": true
}
EOF

echo -e "${GREEN}✓ 已配置使用 Claude Code CLI${NC}"

# 检查前后端依赖
if [ ! -d "frontend/node_modules" ]; then
    echo -e "\n${YELLOW}⚙️  安装前端依赖...${NC}"
    cd frontend && npm install && cd ..
fi

if [ ! -d "backend/node_modules" ]; then
    echo -e "\n${YELLOW}⚙️  安装后端依赖...${NC}"
    cd backend && npm install && cd ..
fi

echo -e "\n${GREEN}✓ 依赖安装完成${NC}"

# 设置环境变量使用 Claude Code
export USE_CLAUDE_CODE=true

echo -e "\n${BLUE}🚀 启动应用...${NC}"
echo -e "${YELLOW}提示: 图片分析将使用你的 Claude Code 订阅${NC}\n"

# 启动后端和前端
echo -e "后端: http://localhost:3001"
echo -e "前端: http://localhost:5173\n"

# 使用 trap 确保清理
trap "echo ''; echo '停止服务...'; killall node 2>/dev/null; exit" INT TERM

# 启动后端（后台）
cd backend
USE_CLAUDE_CODE=true npm run dev &
BACKEND_PID=$!
cd ..

# 等待后端启动
sleep 3

# 启动前端（前台）
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo -e "${GREEN}✓ 应用已启动！${NC}"
echo -e "   打开浏览器访问: ${BLUE}http://localhost:5173${NC}\n"

# 等待进程
wait $FRONTEND_PID $BACKEND_PID
