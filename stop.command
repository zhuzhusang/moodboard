#!/bin/bash

# 停止 Aesthetic Moodboard 服务

echo "停止服务..."

# 停止后端
pkill -f "tsx.*server.ts" 2>/dev/null
pkill -f "node.*server" 2>/dev/null

# 停止前端
pkill -f "vite" 2>/dev/null

echo "✓ 服务已停止"
