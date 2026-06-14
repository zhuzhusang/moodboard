import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Upload } from 'lucide-react';
import { cn, generateId, generateRandomDecoration } from '../lib/utils';
import type { ImageCard, Terminology } from '../types';
import { PolaroidCard } from './PolaroidCard';

interface DayCellProps {
  date: Date;
  dayOfWeek: number;
  images: ImageCard[];
  weekNumber: number;
  year: number;
  isWeekend?: boolean;
  onImageUpload: (dayOfWeek: number, image: ImageCard) => void;
  onImageDelete: (imageId: string) => void;
  onTerminologyDelete: (imageId: string, terminology: Terminology) => void;
  onTerminologyUpdate: (imageId: string, terminologies: Terminology[]) => void;
}

export function DayCell({
  date,
  dayOfWeek,
  images,
  weekNumber,
  year,
  isWeekend = false,
  onImageUpload,
  onImageDelete,
  onTerminologyDelete,
  onTerminologyUpdate,
}: DayCellProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const dayLabel = isWeekend ? '周末' : format(date, 'EEEE', { locale: zhCN });

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;

      try {
        // 创建本地预览 URL
        const url = URL.createObjectURL(file);

        // 创建新的图片卡片
        const newImage: ImageCard = {
          id: generateId(),
          imageUrl: url,
          uploadedAt: new Date().toISOString(),
          dayOfWeek,
          weekNumber,
          year,
          terminologies: [], // 初始为空，等待 AI 生成
          decoration: generateRandomDecoration(),
        };

        onImageUpload(dayOfWeek, newImage);

        // 调用后端 API 上传图片并生成术语
        const formData = new FormData();
        formData.append('image', file);
        formData.append('imageId', newImage.id);

        fetch('http://localhost:3001/api/upload', {
          method: 'POST',
          body: formData,
        })
          .then(res => res.json())
          .then(data => {
            // 更新术语
            if (data.success && data.terminologies) {
              onTerminologyUpdate(newImage.id, data.terminologies);
            }
          })
          .catch(err => console.error('Upload error:', err));

      } catch (error) {
        console.error('Error processing image:', error);
      }
    }

    setIsUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div
      className={cn(
        "relative bg-white/90 dark:bg-zinc-800/90 backdrop-blur-sm rounded-xl p-4 min-h-[400px] border-2 transition-all",
        isDragging
          ? "border-amber-400 bg-amber-50/50 dark:bg-amber-900/20"
          : "border-journal-brown/10 hover:border-journal-brown/30"
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {/* 日期标签 */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg handwritten text-journal-darkBrown dark:text-journal-beige">
          {dayLabel}
        </h3>
        <span className="text-xs text-journal-brown dark:text-journal-beige/60">
          {format(date, 'M/d')}
        </span>
      </div>

      {/* 图片网格 */}
      <div className="space-y-4 mb-4">
        <AnimatePresence mode="popLayout">
          {images.map((image) => (
            <PolaroidCard
              key={image.id}
              image={image}
              onDelete={onImageDelete}
              onTerminologyDelete={onTerminologyDelete}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 上传区域 */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className={cn(
          "w-full py-8 border-2 border-dashed rounded-lg transition-all",
          "flex flex-col items-center justify-center gap-2",
          isDragging
            ? "border-amber-400 bg-amber-50/50 dark:bg-amber-900/20"
            : "border-journal-brown/20 hover:border-journal-brown/40 hover:bg-journal-beige/30 dark:hover:bg-zinc-700/30"
        )}
      >
        <Upload
          className={cn(
            "w-6 h-6",
            isUploading ? "animate-pulse text-amber-500" : "text-journal-brown dark:text-journal-beige"
          )}
        />
        <span className="text-sm text-journal-brown dark:text-journal-beige/80">
          {isUploading ? '上传中...' : '点击或拖拽上传图片'}
        </span>
      </motion.button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />
    </div>
  );
}
