#!/usr/bin/env node

/**
 * 使用本地 Claude Code 来分析图片
 * 不需要 API Key，直接调用 Claude Code CLI
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const imagePath = process.argv[2];

if (!imagePath) {
  console.log('用法: node analyze-image.js <图片路径>');
  process.exit(1);
}

if (!fs.existsSync(imagePath)) {
  console.error('错误: 图片文件不存在');
  process.exit(1);
}

// 构建 prompt
const prompt = `分析这张设计图片，提取 5-8 个相关的设计术语关键词。

请关注以下方面：
- 设计风格（如：极简主义 Minimalism、扁平化 Flat Design）
- 配色方案（如：单色 Monochrome、互补色 Complementary）
- 排版布局（如：网格系统 Grid System、黄金比例 Golden Ratio）
- 视觉元素（如：几何形状 Geometric、插画 Illustration）
- 情感氛围（如：温暖 Warm、优雅 Elegant）

严格按照以下 JSON 格式返回（不要添加任何其他文字）：

[
  {"zh": "极简主义", "en": "Minimalism"},
  {"zh": "渐变色", "en": "Gradient"}
]`;

console.log('正在使用 Claude Code 分析图片...');

try {
  // 调用 Claude Code CLI
  const result = execSync(`claude "${prompt}" --image "${imagePath}"`, {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024
  });

  console.log('\n分析结果:');
  console.log(result);
} catch (error) {
  console.error('分析失败:', error.message);
  process.exit(1);
}
