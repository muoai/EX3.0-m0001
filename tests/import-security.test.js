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


function loadReplaceAllItems() {
  const start = html.indexOf('replaceAllItems(items)');
  const marker = '\n                }\n            };';
  const end = html.indexOf(marker, start);
  assert.ok(start >= 0 && end > start, '找不到完整 replaceAllItems 方法');
  const methodSource = html.slice(start, end + '\n                }'.length);
  return new Function('return ({' + methodSource + '})')().replaceAllItems;
}

function makeTransactionalDb(initialRows, failOnId = null) {
  const db = { rows: new Map(initialRows.map(row => [row.id, row])) };
  db.transaction = function () {
    const tx = {
      error: null,
      oncomplete: null,
      onerror: null,
      onabort: null,
      staged: new Map(db.rows),
      aborted: false,
      abort() {
        if (this.aborted) return;
        this.aborted = true;
        this.error = this.error || new Error('AbortError');
        queueMicrotask(() => {
          if (this.onerror) this.onerror();
          if (this.onabort) this.onabort();
        });
      }
    };
    const store = {
      clear() { tx.staged.clear(); },
      put(row) {
        if (row.id === failOnId) {
          tx.abort();
          throw new Error('QuotaExceededError');
        }
        tx.staged.set(row.id, row);
      }
    };
    tx.objectStore = () => store;
    queueMicrotask(() => {
      if (tx.aborted) return;
      db.rows = tx.staged;
      if (tx.oncomplete) tx.oncomplete();
    });
    return tx;
  };
  return db;
}

test('KI-2：交易中途寫入失敗時，原始資料完整保留', async () => {
  const oldRows = [{ id: 'old-1', name: '原始資料 A' }, { id: 'old-2', name: '原始資料 B' }];
  const db = makeTransactionalDb(oldRows, 'new-2');
  const replaceAllItems = loadReplaceAllItems();
  await assert.rejects(
    replaceAllItems.call({ db }, [{ id: 'new-1' }, { id: 'new-2' }, { id: 'new-3' }]),
    /AbortError|IndexedDB|QuotaExceededError/
  );
  assert.deepEqual([...db.rows.values()], oldRows);
});

test('KI-2：整批匯入成功才會完整替換舊資料', async () => {
  const oldRows = [{ id: 'old-1', name: '原始資料' }];
  const newRows = [{ id: 'new-1', name: '匯入資料 A' }, { id: 'new-2', name: '匯入資料 B' }];
  const db = makeTransactionalDb(oldRows);
  const replaceAllItems = loadReplaceAllItems();
  await replaceAllItems.call({ db }, newRows);
  assert.deepEqual([...db.rows.values()], newRows);
});

test('KI-1：既有資料與暫存預覽也必須在渲染時重新驗證圖片 URL', () => {
  assert.match(html, /this\.tempUploadedImages\.forEach\(\(src, idx\) => \{\s*if \(!isSafeImageDataUrl\(src\)\) return;/);
  assert.match(html, /const coverImg = Array\.isArray\(item\.images\) \? item\.images\.find\(isSafeImageDataUrl\) \|\| '' : '';/);
  assert.match(html, /const hasImg = Boolean\(coverImg\)/);
});


test('KI-1：圖片 MIME 必須與實際檔案簽章相符', () => {
  assert.match(html, /bytes\.startsWith\('\\x89PNG\\r\\n\\x1a\\n'\)/);
  assert.match(html, /bytes\.startsWith\('\\xff\\xd8\\xff'\)/);
  assert.match(html, /bytes\.startsWith\('GIF87a'\)/);
  assert.match(html, /bytes\.startsWith\('RIFF'\).*bytes\.slice\(8, 12\) === 'WEBP'/);
});

test('KI-2：失敗必須等到 transaction abort 後才回報', () => {
  const start = html.indexOf('replaceAllItems(items)');
  const end = html.indexOf('// AES-256-GCM 加密備份模組', start);
  const method = html.slice(start, end);
  assert.match(method, /tx\.onabort = \(\) => fail/);
  assert.doesNotMatch(method, /tx\.onerror = \(\) => fail/);
});
