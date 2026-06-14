import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { PolaroidCard } from './PolaroidCard';
import { NotesArea } from './NotesArea';
import { SettingsModal } from './SettingsModal';
import {
  initializeImages,
  uploadAndAnalyzeImage,
  deleteImage,
  getAppMode,
  getGeminiApiKey,
} from '../lib/dataService';
import type { ImageCard, Terminology } from '../types';

interface WeekGridProps {
  weekInfo: {
    weekNumber: number;
    year: number;
    startDate: Date;
    endDate: Date;
  };
}

export function WeekGrid({ weekInfo }: WeekGridProps) {
  const [images, setImages] = useState<ImageCard[]>([]);
  const [notes, setNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [analyzingImages, setAnalyzingImages] = useState<Set<string>>(new Set()); // 正在分析的图片ID
  const localFileInputRef = useRef<HTMLInputElement>(null);

  // 监听顶部按钮的上传事件
  useEffect(() => {
    const handleOpenUpload = () => {
      localFileInputRef.current?.click();
    };
    window.addEventListener('openUpload', handleOpenUpload);
    return () => window.removeEventListener('openUpload', handleOpenUpload);
  }, []);

  // 监听顶部栏的设置按钮事件
  useEffect(() => {
    const handleOpenSettings = () => {
      setIsSettingsOpen(true);
    };
    window.addEventListener('openSettings', handleOpenSettings);
    return () => window.removeEventListener('openSettings', handleOpenSettings);
  }, []);

  // 从 localStorage 加载数据，并通过 dataService 初始化图片（例如加载 IndexedDB 中的 Blob URL）
  useEffect(() => {
    const savedImages = localStorage.getItem('moodboard-images');
    if (savedImages) {
      try {
        const parsedImages = JSON.parse(savedImages);
        initializeImages(parsedImages).then(initialized => {
          setImages(initialized);
          console.log('加载了', initialized.length, '张图片');
        });
      } catch (error) {
        console.error('加载图片数据失败:', error);
      }
    }

    const savedNotes = localStorage.getItem('moodboard-notes');
    if (savedNotes) {
      setNotes(savedNotes);
    }
  }, []);

  // 保存图片数据到 localStorage
  useEffect(() => {
    localStorage.setItem('moodboard-images', JSON.stringify(images));
    console.log('保存了', images.length, '张图片');
  }, [images]);

  // 保存笔记到 localStorage
  useEffect(() => {
    localStorage.setItem('moodboard-notes', notes);
  }, [notes]);

  // 过滤当前周 of 图片，按添加时间倒序（最新的在前）
  const currentWeekImages = images
    .filter(img => img.weekNumber === weekInfo.weekNumber && img.year === weekInfo.year)
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  // 全局拖拽监听
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      // 只有离开窗口时才取消拖拽状态
      if (e.clientX === 0 && e.clientY === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (e.dataTransfer?.files) {
        handleFileSelect(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [weekInfo]);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      let createdImageId = '';
      try {
        const finalImageCard = await uploadAndAnalyzeImage(
          file,
          weekInfo.weekNumber,
          weekInfo.year,
          0, // 默认为 0
          (initialImg) => {
            createdImageId = initialImg.id;
            setImages(prev => [initialImg, ...prev]);
            setAnalyzingImages(prev => new Set(prev).add(initialImg.id));
            console.log('图片已显示（本地）:', file.name);
          }
        );

        // 替换为包含 AI 分析标签和最终 URL 的完整图片卡片
        setImages(prev => prev.map(img =>
          img.id === finalImageCard.id ? finalImageCard : img
        ));

        // 如果在独立模式且没有配置 API key，弹出提示
        if (getAppMode() === 'standalone' && !getGeminiApiKey()) {
          alert('提示：您当前处于“浏览器独立模式”，但未配置 Gemini API Key，将使用默认标签。您可以在右上角设置中进行配置。');
        }

      } catch (error) {
        console.error('处理失败:', error);
      } finally {
        if (createdImageId) {
          setAnalyzingImages(prev => {
            const newSet = new Set(prev);
            newSet.delete(createdImageId);
            return newSet;
          });
        }
      }
    }
  };

  const handleTerminologyDelete = (imageId: string, terminology: Terminology) => {
    setImages(prev => prev.map(img => {
      if (img.id === imageId) {
        return {
          ...img,
          terminologies: img.terminologies.filter(t => t.zh !== terminology.zh)
        };
      }
      return img;
    }));
  };

  const handleImageDelete = async (imageId: string) => {
    await deleteImage(imageId);
    setImages(prev => prev.filter(img => img.id !== imageId));
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6">
      {/* 全屏拖拽提示 */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-amber-500/20 backdrop-blur-sm flex items-center justify-center pointer-events-none"
          >
            <div className="bg-white dark:bg-zinc-800 rounded-2xl p-8 shadow-2xl border-4 border-dashed border-amber-500">
              <Plus className="w-16 h-16 text-amber-500 mx-auto mb-4" />
              <p className="text-2xl font-bold text-journal-darkBrown dark:text-journal-beige text-center">
                释放鼠标上传图片
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 隐藏的文件输入 */}
      <input
        ref={localFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />

      {/* 图片网格 - 每行3个，从左到右，新的在最左 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-3 gap-6 pt-4"
      >
        {currentWeekImages.map((image, index) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <PolaroidCard
              image={image}
              isAnalyzing={analyzingImages.has(image.id)}
              onDelete={handleImageDelete}
              onTerminologyDelete={handleTerminologyDelete}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* 空状态提示 */}
      {currentWeekImages.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 text-journal-brown dark:text-journal-beige/60"
        >
          <Plus className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-xl font-medium mb-2">还没有图片</p>
          <p className="text-sm">点击顶部"添加图片"按钮或拖拽图片到页面</p>
        </motion.div>
      )}

      {/* 笔记区 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-12"
      >
        <NotesArea
          notes={notes}
          onNotesChange={setNotes}
        />
      </motion.div>

      {/* 系统设置弹窗 */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onDataImported={(importedImages, importedNotes) => {
          setImages(importedImages);
          setNotes(importedNotes);
        }}
        currentImages={images}
        currentNotes={notes}
      />
    </div>
  );
}
