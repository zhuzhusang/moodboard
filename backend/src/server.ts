import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { execSync } from 'child_process';
import Anthropic from '@anthropic-ai/sdk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 配置 CORS
app.use(cors());
app.use(express.json());

// 创建上传目录
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置 Multer（使用持久化目录）
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirPersistent);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  },
});

// 初始化 Claude API
// 支持公司代理：可以配置自定义 baseURL 和 API Key
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY || '',
  baseURL: process.env.CLAUDE_BASE_URL || undefined, // 如果有代理地址，在这里配置
});

// 数据存储目录（用户主目录）
const homeDir = process.env.HOME || process.env.USERPROFILE || '';
const dataDir = path.join(homeDir, '.aesthetic-moodboard', 'data');
const uploadDirPersistent = path.join(homeDir, '.aesthetic-moodboard', 'uploads');

// 确保数据目录存在
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadDirPersistent)) {
  fs.mkdirSync(uploadDirPersistent, { recursive: true });
}

// 数据文件路径
const dataFilePath = path.join(dataDir, 'moodboard-data.json');

// 初始化数据文件
if (!fs.existsSync(dataFilePath)) {
  fs.writeFileSync(dataFilePath, JSON.stringify({ weeks: {}, images: [] }, null, 2));
}

/**
 * 使用 Claude 生成设计术语（中英文）
 * 支持三种模式：
 * 1. 使用 Anthropic API（需要 API Key）
 * 2. 使用公司代理（需要代理地址和 API Key）
 * 3. 使用本地 Claude Code CLI（无需 API Key）
 */
async function generateDesignTerminologies(imagePath: string): Promise<{ zh: string; en: string }[]> {
  // 检查是否配置使用 Claude Code CLI
  const useClaudeCode = process.env.USE_CLAUDE_CODE === 'true';

  if (useClaudeCode) {
    return await generateWithClaudeCode(imagePath);
  } else {
    return await generateWithAPI(imagePath);
  }
}

/**
 * 使用本地 Claude Code CLI 分析图片
 */
async function generateWithClaudeCode(imagePath: string): Promise<{ zh: string; en: string }[]> {
  try {
    const prompt = `分析这张设计图片，提取 6-8 个具体、专业的设计术语。

重点关注：
1. 情绪氛围：平静、激动、温馨、神秘、梦幻等
2. 视觉风格：极简主义、蒸汽波、赛博朋克、孟菲斯等
3. 色彩特征：莫兰迪色、霓虹色、高饱和、渐变等
4. 构图技巧：对称、黄金分割、对角线等

要求：
- 避免笼统词（设计、视觉、美学）
- 只返回 JSON，不要其他文字

JSON 格式：
[{"zh": "宁静感", "en": "Serenity"}, {"zh": "极简主义", "en": "Minimalism"}]`;

    console.log('使用 Claude Code CLI 分析图片:', imagePath);

    // 正确的 Claude Code CLI 调用方式：echo prompt | claude --print imagePath
    const result = execSync(`echo '${prompt.replace(/'/g, "\\'")}' | claude --print "${imagePath}"`, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024,
      timeout: 120000,
      shell: '/bin/bash'
    });

    console.log('Claude 响应:', result.substring(0, 500));

    // 提取 JSON - 处理多种格式
    let jsonText = result.trim();

    // 移除 markdown 代码块，提取完整的 JSON
    if (jsonText.includes('```')) {
      const match = jsonText.match(/```(?:json)?\s*(\[\s*\{[\s\S]*?\}\s*\])\s*```/);
      if (match) {
        jsonText = match[1];
      }
    }

    // 如果没有代码块，尝试提取 JSON 数组
    if (!jsonText.startsWith('[')) {
      const match = jsonText.match(/(\[\s*\{[\s\S]*?\}\s*\])/);
      if (match) {
        jsonText = match[1];
      }
    }

    // 修复可能的 JSON 格式问题（Claude 有时返回不带引号的键名）
    jsonText = jsonText.replace(/\{zh:/g, '{"zh":').replace(/,\s*en:/g, ',"en":');

    console.log('提取的 JSON:', jsonText);

    const terminologies = JSON.parse(jsonText);

    if (!Array.isArray(terminologies)) {
      throw new Error('Invalid response format');
    }

    console.log('✓ 解析成功，获得', terminologies.length, '个术语');
    return terminologies.slice(0, 8);
  } catch (error) {
    console.error('Claude Code CLI error:', error);
    // 返回默认术语
    return [
      { zh: '设计', en: 'Design' },
      { zh: '视觉', en: 'Visual' },
      { zh: '美学', en: 'Aesthetic' }
    ];
  }
}

