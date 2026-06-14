#!/usr/bin/env node

/**
 * 公司代理配置工具
 * 用于配置通过公司 proxy 访问 Claude API
 */

const fs = require('fs');
const path = require('path');

const homeDir = process.env.HOME || process.env.USERPROFILE || '';
const configDir = path.join(homeDir, '.aesthetic-moodboard');
const configPath = path.join(configDir, 'config.json');

console.log('\n🎨 Aesthetic Moodboard - 公司代理配置\n');

// 从命令行参数获取配置
const proxyUrl = process.argv[2];
const apiKey = process.argv[3];

if (!proxyUrl || !apiKey) {
  console.log('用法:');
  console.log('  node electron/configure-proxy.js <代理地址> <API-Key>\n');
  console.log('示例:');
  console.log('  node electron/configure-proxy.js https://your-company-proxy.com/v1 your-api-key-here\n');
  console.log('参数说明:');
  console.log('  <代理地址>: 公司 Claude API 代理地址');
  console.log('  <API-Key>:  公司提供的 API Key\n');
  process.exit(1);
}

// 确保配置目录存在
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
  console.log('✓ 创建配置目录:', configDir);
}

// 保存配置
const config = {
  claudeApiKey: apiKey.trim(),
  claudeBaseURL: proxyUrl.trim()
};

fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

console.log('✅ 代理配置成功！\n');
console.log('配置信息:');
console.log('  代理地址:', proxyUrl);
console.log('  API Key: ', apiKey.substring(0, 20) + '...');
console.log('  配置文件:', configPath);
console.log('\n现在可以启动应用了:');
console.log('  ./start-electron.sh\n');
