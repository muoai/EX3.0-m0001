// 從單檔 HTML 取出指定的純函式，在隔離環境執行（不需拆檔、不需第三方套件）。
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appPath = path.join(__dirname, '..', '..', '白山羊EX 家庭物品管理系統 V1.2.html');

function extractBlock(source, header) {
  const start = source.indexOf(header);
  if (start === -1) throw new Error(`找不到程式區塊：${header}`);
  // 以「與起始行相同縮排的 }」作為結尾
  const lineStart = source.lastIndexOf('\n', start) + 1;
  const indent = source.slice(lineStart, start);
  const end = source.indexOf(`\n${indent}}`, start);
  if (end === -1) throw new Error(`找不到區塊結尾：${header}`);
  return source.slice(start, end + indent.length + 2);
}

function loadPureFunctions() {
  const source = fs.readFileSync(appPath, 'utf8').replace(/\r\n/g, '\n');
  const code = [
    extractBlock(source, 'function escapeHTML(str)'),
    extractBlock(source, 'function generateId()'),
    extractBlock(source, 'function sanitizeItem(raw)'),
    `const ui = { ${extractBlock(source, 'getExpiryStatus(expiryDate)')} };`,
    '({ escapeHTML, sanitizeItem, getExpiryStatus: ui.getExpiryStatus });',
  ].join('\n');
  return vm.runInNewContext(code, {});
}

module.exports = { appPath, loadPureFunctions };
