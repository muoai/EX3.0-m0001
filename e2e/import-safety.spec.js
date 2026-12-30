const { test, expect, addItem, importJson } = require('./fixtures');

test('匯入的圖片欄位不得注入可執行內容', async ({ app }) => {
  await importJson(app, [{
    id: 'x', name: '惡意圖片',
    images: ['data:image/png" onerror="window.__pwned=1', 'data:image/png;base64,AA==" onload="window.__pwned=1'],
  }]);
  await expect(app.locator('#itemsGrid')).toContainText('惡意圖片');
  await expect(app.locator('.no-img')).toHaveCount(1);
  expect(await app.evaluate(() => window.__pwned)).toBeUndefined();
});

test('JSON 匯入中途寫入失敗時，整批回復', async ({ app }) => {
  await addItem(app, '原有物品');
  await app.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    let n = 0;
    IDBObjectStore.prototype.put = function (...args) {
      if (++n === 2) throw new DOMException('模擬配額不足', 'QuotaExceededError');
      return put.apply(this, args);
    };
  });
  await importJson(app, [{ id: 'a', name: '第一筆' }, { id: 'b', name: '第二筆' }]);
  await expect(app.locator('#toastContainer')).toContainText('JSON 匯入失敗');
  await app.reload();
  await expect(app.locator('.card')).toHaveCount(1);
  await expect(app.locator('#itemsGrid')).toContainText('原有物品');
});

test('加密還原中途寫入失敗時，原資料保留', async ({ app }) => {
  await app.click('#btnOpenSettings');
  await app.fill('#cryptoPassword', 'synthetic-password');
  await app.click('[data-close-modal="settingsModal"] >> nth=0');
  await addItem(app, '原有物品');
  await app.click('#btnOpenSettings');
  const [file] = await Promise.all([app.waitForEvent('download'), app.click('#btnExportMuo')]);
  const backupPath = await file.path();
  await app.evaluate(() => {
    IDBObjectStore.prototype.put = () => { throw new DOMException('模擬配額不足', 'QuotaExceededError'); };
  });
  await app.setInputFiles('#importMuoFile', backupPath);
  await expect(app.locator('#toastContainer')).toContainText('解密匯入失敗');
  await app.reload();
  await expect(app.locator('#itemsGrid')).toContainText('原有物品');
});
