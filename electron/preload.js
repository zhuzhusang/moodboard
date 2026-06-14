const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  getVersion: () => ipcRenderer.invoke('get-version'),
  openFullWindow: () => ipcRenderer.send('open-full-window'),
  closeMiniWindow: () => ipcRenderer.send('close-mini-window'),
  onRefreshImages: (callback) => ipcRenderer.on('refresh-images', callback),
});
