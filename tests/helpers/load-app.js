// 將單檔 HTML 內的應用腳本載入 Node vm，供行為測試使用。
// 不修改應用檔：僅在記憶體中的副本注入匯出語句。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function findAppPath() {
  const found = fs.readdirSync(root).filter((n) => /^白山羊EX .*\.html$/.test(n));
  if (found.length !== 1) {
    throw new Error(`根目錄應恰好有一個主應用 HTML，實際 ${found.length} 個`);
  }
  return path.join(root, found[0]);
}

const EXPORTS = [
  'escapeHTML', 'sanitizeItem', 'MUO_DB', 'MUO_Crypto', 'MUO_UI', 'MUO_EyeCare',
];

function fakeElement() {
  return {
    value: '', textContent: '', innerHTML: '', disabled: false, style: {}, children: [],
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    appendChild() {}, removeChild() {}, addEventListener() {}, setAttribute() {},
    click() {}, remove() {}, focus() {},
  };
}

function loadApp() {
  const html = fs.readFileSync(findAppPath(), 'utf8');
  const script = html.match(/<script>([\s\S]*)<\/script>/)?.[1];
  if (!script) throw new Error('找不到內嵌 <script>');

  const marker = "window.addEventListener('DOMContentLoaded'";
  if (!script.includes(marker)) throw new Error('找不到啟動點，請更新 load-app.js');
  const source = script.replace(marker, `globalThis.__app = { ${EXPORTS.join(', ')} };\n${marker}`);

  const elements = new Map();
  const downloads = [];
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, fakeElement());
    return elements.get(id);
  };
  const context = vm.createContext({
    window: { addEventListener() {} },
    document: { getElementById: element, createElement: fakeElement, body: fakeElement() },
    URL: { createObjectURL: (blob) => { downloads.push(blob); return 'blob:test'; }, revokeObjectURL() {} },
    crypto: globalThis.crypto,
    TextEncoder, TextDecoder, Blob, atob,
    setTimeout: () => 0,
    clearTimeout() {},
  });
  vm.runInContext(source, context);
  return { ...context.__app, element, downloads };
}

// 以記憶體取代 IndexedDB
function useMemoryDB(app, initial = []) {
  const store = new Map(initial.map((i) => [i.id, i]));
  Object.assign(app.MUO_DB, {
    getAllItems: async () => [...store.values()],
    saveItem: async (item) => { store.set(item.id, item); },
    deleteItem: async (id) => { store.delete(id); },
    clearAll: async () => { store.clear(); },
    replaceAllItems: async (items) => {
      store.clear();
      items.forEach((item) => store.set(item.id, item));
    },
  });
  app.MUO_UI.refreshFromDB = async () => { app.MUO_UI.itemsCache = [...store.values()]; };
  app.MUO_UI.closeModal = () => {};
  return store;
}

module.exports = { findAppPath, loadApp, useMemoryDB };
