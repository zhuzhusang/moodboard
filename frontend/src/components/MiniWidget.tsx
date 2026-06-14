import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Maximize2, X, Image, Loader2 } from 'lucide-react';
import { initializeImages, uploadAndAnalyzeImage } from '../lib/dataService';
import type { ImageCard } from '../types';

interface MiniWidgetProps {
  onOpenFull: () => void;
}

export function MiniWidget({ onOpenFull }: MiniWidgetProps) {
  const [images, setImages] = useState<ImageCard[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 加载最近的图片
  useEffect(() => {
    const savedImages = localStorage.getItem('moodboard-images');
    if (savedImages) {
      try {
        const parsed = JSON.parse(savedImages);
        initializeImages(parsed).then(initialized => {
          setImages(initialized.slice(0, 4)); // 只显示最近 4 张
        });
      } catch (e) {
        console.error('Failed to load images:', e);
      }
    }
  }, []);

  // 拖拽处理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    if (files.length === 0) return;

    setIsUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        const finalImageCard = await uploadAndAnalyzeImage(
          file,
          1, // default weekNumber
          2026, // default year
          0, // default dayOfWeek
          (initialImg) => {
            // 立即添加本地预览
            setImages(prev => [initialImg, ...prev].slice(0, 4));
          }
        );

        // 替换为包含 AI 分析标签和最终 URL 的完整图片卡片
        setImages(prev => prev.map(img =>
          img.id === finalImageCard.id ? finalImageCard : img
        ).slice(0, 4));

        // 保存到 localStorage
        const savedImages = JSON.parse(localStorage.getItem('moodboard-images') || '[]');
        const existsIdx = savedImages.findIndex((img: ImageCard) => img.id === finalImageCard.id);
        if (existsIdx !== -1) {
          savedImages[existsIdx] = finalImageCard;
        } else {
          savedImages.unshift(finalImageCard);
        }
        localStorage.setItem('moodboard-images', JSON.stringify(savedImages));

      } catch (error) {
        console.error('Upload failed:', error);
      }
    }

    setIsUploading(false);
  };

  const handleClose = () => {
    // 通知 Electron 隐藏窗口
    if (window.electronAPI?.closeMiniWindow) {
      window.electronAPI.closeMiniWindow();
    }
  };

  return (
    <div
      className="w-full h-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-amber-200/50 overflow-hidden flex flex-col"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-amber-100 dark:border-zinc-700">
        <span className="text-xs font-medium text-amber-800 dark:text-amber-200">
          Moodboard
        </span>
        <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <button
            onClick={onOpenFull}
            className="p-1 hover:bg-amber-100 dark:hover:bg-zinc-700 rounded transition-colors"
            title="打开完整界面"
          >
            <Maximize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          </button>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
            title="隐藏"
          >
            <X className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* 图片预览区 */}
      <div className="flex-1 p-2 overflow-hidden" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <AnimatePresence>
          {isDragging ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex items-center justify-center border-2 border-dashed border-amber-400 rounded-xl bg-amber-50/50"
            >
              <div className="text-center">
                <Plus className="w-8 h-8 text-amber-500 mx-auto mb-1" />
                <p className="text-xs text-amber-600">松开上传</p>
              </div>
            </motion.div>
          ) : isUploading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full h-full flex items-center justify-center"
            >
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </motion.div>
          ) : images.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5 h-full">
              {images.slice(0, 4).map((image, idx) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 shadow-sm"
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  {image.terminologies.length > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-1">
                      <p className="text-[9px] text-white truncate">
                        {image.terminologies[0]?.zh}
                      </p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <Image className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-xs">拖拽图片到这里</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* 底部操作栏 */}
      <div className="px-3 py-2 border-t border-amber-100 dark:border-zinc-700" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          添加图片
        </button>
      </div>
    </div>
  );
}
