const { contextBridge, ipcRenderer } = require('electron');
const fs = require('fs');
const path = require('path');

// 由主进程统一计算（开发=项目目录；打包=exe 同级 / 便携版原始目录）
let BASE_DIR = __dirname;
let IS_PACKAGED = false;
try {
  const paths = ipcRenderer.sendSync('app:paths');
  if (paths && paths.base) BASE_DIR = paths.base;
  if (paths) IS_PACKAGED = paths.packaged === true;
} catch (err) {
  BASE_DIR = __dirname;
}

const DATA_DIR = path.join(BASE_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'state.json');
const BANK_FILE = path.join(DATA_DIR, 'question-bank.json');
const BANK_JS_FILE = path.join(DATA_DIR, 'question-bank.js');

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (err) {
    return null;
  }
}

function writeText(file, text) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, String(text), 'utf8');
    fs.renameSync(tmp, file);
    return true;
  } catch (err) {
    return false;
  }
}

contextBridge.exposeInMainWorld('csquiz', {
  isDesktop: true,
  isPackaged: IS_PACKAGED,
  baseDir: BASE_DIR,
  dataPath: DATA_FILE,
  bankPath: BANK_FILE,
  bankJsPath: BANK_JS_FILE,
  readData: () => readText(DATA_FILE),
  writeData: (text) => writeText(DATA_FILE, text),
  readBank: () => readText(BANK_FILE),
  writeBank: (text) => writeText(BANK_FILE, text),
  readBankJs: () => readText(BANK_JS_FILE),
  writeBankJs: (text) => writeText(BANK_JS_FILE, text),
  writeBg: (name, data) => ipcRenderer.invoke('bg:write', name, data),
  readBg: (name) => ipcRenderer.invoke('bg:read', name),
  deleteBg: (name) => ipcRenderer.invoke('bg:delete', name),
  listBg: () => ipcRenderer.invoke('bg:list')
});
