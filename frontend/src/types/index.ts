export interface Terminology {
  zh: string;
  en: string;
}

export interface ImageCard {
  id: string;
  imageUrl: string; // 修改：统一使用 imageUrl
  thumbnailUrl?: string;
  uploadedAt: string; // 修改：使用 string 类型（ISO 格式）
  dayOfWeek: number; // 0-6 (周日-周六)
  weekNumber: number; // 周数
  year: number;
  terminologies: Terminology[];
  decoration?: {
    type: 'tape' | 'pin' | 'clip' | 'washi';
    rotation: number;
    position: { x: number; y: number };
  };
}

export interface WeekData {
  weekNumber: number;
  year: number;
  startDate: Date;
  endDate: Date;
  images: ImageCard[];
  notes?: string;
}

export interface DayCell {
  date: Date;
  dayOfWeek: number;
  images: ImageCard[];
}

export type DecorationStyle = 'tape' | 'pin' | 'clip' | 'washi';
