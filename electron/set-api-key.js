#!/usr/bin/env node

/**
 * 非交互式 API Key 配置工具
 * 用法: node electron/set-api-key.js YOUR_API_KEY
 */

const fs = require('fs');
const path = require('path');

const homeDir = process.env.HOME || process.env.USERPROFILE || '';
const configDir = path.join(homeDir, '.aesthetic-moodboard');
const configPath = path.join(configDir, 'config.json');

// 从命令行参数获取 API Key
const apiKey = process.argv[2];

if (!apiKey) {
  console.error('\n❌ 错误: 请提供 API Key\n');
  console.log('用法:');
  console.log('  node electron/set-api-key.js YOUR_API_KEY\n');
  console.log('示例:');
  console.log('  node electron/set-api-key.js sk-ant-api03-xxxxx...\n');
  process.exit(1);
}

// 验证 API Key 格式
if (!apiKey.startsWith('sk-ant-')) {
  console.log('\n⚠️  警告: API Key 格式似乎不正确');
  console.log('   正确格式应该以 sk-ant- 开头\n');
}

// 确保配置目录存在
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
  console.log('✓ 创建配置目录:', configDir);
}

// 保存配置
const config = { claudeApiKey: apiKey.trim() };
fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

console.log('\n✅ API Key 配置成功！');
console.log('📁 配置文件:', configPath);
console.log('\n现在可以启动应用了:');
console.log('  ./start-electron.sh\n');
