#!/usr/bin/env node

/**
 * API Key 配置工具
 * 用于在桌面应用首次运行时配置 Claude API Key
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const homeDir = process.env.HOME || process.env.USERPROFILE || '';
const configDir = path.join(homeDir, '.aesthetic-moodboard');
const configPath = path.join(configDir, 'config.json');

// 确保配置目录存在
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
}

// 读取现有配置
function readConfig() {
  if (fs.existsSync(configPath)) {
    try {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    } catch (error) {
      return {};
    }
  }
  return {};
}

// 保存配置
function saveConfig(config) {
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

// 命令行交互
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function main() {
  console.log('\n🎨 Aesthetic Moodboard - 配置向导\n');

  const config = readConfig();

  if (config.claudeApiKey) {
    console.log('✓ 已找到现有的 Claude API Key');
    const update = await askQuestion('是否要更新 API Key? (y/N): ');
    if (update.toLowerCase() !== 'y') {
      console.log('\n配置未更改。');
      rl.close();
      return;
    }
  }

  console.log('\n请输入你的 Claude API Key:');
  console.log('(可以从 https://console.anthropic.com/ 获取)\n');

  const apiKey = await askQuestion('API Key: ');

  if (!apiKey || apiKey.trim().length === 0) {
    console.log('\n❌ API Key 不能为空！');
    rl.close();
    process.exit(1);
  }

  // 验证 API Key 格式
  if (!apiKey.startsWith('sk-ant-')) {
    console.log('\n⚠️  警告: API Key 格式似乎不正确（应该以 sk-ant- 开头）');
    const proceed = await askQuestion('是否仍要继续? (y/N): ');
    if (proceed.toLowerCase() !== 'y') {
      rl.close();
      process.exit(0);
    }
  }

  config.claudeApiKey = apiKey.trim();
  saveConfig(config);

  console.log('\n✓ 配置已保存到:', configPath);
  console.log('\n现在可以启动应用了！\n');

  rl.close();
}

main().catch((error) => {
  console.error('错误:', error);
  process.exit(1);
});
