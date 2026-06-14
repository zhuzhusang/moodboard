#!/bin/bash

# Aesthetic Moodboard 应用启动脚本
# 此脚本将在后台启动前后端服务

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$SCRIPT_DIR"

# 日志目录
LOG_DIR="$HOME/.aesthetic-moodboard/logs"
mkdir -p "$LOG_DIR"

# PID 文件
FRONTEND_PID_FILE="$LOG_DIR/frontend.pid"
BACKEND_PID_FILE="$LOG_DIR/backend.pid"

# 检查是否已经运行
if [ -f "$FRONTEND_PID_FILE" ] && kill -0 $(cat "$FRONTEND_PID_FILE") 2>/dev/null; then
    echo "应用已经在运行中"
    # 打开浏览器
    open "http://localhost:5173"
    exit 0
fi

# 启动后端
cd "$APP_DIR/backend"
npm run dev > "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$BACKEND_PID_FILE"

# 等待后端启动
sleep 3

# 启动前端
cd "$APP_DIR/frontend"
npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$FRONTEND_PID_FILE"

# 等待前端启动
sleep 5

# 自动打开浏览器
open "http://localhost:5173"

echo "Aesthetic Moodboard 已启动"
echo "前端: http://localhost:5173"
echo "后端: http://localhost:3001"
echo ""
echo "数据存储位置: ~/.aesthetic-moodboard/"
echo "日志位置: $LOG_DIR"
