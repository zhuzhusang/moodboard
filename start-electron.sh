#!/bin/bash

# Aesthetic Moodboard - 一键启动脚本（Electron 桌面应用）

set -e

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🎨 Aesthetic Moodboard - Electron 桌面应用${NC}\n"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 错误: 未安装 Node.js${NC}"
    echo "请先安装 Node.js (https://nodejs.org/)"
    exit 1
fi

echo -e "${GREEN}✓ Node.js 版本: $(node --version)${NC}"

# 检查是否已安装依赖
if [ ! -d "node_modules" ] || [ ! -d "frontend/node_modules" ] || [ ! -d "backend/node_modules" ]; then
    echo -e "\n${YELLOW}⚙️  首次运行，正在安装依赖...${NC}"
    npm run install:all
    echo -e "${GREEN}✓ 依赖安装完成${NC}\n"
fi

# 检查 Claude API Key 配置
CONFIG_DIR="$HOME/.aesthetic-moodboard"
CONFIG_FILE="$CONFIG_DIR/config.json"

if [ ! -f "$CONFIG_FILE" ]; then
    echo -e "${YELLOW}⚙️  首次运行，需要配置 Claude API Key${NC}\n"
    node electron/configure.js
fi

# 启动 Electron 应用（开发模式）
echo -e "${BLUE}🚀 启动 Aesthetic Moodboard...${NC}\n"
npm run electron:dev
