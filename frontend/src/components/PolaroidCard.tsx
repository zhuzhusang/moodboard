import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn, copyToClipboard } from '../lib/utils';
import type { ImageCard, Terminology } from '../types';

interface PolaroidCardProps {
  image: ImageCard;
  isAnalyzing?: boolean;
  onDelete: (imageId: string) => void;
  onTerminologyDelete: (imageId: string, terminology: Terminology) => void;
}

export function PolaroidCard({ image, isAnalyzing = false, onDelete, onTerminologyDelete }: PolaroidCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [copiedTerm, setCopiedTerm] = useState<string | null>(null);

  // 默认显示的标签数量
  const VISIBLE_COUNT = 3;
  const hasMore = image.terminologies.length > VISIBLE_COUNT;
  const visibleTerms = showAll ? image.terminologies : image.terminologies.slice(0, VISIBLE_COUNT);

  const handleCopyTerm = async (term: Terminology, e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `${term.zh} (${term.en})`;
    const success = await copyToClipboard(textToCopy);
    if (success) {
      setCopiedTerm(term.zh);
      setTimeout(() => setCopiedTerm(null), 2000);
    }
  };

  const decorationStyle = image.decoration
    ? {
        transform: `rotate(${image.decoration.rotation}deg) translate(${image.decoration.position.x}px, ${image.decoration.position.y}px)`,
      }
    : {};

  const decorationClass = image.decoration?.type || 'tape';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
      animate={{
        opacity: 1,
        scale: 1,
        rotate: image.decoration?.rotation || 0,
      }}
      exit={{ opacity: 0, scale: 0.8, rotate: 5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="relative"
      style={decorationStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 装饰元素 */}
      {decorationClass === 'tape' && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-white/60 dark:bg-white/40 shadow-tape z-10 border-l border-r border-dashed border-gray-300" />
      )}
      {decorationClass === 'pin' && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full shadow-lg z-10 before:content-[''] before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:w-1.5 before:h-1.5 before:bg-red-700 before:rounded-full" />
      )}
      {decorationClass === 'clip' && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 z-10">
          <svg viewBox="0 0 32 32" fill="none" className="w-full h-full">
            <path d="M8 4 L24 4 L24 28 L8 28 Z" fill="#94a3b8" />
            <circle cx="16" cy="16" r="6" fill="#cbd5e1" />
          </svg>
        </div>
      )}
      {decorationClass === 'washi' && (
        <div className="absolute -top-3 left-0 right-0 h-6 bg-gradient-to-r from-pink-200/60 via-purple-200/60 to-blue-200/60 dark:from-pink-400/40 dark:via-purple-400/40 dark:to-blue-400/40 z-10 border-t-2 border-b-2 border-dashed border-white/50" />
      )}

      {/* 宝丽来卡片 */}
      <div className="bg-white dark:bg-zinc-100 p-3 pb-4 shadow-polaroid hover:shadow-xl transition-shadow rounded-sm relative group">
        {/* 删除按钮 */}
        <AnimatePresence>
          {isHovered && (
            <motion.button
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              onClick={() => onDelete(image.id)}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center z-20 shadow-lg"
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* 图片 */}
        <div className="relative aspect-[4/3] bg-gray-100 dark:bg-gray-200 overflow-hidden mb-3">
          <img
            src={image.imageUrl}
            alt="Moodboard"
            className="w-full h-full object-cover"
            onError={(e) => {
              console.error('图片加载失败:', image.imageUrl);
              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3E图片加载失败%3C/text%3E%3C/svg%3E';
            }}
          />
        </div>

        {/* 术语标签区域 */}
        <div className="min-h-[32px]">
          {isAnalyzing ? (
            <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-500">
              <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce"></div>
              <span className="italic">AI 分析中...</span>
            </div>
          ) : image.terminologies.length > 0 ? (
            <div className="space-y-2">
              {/* 标签列表 */}
              <div className="flex flex-wrap gap-1.5">
                <AnimatePresence mode="popLayout">
                  {visibleTerms.map((term, idx) => (
                    <motion.button
                      key={term.zh}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ delay: idx * 0.03 }}
                      onClick={(e) => handleCopyTerm(term, e)}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] transition-all group/tag",
                        "border border-amber-200 dark:border-amber-700",
                        copiedTerm === term.zh
                          ? "bg-green-100 text-green-700 border-green-300"
                          : "bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                      )}
                      title="点击复制标签"
                    >
                      <span className="font-medium">{term.zh}</span>
                      <span className="opacity-60 text-[9px]">{term.en}</span>
                      {copiedTerm === term.zh ? (
                        <Check className="w-2.5 h-2.5" />
                      ) : (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onTerminologyDelete(image.id, term);
                          }}
                          className="w-3 h-3 rounded-full hover:bg-amber-200 dark:hover:bg-amber-800 flex items-center justify-center text-[10px] text-amber-500 hover:text-red-500 transition-colors ml-0.5 opacity-0 group-hover/tag:opacity-100"
                        >
                          ×
                        </span>
                      )}
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>

              {/* More / Less 按钮 */}
              {hasMore && (
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
                >
                  {showAll ? (
                    <>
                      <ChevronUp className="w-3 h-3" />
                      <span>收起</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3" />
                      <span>更多 (+{image.terminologies.length - VISIBLE_COUNT})</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="text-xs text-gray-400 dark:text-gray-500 italic">
              暂无标签
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
