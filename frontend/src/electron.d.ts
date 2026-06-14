export {};

declare global {
  interface Window {
    electronAPI?: {
      openFullWindow: () => void;
      closeMiniWindow: () => void;
      getAppPath: () => Promise<string>;
      getVersion: () => Promise<string>;
    };
  }
}
