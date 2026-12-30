const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appPath = path.join(__dirname, '..', '白山羊EX 家庭物品管理系統 V1.2.html');
const html = fs.readFileSync(appPath, 'utf8');

test('匯入圖片只接受受限的 Base64 點陣圖格式', () => {
  assert.match(html, /function isSafeImageDataUrl\(src\)/);
  assert.ok(html.includes('data:image\\/'), '圖片白名單需限定 data:image MIME');
  assert.match(html, /validImages = Array\.isArray\(raw\.images\)[\s\S]*?filter\(isSafeImageDataUrl\)/);
  assert.doesNotMatch(html, /src\.startsWith\('data:image\/'/);
});

test('匯入資料進入 HTML attribute 前必須跳脫', () => {
  assert.match(html, /<img src="\$\{escapeHTML\(coverImg\)\}"/);
  assert.match(html, /<img src="\$\{escapeHTML\(src\)\}" alt="預覽照片/);
});

test('.muo 匯入不得先清空再逐筆非同步寫入', () => {
  const start = html.indexOf('async importEncryptedMuo(event)');
  const end = html.indexOf('            };', start);
  assert.ok(start >= 0 && end > start, '找不到加密匯入流程');
  const importer = html.slice(start, end);
  assert.match(importer, /await MUO_DB\.replaceAllItems\(sanitized\)/);
  assert.doesNotMatch(importer, /await MUO_DB\.clearAll\(\)/);
  assert.doesNotMatch(importer, /for \(const item of sanitized\)\s*\{\s*await MUO_DB\.saveItem/);
});

test('整批替換必須在單一 readwrite transaction 內完成 clear 與 put', () => {
  const start = html.indexOf('replaceAllItems(items)');
  const end = html.indexOf('// AES-256-GCM 加密備份模組', start);
  assert.ok(start >= 0 && end > start, '找不到原子替換方法');
  const method = html.slice(start, end);
  assert.match(method, /transaction\('items', 'readwrite'\)/);
  assert.match(method, /tx\.oncomplete/);
  assert.match(method, /tx\.onabort/);
  assert.match(method, /store\.clear\(\)/);
  assert.match(method, /store\.put\(item\)/);
});
