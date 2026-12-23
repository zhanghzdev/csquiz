const { app, BrowserWindow, ipcMain, Menu, shell, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const ROOT = __dirname;
const BASE_DIR = app.isPackaged
  ? (process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath))
  : ROOT;
const DATA_DIR = path.join(BASE_DIR, 'data');
const BG_DIR = path.join(BASE_DIR, 'backgrounds');
const DEFAULT_BANK_DIR = path.join(process.resourcesPath || '', 'default-bank');
const SMOKE = !!process.env.CSMOKE;

ipcMain.on('app:paths', (event) => {
  event.returnValue = { base: BASE_DIR, backgrounds: BG_DIR, packaged: app.isPackaged };
});

function ensureBgDir() {
  fs.mkdirSync(BG_DIR, { recursive: true });
}

// 打包版首次启动时，把内置题库复制到 exe 同级的 data；已有文件不覆盖
function ensureDataDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (app.isPackaged) {
      ['question-bank.json', 'question-bank.js'].forEach((name) => {
        const dst = path.join(DATA_DIR, name);
        const src = path.join(DEFAULT_BANK_DIR, name);
        if (!fs.existsSync(dst) && fs.existsSync(src)) fs.copyFileSync(src, dst);
      });
    }
  } catch (err) {
    console.error('初始化 data 目录失败:', err);
  }
}

function safeName(name) {
  const base = path.basename(String(name || ''));
  const clean = base.replace(/[\\/:*?"<>|]/g, '_');
  if (!clean || clean.startsWith('.')) return '';
  return clean;
}

function bgPath(name) {
  const clean = safeName(name);
  if (!clean) return null;
  return path.join(BG_DIR, clean);
}

ipcMain.handle('bg:write', (_e, name, data) => {
  const p = bgPath(name);
  if (!p) return false;
  try {
    ensureBgDir();
    fs.writeFileSync(p, Buffer.from(data));
    return true;
  } catch (err) {
    console.error('写入背景图失败:', err);
    return false;
  }
});

ipcMain.handle('bg:read', (_e, name) => {
  const p = bgPath(name);
  if (!p) return null;
  try {
    return fs.readFileSync(p).toString('base64');
  } catch (err) {
    return null;
  }
});

ipcMain.handle('bg:delete', (_e, name) => {
  const p = bgPath(name);
  if (!p) return false;
  try {
    fs.unlinkSync(p);
    return true;
  } catch (err) {
    return false;
  }
});

ipcMain.handle('bg:list', () => {
  try {
    ensureBgDir();
    return fs.readdirSync(BG_DIR).filter((f) => f && !f.startsWith('.'));
  } catch (err) {
    return [];
  }
});

function createWindow() {
  let width = 1280;
  let height = 860;
  let x;
  let y;
  try {
    const work = screen.getPrimaryDisplay().workAreaSize;
    width = Math.max(1000, Math.min(1720, Math.round(work.width * 0.9)));
    height = Math.max(700, Math.min(1100, Math.round(work.height * 0.9)));
  } catch (err) {
    // 屏幕信息不可用时用默认尺寸
  }

  const win = new BrowserWindow({
    width,
    height,
    center: true,
    minWidth: 900,
    minHeight: 600,
    icon: path.join(ROOT, 'icon.ico'),
    backgroundColor: '#f3f1ec',
    autoHideMenuBar: true,
    title: '计概刷题',
    show: !SMOKE,
    webPreferences: {
      preload: path.join(ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      zoomFactor: 1.12,
      offscreen: SMOKE
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(ROOT, '计概刷题.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('render-process-gone', (_e, details) => {
    console.error('渲染进程退出:', details);
  });
}

const appMenu = Menu.buildFromTemplate([
  {
    label: '视图',
    submenu: [
      { role: 'reload', label: '刷新', accelerator: 'CmdOrCtrl+R' },
      { role: 'forceReload', label: '强制刷新', accelerator: 'CmdOrCtrl+Shift+R' },
      { role: 'toggleDevTools', label: '开发者工具', accelerator: 'CmdOrCtrl+Shift+I' },
      { role: 'toggleDevTools', label: '开发者工具', accelerator: 'F12', visible: false },
      { type: 'separator' },
      { role: 'resetZoom', label: '实际大小', accelerator: 'CmdOrCtrl+0' },
      { role: 'zoomIn', label: '放大', accelerator: 'CmdOrCtrl+=' },
      { role: 'zoomIn', label: '放大', accelerator: 'CmdOrCtrl+Plus', visible: false },
      { role: 'zoomOut', label: '缩小', accelerator: 'CmdOrCtrl+-' },
      { type: 'separator' },
      { role: 'togglefullscreen', label: '全屏', accelerator: 'F11' }
    ]
  },
  {
    label: '编辑',
    submenu: [
      { role: 'undo', label: '撤销' },
      { role: 'redo', label: '重做' },
      { type: 'separator' },
      { role: 'cut', label: '剪切' },
      { role: 'copy', label: '复制' },
      { role: 'paste', label: '粘贴' },
      { role: 'selectAll', label: '全选' }
    ]
  }
]);
Menu.setApplicationMenu(appMenu);

app.whenReady().then(() => {
  app.setAppUserModelId('csquiz');
  ensureDataDir();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
