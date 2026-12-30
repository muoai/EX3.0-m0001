const fs = require('node:fs');
const { test, expect, addItem, importJson } = require('./fixtures');

async function download(page, selector) {
  await page.click('#btnOpenSettings');
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(selector)]);
  return fs.readFileSync(await file.path());
}

test('新增物品後重新整理仍保留', async ({ app }) => {
  await addItem(app, '測試米');
  await app.reload();
  await expect(app.locator('#itemsGrid')).toContainText('測試米');
});

test('JSON 匯出檔可重新匯入', async ({ app }) => {
  await addItem(app, '測試電池');
  const exported = JSON.parse(await download(app, '#btnExportJson'));
  expect(exported.map((i) => i.name)).toEqual(['測試電池']);
  await importJson(app, [...exported, { id: 'b', name: '第二項' }]);
  await expect(app.locator('.card')).toHaveCount(2);
});

test('加密備份可用正確密碼還原；錯誤密碼不更動資料', async ({ app }) => {
  await app.click('#btnOpenSettings');
  await app.fill('#cryptoPassword', 'synthetic-password');
  await app.click('[data-close-modal="settingsModal"] >> nth=0');
  await addItem(app, '備份內物品');
  const backup = await download(app, '#btnExportMuo');
  await app.click('[data-close-modal="settingsModal"] >> nth=0');
  await addItem(app, '備份後新增');

  const restore = () => app.setInputFiles('#importMuoFile', {
    name: 'b.muo', mimeType: 'application/octet-stream', buffer: backup,
  });
  await app.click('#btnOpenSettings');
  await app.fill('#cryptoPassword', 'wrong-password');
  await restore();
  await expect(app.locator('#toastContainer')).toContainText('解密匯入失敗');
  await expect(app.locator('.card')).toHaveCount(2);

  await app.fill('#cryptoPassword', 'synthetic-password');
  await restore();
  await expect(app.locator('.card')).toHaveCount(1);
  await expect(app.locator('#itemsGrid')).toContainText('備份內物品');
});