/**
 * 使用 Claude API 分析图片
 */
async function generateWithAPI(imagePath: string): Promise<{ zh: string; en: string }[]> {
  try {
    // 读取图片并转换为 base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    // 获取图片类型
    const ext = path.extname(imagePath).toLowerCase();
    const mediaTypeMap: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    const mediaType = mediaTypeMap[ext] || 'image/jpeg';

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType as any,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: `分析这张设计图片，提取 5-8 个相关的设计术语关键词。

请关注以下方面：
- 设计风格（如：极简主义 Minimalism、扁平化 Flat Design、拟物化 Skeuomorphism）
- 配色方案（如：单色 Monochrome、互补色 Complementary、渐变 Gradient）
- 排版布局（如：网格系统 Grid System、黄金比例 Golden Ratio、留白 White Space）
- 视觉元素（如：几何形状 Geometric、插画 Illustration、图标 Icon）
- 情感氛围（如：温暖 Warm、优雅 Elegant、专业 Professional）

要求：
1. 返回 JSON 格式
2. 每个术语包含中文和英文
3. 5-8 个术语
4. 严格按照以下格式返回（不要添加任何其他文字）：

[
  {"zh": "极简主义", "en": "Minimalism"},
  {"zh": "渐变色", "en": "Gradient"},
  {"zh": "现代感", "en": "Modern"}
]`
            }
          ],
        },
      ],
    });

    // 解析 Claude 的响应
    const textContent = response.content.find((block: any) => block.type === 'text');
    if (!textContent) {
      throw new Error('No text response from Claude');
    }

    const text = (textContent as any).text;

    // 提取 JSON（处理可能的 markdown 代码块）
    let jsonText = text.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```\n?$/g, '');
    }

    const terminologies = JSON.parse(jsonText);

    // 验证格式
    if (!Array.isArray(terminologies)) {
      throw new Error('Invalid response format');
    }

    return terminologies.slice(0, 8);
  } catch (error) {
    console.error('Claude API error:', error);
    // 返回默认术语
    return [
      { zh: '设计', en: 'Design' },
      { zh: '视觉', en: 'Visual' },
      { zh: '美学', en: 'Aesthetic' }
    ];
  }
}

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 只上传图片（快速，不分析）
app.post('/api/upload-only', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageId = req.body.imageId;
    const imageUrl = `/uploads/${req.file.filename}`;

    console.log(`✓ 图片上传成功: ${req.file.filename}`);

    res.json({
      success: true,
      imageId,
      imageUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// 分析图片（慢，单独调用）
app.post('/api/analyze', async (req, res) => {
  try {
    const { imageId, filename } = req.body;

    if (!filename) {
      return res.status(400).json({ error: 'No filename provided' });
    }

    const imagePath = path.join(uploadDirPersistent, filename);

    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: 'Image file not found' });
    }

    console.log(`开始 AI 分析: ${filename}`);

    // 生成设计术语
    const terminologies = await generateDesignTerminologies(imagePath);

    console.log(`✓ AI 分析完成: ${terminologies.length} 个术语`);

    // 保存到数据文件
    const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));
    data.images.push({
      id: imageId,
      filename,
      uploadedAt: new Date().toISOString(),
      terminologies,
    });
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));

    res.json({
      success: true,
      imageId,
      terminologies,
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

// 保留旧接口兼容（上传并分析）
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageId = req.body.imageId;
    const imagePath = req.file.path;
    const imageUrl = `/uploads/${req.file.filename}`;

    // 生成设计术语
    const terminologies = await generateDesignTerminologies(imagePath);

    // 保存到数据文件
    const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));
    data.images.push({
      id: imageId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      uploadedAt: new Date().toISOString(),
      terminologies,
    });
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));

    res.json({
      success: true,
      imageId,
      imageUrl,
      terminologies,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// 静态文件服务
app.use('/uploads', express.static(uploadDirPersistent));

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Data directory: ${dataDir}`);
  console.log(`Upload directory: ${uploadDirPersistent}`);
});
