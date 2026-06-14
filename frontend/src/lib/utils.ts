import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  startOfWeek,
  endOfWeek,
  getYear,
  addWeeks,
  subWeeks,
  format,
  isSameWeek
} from "date-fns";
import { zhCN } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 获取指定日期所在周的信息
 * 从 2026年4月14日（周一）开始计算为第 1 周
 */
export function getWeekInfo(date: Date) {
  // 起始日期：2026年4月14日（周一）
  const startDateOfWeek1 = new Date(2026, 3, 14); // 月份从0开始，3表示4月

  // 计算当前日期与起始日期相差多少周
  const diffTime = date.getTime() - startDateOfWeek1.getTime();
  const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
  const weekNumber = diffWeeks + 1; // 第 1 周开始

  const year = getYear(date);
  const startDate = startOfWeek(date, { weekStartsOn: 1 });
  const endDate = endOfWeek(date, { weekStartsOn: 1 });

  return {
    weekNumber: Math.max(1, weekNumber), // 确保至少是第 1 周
    year,
    startDate,
    endDate,
  };
}

/**
 * 格式化周数显示
 */
export function formatWeekDisplay(weekNumber: number, _year?: number): string {
  return `第 ${weekNumber} 周`;
}

/**
 * 格式化日期范围
 */
export function formatWeekRange(startDate: Date, endDate: Date): string {
  return `${format(startDate, 'M月d日', { locale: zhCN })} - ${format(endDate, 'M月d日', { locale: zhCN })}`;
}

/**
 * 获取上一周的日期
 */
export function getPreviousWeek(date: Date): Date {
  return subWeeks(date, 1);
}

/**
 * 获取下一周的日期
 */
export function getNextWeek(date: Date): Date {
  return addWeeks(date, 1);
}

/**
 * 检查两个日期是否在同一周
 */
export function isSameWeekCheck(date1: Date, date2: Date): boolean {
  return isSameWeek(date1, date2, { weekStartsOn: 1 });
}

/**
 * 生成随机装饰样式
 */
export function generateRandomDecoration() {
  const types: Array<'tape' | 'pin' | 'clip' | 'washi'> = ['tape', 'pin', 'clip', 'washi'];
  const randomType = types[Math.floor(Math.random() * types.length)];

  return {
    type: randomType,
    rotation: (Math.random() - 0.5) * 6, // -3 到 3 度的随机旋转
    position: {
      x: Math.random() * 20 - 10, // -10 到 10 的随机偏移
      y: Math.random() * 20 - 10,
    },
  };
}

/**
 * 复制文本到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
