import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GripHorizontal } from 'lucide-react';

interface NotesAreaProps {
  notes: string;
  onNotesChange: (notes: string) => void;
}

export function NotesArea({ notes, onNotesChange }: NotesAreaProps) {
  const [height, setHeight] = useState(200);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startYRef.current = e.clientY;
    startHeightRef.current = height;
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientY - startYRef.current;
      const newHeight = Math.max(150, Math.min(600, startHeightRef.current + delta));
      setHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-white/90 dark:bg-zinc-800/90 backdrop-blur-sm rounded-xl border-2 border-journal-brown/10 overflow-hidden"
    >
      {/* 拖拽手柄 */}
      <div
        onMouseDown={handleMouseDown}
        className="flex items-center justify-center h-8 bg-journal-beige/50 dark:bg-zinc-700/50 cursor-ns-resize hover:bg-journal-beige dark:hover:bg-zinc-700 transition-colors group"
      >
        <GripHorizontal className="w-5 h-5 text-journal-brown/50 dark:text-journal-beige/50 group-hover:text-journal-brown dark:group-hover:text-journal-beige transition-colors" />
      </div>

      {/* 笔记区 */}
      <div className="px-6 py-4">
        <h3 className="text-lg handwritten text-journal-darkBrown dark:text-journal-beige mb-3">
          本周笔记
        </h3>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="记录这周的想法、灵感或计划..."
          style={{ height: `${height}px` }}
          className="w-full resize-none bg-transparent text-journal-darkBrown dark:text-journal-beige placeholder:text-journal-brown/40 dark:placeholder:text-journal-beige/40 border-none outline-none font-handwriting text-base leading-relaxed"
        />
      </div>
    </motion.div>
  );
}
