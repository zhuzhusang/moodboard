import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  getWeekInfo,
  formatWeekDisplay,
  formatWeekRange,
  getPreviousWeek,
  getNextWeek,
} from '../lib/utils';
import { WeekGrid } from './WeekGrid';

export function WeekView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekInfo = getWeekInfo(currentDate);

  const handlePreviousWeek = () => {
    setCurrentDate(getPreviousWeek(currentDate));
  };

  const handleNextWeek = () => {
    setCurrentDate(getNextWeek(currentDate));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="min-h-screen p-6 paper-texture">
      {/* 顶部导航 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[1400px] mx-auto mb-8"
      >
        <div className="flex items-center justify-between bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg border-2 border-journal-brown/10">
          {/* 左侧：周导航按钮 */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreviousWeek}
              className="p-2 hover:bg-journal-beige dark:hover:bg-zinc-700 rounded-lg transition-colors group"
              aria-label="上一周"
            >
              <ChevronLeft className="w-6 h-6 text-journal-brown dark:text-journal-beige group-hover:scale-110 transition-transform" />
            </button>
            <button
              onClick={handleNextWeek}
              className="p-2 hover:bg-journal-beige dark:hover:bg-zinc-700 rounded-lg transition-colors group"
              aria-label="下一周"
            >
              <ChevronRight className="w-6 h-6 text-journal-brown dark:text-journal-beige group-hover:scale-110 transition-transform" />
            </button>
            <button
              onClick={handleToday}
              className="ml-2 px-4 py-2 text-sm font-medium text-journal-darkBrown dark:text-journal-beige bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 rounded-lg transition-colors"
            >
              本周
            </button>
          </div>

          {/* 中间：周数信息 */}
          <div className="flex items-center gap-4">
            <h1 className="text-3xl handwritten text-journal-darkBrown dark:text-journal-beige">
              {formatWeekDisplay(weekInfo.weekNumber, weekInfo.year)}
            </h1>
            <span className="text-sm text-journal-brown dark:text-journal-beige/60">
              {formatWeekRange(weekInfo.startDate, weekInfo.endDate)}
            </span>
          </div>

          {/* 右侧：添加按钮和设置按钮 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                // 触发 WeekGrid 的上传
                const event = new CustomEvent('openUpload');
                window.dispatchEvent(event);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span className="text-sm font-medium">添加图片</span>
            </button>
            <button
              onClick={() => {
                // 触发 SettingsModal 的打开
                const event = new CustomEvent('openSettings');
                window.dispatchEvent(event);
              }}
              className="p-2 hover:bg-journal-beige dark:hover:bg-zinc-700 rounded-lg transition-colors group"
              title="设置"
            >
              <Settings className="w-5 h-5 text-journal-brown dark:text-journal-beige group-hover:rotate-45 transition-transform animate-none" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* 周网格 */}
      <WeekGrid weekInfo={weekInfo} />
    </div>
  );
}
