import { saveImageBlob, loadImageBlob, deleteImageBlob, initDb } from './indexedDb';
import type { ImageCard, Terminology } from '../types';
import { generateRandomDecoration } from './utils';

const MODE_KEY = 'moodboard-mode';
const BACKEND_URL = 'http://localhost:3001';

export type AppMode = 'server' | 'standalone';

// Cache to check if server is reachable
let isServerOnlineCache: boolean | null = null;

export async function checkServerHealth(): Promise<boolean> {
  if (isServerOnlineCache !== null) return isServerOnlineCache;

  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 1000); // 1s timeout
    const response = await fetch(`${BACKEND_URL}/api/health`, { signal: controller.signal });
    clearTimeout(id);
    isServerOnlineCache = response.ok;
    return response.ok;
  } catch (error) {
    isServerOnlineCache = false;
    return false;
  }
}

export function getAppMode(): AppMode {
  const savedMode = localStorage.getItem(MODE_KEY) as AppMode | null;
  if (savedMode) return savedMode;
  
  // If not configured, default to standalone mode if we are not running on localhost
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return 'standalone';
    }
  }
  return 'server';
}

export function setAppMode(mode: AppMode): void {
  localStorage.setItem(MODE_KEY, mode);
  // Reset cache when manually changing modes
  if (mode === 'server') {
    isServerOnlineCache = null;
  }
}

// Map to hold in-memory Object URLs for Standalone Mode Blobs
const blobUrlCache = new Map<string, string>();

/**
 * Initializes and prepares image cards.
 * If in standalone mode (or if the image card uses a local IndexedDB reference),
 * it loads the Blob from IndexedDB and creates a fresh object URL.
 */
export async function initializeImages(savedImages: ImageCard[]): Promise<ImageCard[]> {
  const mode = getAppMode();
  const initialized: ImageCard[] = [];

  for (const img of savedImages) {
    // If standalone or image starts with blob or local placeholder
    if (mode === 'standalone' || img.imageUrl.startsWith('blob:') || img.imageUrl.startsWith('local://')) {
      try {
        const cachedUrl = blobUrlCache.get(img.id);
        if (cachedUrl) {
          initialized.push({ ...img, imageUrl: cachedUrl });
          continue;
        }

        const blob = await loadImageBlob(img.id);
        if (blob) {
          const newUrl = URL.createObjectURL(blob);
          blobUrlCache.set(img.id, newUrl);
          initialized.push({ ...img, imageUrl: newUrl });
        } else {
          // If Blob is not in IndexedDB but it's an online URL, fallback to it
          if (img.imageUrl.startsWith('http')) {
            initialized.push(img);
          } else {
            // Placeholder for missing local image
            initialized.push({
              ...img,
              imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23eee" width="400" height="300"/%3E%3Ctext fill="%23aaa" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3E图片未找到 (IndexedDB)%3C/text%3E%3C/svg%3E'
            });
          }
        }
      } catch (error) {
        console.error(`Error loading blob for image ${img.id}:`, error);
        initialized.push(img);
      }
    } else {
      initialized.push(img);
    }
  }

  return initialized;
}

/**
 * Handles image file upload and AI analysis, returning a complete ImageCard.
 */
