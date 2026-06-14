import type { Terminology } from '../types';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      } else {
        reject(new Error('Failed to convert blob to base64'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function analyzeImageWithGemini(apiKey: string, imageBlob: Blob): Promise<Terminology[]> {
  try {
    const base64Data = await blobToBase64(imageBlob);
    const mimeType = imageBlob.type || 'image/jpeg';

    const prompt = `分析这张设计图片，提取 6-8 个具体、专业的设计术语。

重点关注：
1. 情绪氛围：平静、温馨、神秘、复古、未来感、梦幻等
2. 视觉风格：极简主义、蒸汽波、赛博朋克、孟菲斯、包豪斯、新中式等
3. 色彩特征：莫兰迪色、马卡龙色、高饱和、双色渐变、暗色调等
4. 构图排版：对称、黄金比例、留白、对角线、对比、层次等

要求：
- 避免过于笼统的词（例如"设计"、"视觉"、"艺术"）
- 只返回一个 JSON 数组，包含对象的 zh (中文) 和 en (英文) 属性。
- 示例：[{"zh": "宁静感", "en": "Serenity"}, {"zh": "极简主义", "en": "Minimalism"}]`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errText}`);
    }

    const resData = await response.json();
    const text = resData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('Empty response from Gemini API');
    }

    const terminologies = JSON.parse(text.trim()) as Terminology[];
    if (!Array.isArray(terminologies)) {
      throw new Error('Response is not a valid JSON array');
    }

    return terminologies.slice(0, 8);
  } catch (error) {
    console.error('Error analyzing image with Gemini:', error);
    // Return default keywords in case of failure
    return [
      { zh: '极简风格', en: 'Minimalist Style' },
      { zh: '温暖色调', en: 'Warm Palette' },
      { zh: '手账排版', en: 'Journal Layout' },
    ];
  }
}
