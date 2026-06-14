import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Database, Cloud, Key, Download, Upload, Eye, EyeOff, Check, AlertTriangle, RefreshCw } from 'lucide-react';
import {
  getAppMode,
  setAppMode,
  getGeminiApiKey,
  setGeminiApiKey,
  checkServerHealth,
  exportData,
  importData,
} from '../lib/dataService';
import type { AppMode } from '../lib/dataService';
import type { ImageCard } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataImported: (images: ImageCard[], notes: string) => void;
  currentImages: ImageCard[];
  currentNotes: string;
}

export function SettingsModal({
  isOpen,
  onClose,
  onDataImported,
  currentImages,
  currentNotes,
}: SettingsModalProps) {
  const [mode, setMode] = useState<AppMode>('server');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isServerOnline, setIsServerOnline] = useState<boolean | null>(null);
  const [isCheckingServer, setIsCheckingServer] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load configuration when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(getAppMode());
      setApiKey(getGeminiApiKey());
      checkBackendHealth();
      setImportStatus(null);
    }
  }, [isOpen]);

  const checkBackendHealth = async () => {
    setIsCheckingServer(true);
    const online = await checkServerHealth();
    setIsServerOnline(online);
    setIsCheckingServer(false);
  };

  const handleSave = () => {
    setAppMode(mode);
    setGeminiApiKey(apiKey.trim());
    onClose();
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const jsonStr = await exportData(currentImages, currentNotes);
      
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `moodboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed:', e);
      alert('导出备份失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportSelect = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const result = await importData(text);
        
        // Save to localStorage so they persist
        localStorage.setItem('moodboard-images', JSON.stringify(result.images));
        localStorage.setItem('moodboard-notes', result.notes);
        
        onDataImported(result.images, result.notes);
        setImportStatus({ type: 'success', message: `成功导入了 ${result.images.length} 张图片和笔记！` });
      } catch (err: any) {
        console.error('Import failed:', err);
        setImportStatus({ type: 'error', message: err.message || '导入文件解析失败，请检查文件格式是否正确。' });
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setImportStatus({ type: 'error', message: '读取文件失败' });
      setIsImporting(false);
    };
    reader.readAsText(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-lg bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-2xl border border-journal-brown/10 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-journal-brown/10">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-500" />
                <h2 className="text-xl font-bold text-journal-darkBrown dark:text-journal-beige">系统设置</h2>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-journal-beige dark:hover:bg-zinc-700 rounded-lg transition-colors text-journal-brown dark:text-journal-beige/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="py-4 space-y-6 max-h-[70vh] overflow-y-auto">
              
              {/* Mode Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-journal-darkBrown dark:text-journal-beige">运行模式</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('server')}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                      mode === 'server'
                        ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-gray-200 dark:border-zinc-700 hover:border-amber-200 hover:bg-amber-50/10'
                    }`}
                  >
                    <Database className="w-6 h-6 mb-2 text-amber-500" />
                    <span className="text-sm font-semibold text-journal-darkBrown dark:text-journal-beige">本地服务器模式</span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 text-center">使用 local node.js 后端</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('standalone')}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all ${
                      mode === 'standalone'
                        ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-gray-200 dark:border-zinc-700 hover:border-amber-200 hover:bg-amber-50/10'
                    }`}
                  >
                    <Cloud className="w-6 h-6 mb-2 text-amber-500" />
                    <span className="text-sm font-semibold text-journal-darkBrown dark:text-journal-beige">浏览器独立运行</span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 text-center">100% 运行在浏览器 (IndexedDB)</span>
                  </button>
                </div>
              </div>

              {/* Status or Options based on Mode */}
              {mode === 'server' ? (
                <div className="bg-gray-50 dark:bg-zinc-900/50 rounded-xl p-3 border border-gray-100 dark:border-zinc-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      isServerOnline === null ? 'bg-gray-400 animate-pulse' : isServerOnline ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <span className="text-sm text-journal-brown dark:text-journal-beige/80">
                      本地服务器状态：
                      {isServerOnline === null ? '检查中...' : isServerOnline ? '连接正常' : '未连接 (请确保后端已启动)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={checkBackendHealth}
                    disabled={isCheckingServer}
                    className="p-1.5 hover:bg-amber-100 dark:hover:bg-zinc-700 rounded-lg text-amber-600 dark:text-amber-400"
                  >
                    <RefreshCw className={`w-4 h-4 ${isCheckingServer ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              ) : (
                /* Gemini API Key for Standalone mode */
                <div className="space-y-2 bg-amber-50/40 dark:bg-zinc-900/40 border border-amber-200/40 dark:border-zinc-700 p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-journal-darkBrown dark:text-journal-beige">
                      <Key className="w-4 h-4 text-amber-500" />
                      Gemini API Key 配置
                    </div>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 font-medium underline"
                    >
                      获取免费 API Key
                    </a>
                  </div>
                  
                  <div className="relative mt-2">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="AI Studio API Key"
                      className="w-full pl-3 pr-10 py-2 text-sm bg-white dark:bg-zinc-800 border-2 border-journal-brown/10 focus:border-amber-400 outline-none rounded-lg text-journal-darkBrown dark:text-journal-beige"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                    在浏览器独立模式下，应用需要使用您的 Gemini API Key 直接与 Google 交互来分析灵感图片的标签设计，此 Key 仅保存在您本机的浏览器中。
                  </p>
                </div>
              )}

              {/* Backup & Recovery */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-journal-darkBrown dark:text-journal-beige">数据备份与恢复</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleExport}
                    disabled={isExporting}
                    className="flex items-center justify-center gap-2 py-2 px-3 bg-amber-50 hover:bg-amber-100 dark:bg-zinc-700/50 dark:hover:bg-zinc-700 text-amber-700 dark:text-amber-300 rounded-lg text-sm transition-all border border-amber-200/50 dark:border-zinc-600"
                  >
                    {isExporting ? (
                      <LoaderIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>{isExporting ? '打包数据中...' : '导出全部备份'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleImportSelect}
                    disabled={isImporting}
                    className="flex items-center justify-center gap-2 py-2 px-3 bg-amber-50 hover:bg-amber-100 dark:bg-zinc-700/50 dark:hover:bg-zinc-700 text-amber-700 dark:text-amber-300 rounded-lg text-sm transition-all border border-amber-200/50 dark:border-zinc-600"
                  >
                    <Upload className="w-4 h-4" />
                    <span>导入灵感备份</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleImportFile}
                  />
                </div>

                {importStatus && (
                  <div className={`p-3 rounded-lg flex items-start gap-2 text-xs border ${
                    importStatus.type === 'success'
                      ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:border-green-900 dark:text-green-300'
                      : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/20 dark:border-red-900 dark:text-red-300'
                  }`}>
                    {importStatus.type === 'success' ? (
                      <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{importStatus.message}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-4 border-t border-journal-brown/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-journal-brown/10 hover:bg-journal-beige dark:hover:bg-zinc-700 rounded-lg text-sm text-journal-brown dark:text-journal-beige/80 transition-all font-medium"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold shadow-md transition-all"
              >
                保存设置
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function LoaderIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}
