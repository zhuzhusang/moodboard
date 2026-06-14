const { app, BrowserWindow, ipcMain, Tray, Menu, screen, nativeImage } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let miniWindow;
let tray;
let backendProcess;
let isQuitting = false;

// 后端服务器配置
const BACKEND_PORT = 3001;
const FRONTEND_PORT = 5173;

// 迷你窗口尺寸
const MINI_WIDTH = 280;
const MINI_HEIGHT = 320;

// 完整窗口尺寸
const FULL_WIDTH = 1400;
const FULL_HEIGHT = 900;

function createMiniWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  miniWindow = new BrowserWindow({
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    x: screenWidth - MINI_WIDTH - 20,
    y: screenHeight - MINI_HEIGHT - 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    backgroundColor: '#00000000',
  });

  const isDev = !app.isPackaged;
  if (isDev) {
    miniWindow.loadURL(`http://localhost:${FRONTEND_PORT}?mode=mini`);
  } else {
    miniWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'), {
      query: { mode: 'mini' }
    });
  }

  miniWindow.on('closed', () => {
    miniWindow = null;
  });

  // 允许拖动窗口
  miniWindow.setMovable(true);
}

function createMainWindow() {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: FULL_WIDTH,
    height: FULL_HEIGHT,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    title: 'Aesthetic Moodboard',
    backgroundColor: '#fef6e4',
    show: false,
  });

  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL(`http://localhost:${FRONTEND_PORT}`);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../frontend/dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // 创建托盘图标
  const iconPath = path.join(__dirname, '../assets/icon.png');
  let trayIcon;

  if (fs.existsSync(iconPath)) {
    trayIcon = nativeImage.createFromPath(iconPath).resize({ width: 18, height: 18 });
  } else {
    // 使用默认图标
    trayIcon = nativeImage.createEmpty();
  }

  tray = new Tray(trayIcon);
  tray.setToolTip('Aesthetic Moodboard');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '打开完整界面',
      click: () => createMainWindow()
    },
    {
      label: '显示/隐藏悬浮窗',
      click: () => {
        if (miniWindow) {
          if (miniWindow.isVisible()) {
            miniWindow.hide();
          } else {
            miniWindow.show();
          }
        } else {
          createMiniWindow();
        }
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (miniWindow && miniWindow.isVisible()) {
      createMainWindow();
    } else if (miniWindow) {
      miniWindow.show();
    }
  });
}

// 启动后端服务器
function startBackend() {
  const isDev = !app.isPackaged;
  const backendPath = isDev
    ? path.join(__dirname, '../backend/src/server.ts')
    : path.join(process.resourcesPath, 'backend/dist/server.js');

  console.log('Starting backend from:', backendPath);

  const env = {
    ...process.env,
    PORT: BACKEND_PORT.toString(),
    NODE_ENV: isDev ? 'development' : 'production',
    USE_CLAUDE_CODE: 'true',
  };

  // 读取配置文件
  const homeDir = process.env.HOME || process.env.USERPROFILE || '';
  const configPath = path.join(homeDir, '.aesthetic-moodboard', 'config.json');

  if (fs.existsSync(configPath)) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (config.claudeApiKey) {
        env.CLAUDE_API_KEY = config.claudeApiKey;
      }
      if (config.claudeBaseURL) {
        env.CLAUDE_BASE_URL = config.claudeBaseURL;
      }
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  }

  if (isDev) {
    backendProcess = spawn('npx', ['tsx', backendPath], {
      cwd: path.join(__dirname, '../backend'),
      env,
      stdio: 'inherit',
      shell: true,
    });
  } else {
    backendProcess = spawn('node', [backendPath], {
      env,
      stdio: 'inherit',
    });
  }

  backendProcess.on('error', (error) => {
    console.error('Backend process error:', error);
  });
}

function stopBackend() {
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
}

// 应用启动
app.whenReady().then(() => {
  startBackend();

  // 等待后端启动
  setTimeout(() => {
    createTray();
    createMiniWindow();
  }, 2000);

  app.on('activate', () => {
    if (!miniWindow && !mainWindow) {
      createMiniWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // macOS 上保持运行
  if (process.platform !== 'darwin') {
    isQuitting = true;
    stopBackend();
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
  stopBackend();
});

// IPC 通信
ipcMain.handle('get-app-path', () => app.getPath('userData'));
ipcMain.handle('get-version', () => app.getVersion());

ipcMain.on('open-full-window', () => {
  createMainWindow();
});

ipcMain.on('close-mini-window', () => {
  if (miniWindow) {
    miniWindow.hide();
  }
});

ipcMain.on('upload-complete', (event, data) => {
  // 通知主窗口刷新
  if (mainWindow) {
    mainWindow.webContents.send('refresh-images', data);
  }
});