export async function uploadAndAnalyzeImage(
  file: File,
  weekNumber: number,
  year: number,
  dayOfWeek: number,
  onImageCreated: (image: ImageCard) => void
): Promise<ImageCard> {
  const mode = getAppMode();
  const imageId = `${Date.now()}-${Math.random()}`;
  const localUrl = URL.createObjectURL(file);
  blobUrlCache.set(imageId, localUrl);

  const initialImage: ImageCard = {
    id: imageId,
    imageUrl: localUrl,
    terminologies: [],
    weekNumber,
    year,
    dayOfWeek,
    uploadedAt: new Date().toISOString(),
    decoration: generateRandomDecoration(),
  };

  // Callback to display the card immediately in the UI with the local blob URL
  onImageCreated(initialImage);

  if (mode === 'server') {
    const isOnline = await checkServerHealth();
    if (!isOnline) {
      console.warn('Server offline, falling back to standalone processing for this image.');
      return await processStandalone(file, initialImage);
    }

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('imageId', imageId);

      // 1. Upload file
      const uploadRes = await fetch(`${BACKEND_URL}/api/upload-only`, {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) throw new Error('Server upload failed');
      const uploadData = await uploadRes.json();
      const serverUrl = `${BACKEND_URL}${uploadData.imageUrl}`;
      
      // Update cache and image URL
      blobUrlCache.set(imageId, serverUrl);
      
      // 2. Perform server AI analysis
      const analyzeRes = await fetch(`${BACKEND_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageId, filename: uploadData.filename }),
      });

      let terminologies: Terminology[] = [];
      if (analyzeRes.ok) {
        const analyzeData = await analyzeRes.json();
        terminologies = analyzeData.terminologies || [];
      }

      return {
        ...initialImage,
        imageUrl: serverUrl,
        terminologies,
      };
    } catch (error) {
      console.error('Server upload/analysis failed:', error);
      // Fallback to standalone processing
      return await processStandalone(file, initialImage);
    }
  } else {
    return await processStandalone(file, initialImage);
  }
}

const MOCK_CATEGORIES = {
  emotions: [
    { zh: '宁静感', en: 'Serenity' },
    { zh: '温馨氛围', en: 'Warm Vibe' },
    { zh: '未来感', en: 'Futuristic' },
    { zh: '复古情怀', en: 'Retro Vibe' },
    { zh: '神秘感', en: 'Mystery' },
    { zh: '梦幻色彩', en: 'Dreamy' },
    { zh: '高级质感', en: 'Premium Texture' }
  ],
  styles: [
    { zh: '极简主义', en: 'Minimalism' },
    { zh: '蒸汽波风格', en: 'Vaporwave Style' },
    { zh: '赛博朋克', en: 'Cyberpunk' },
    { zh: '孟菲斯风格', en: 'Memphis Style' },
    { zh: '包豪斯美学', en: 'Bauhaus Aesthetic' },
    { zh: '扁平化设计', en: 'Flat Design' },
    { zh: '拟物化风格', en: 'Skeuomorphism' },
    { zh: '现代主义', en: 'Modernism' }
  ],
  colors: [
    { zh: '莫兰迪色系', en: 'Morandi Colors' },
    { zh: '渐变配色', en: 'Gradient Palette' },
    { zh: '马卡龙色系', en: 'Macaron Colors' },
    { zh: '高饱和霓虹', en: 'Vibrant Neon' },
    { zh: '暗色调美学', en: 'Dark Aesthetic' },
    { zh: '低饱和度', en: 'Low Saturation' }
  ],
  compositions: [
    { zh: '留白艺术', en: 'White Space Art' },
    { zh: '黄金分割比例', en: 'Golden Ratio' },
    { zh: '网格排版', en: 'Grid Layout' },
    { zh: '对角线构图', en: 'Diagonal Composition' },
    { zh: '视觉层次感', en: 'Visual Hierarchy' },
    { zh: '对称美学', en: 'Symmetrical Beauty' }
  ]
};

function generateStandaloneTerms(): Terminology[] {
  const terms: Terminology[] = [];
  const keys = Object.keys(MOCK_CATEGORIES) as Array<keyof typeof MOCK_CATEGORIES>;
  
  // Pick one from each category
  keys.forEach(cat => {
    const list = MOCK_CATEGORIES[cat];
    const randomItem = list[Math.floor(Math.random() * list.length)];
    terms.push(randomItem);
  });
  
  // Randomly pick 1-2 more from any category to make the count variable (5-6 tags)
  const allLists = [...MOCK_CATEGORIES.emotions, ...MOCK_CATEGORIES.styles, ...MOCK_CATEGORIES.colors, ...MOCK_CATEGORIES.compositions];
  const existingZh = new Set(terms.map(t => t.zh));
  
  let attempts = 0;
  while (terms.length < 6 && attempts < 20) {
    attempts++;
    const randomItem = allLists[Math.floor(Math.random() * allLists.length)];
    if (!existingZh.has(randomItem.zh)) {
      terms.push(randomItem);
      existingZh.add(randomItem.zh);
    }
  }
  
  return terms;
}

async function processStandalone(file: File, image: ImageCard): Promise<ImageCard> {
  // 1. Store in IndexedDB
  await saveImageBlob(image.id, file);

  // 2. Generate local design terms
  const terminologies = generateStandaloneTerms();

  return {
    ...image,
    terminologies,
  };
}

/**
 * Handles image deletion from cache, local database, and state.
 */
export async function deleteImage(id: string): Promise<void> {
  // Revoke object URL
  const cachedUrl = blobUrlCache.get(id);
  if (cachedUrl && cachedUrl.startsWith('blob:')) {
    URL.revokeObjectURL(cachedUrl);
  }
  blobUrlCache.delete(id);

  // Delete from IndexedDB
  await deleteImageBlob(id);
}

/**
 * Helper to convert Blob to Base64
 */
function blobToBase64Async(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert blob to base64'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Helper to convert Base64 Data URL back to Blob
 */
function dataURLtoBlob(dataurl: string): Blob {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Exports all data (notes and image cards including image Blobs encoded in base64) to a single JSON string.
 */
export async function exportData(images: ImageCard[], notes: string): Promise<string> {
  const exportedImages = [];

  for (const img of images) {
    let base64Data = '';
    try {
      // 1. Try to load from IndexedDB
      let blob = await loadImageBlob(img.id);
      
      // 2. If not in DB but it's a server URL, we can fetch it (if CORS allows)
      if (!blob && img.imageUrl.startsWith('http')) {
        try {
          const response = await fetch(img.imageUrl);
          blob = await response.blob();
        } catch (e) {
          console.warn(`Could not fetch online image for export: ${img.imageUrl}`, e);
        }
      }

      if (blob) {
        base64Data = await blobToBase64Async(blob);
      }
    } catch (e) {
      console.error(`Failed to export image data for card ${img.id}:`, e);
    }

    exportedImages.push({
      ...img,
      // Clear out object URLs, we will recreate them on import
      imageUrl: base64Data ? '' : img.imageUrl,
      base64Data, 
    });
  }

  const exportPayload = {
    version: 1,
    notes,
    images: exportedImages,
    exportedAt: new Date().toISOString()
  };

  return JSON.stringify(exportPayload, null, 2);
}

/**
 * Imports exported JSON data, saving images to IndexedDB and returning the state.
 */
export async function importData(jsonDataStr: string): Promise<{ images: ImageCard[]; notes: string }> {
  const payload = JSON.parse(jsonDataStr);
  if (!payload || payload.version !== 1) {
    throw new Error('Invalid or unsupported backup file version');
  }

  const importedImages: ImageCard[] = [];
  const notes = payload.notes || '';

  // Ensure DB is initialized
  await initDb();

  for (const img of payload.images) {
    const { base64Data, ...cardData } = img;
    
    if (base64Data) {
      try {
        const blob = dataURLtoBlob(base64Data);
        // Save image to IndexedDB
        await saveImageBlob(cardData.id, blob);
        
        // Generate in-memory Object URL
        const localUrl = URL.createObjectURL(blob);
        blobUrlCache.set(cardData.id, localUrl);
        
        importedImages.push({
          ...cardData,
          imageUrl: localUrl
        });
      } catch (e) {
        console.error(`Failed to restore image Blob for card ${cardData.id}:`, e);
        importedImages.push(cardData);
      }
    } else {
      importedImages.push(cardData);
    }
  }

  return {
    images: importedImages,
    notes
  };
}
