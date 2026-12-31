const crypto = require('node:crypto');
const { test, expect, addItem } = require('./fixtures');

const PASSWORD = 'synthetic-password';

// 依 .muo 格式產生合成備份。
function makeBackup(items) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(PASSWORD, salt, 100000, 32, 'sha256');
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([
    cipher.update(JSON.stringify({ version: '1.2', items })), cipher.final(), cipher.getAuthTag(),
  ]);
  return {
    name: 'b.muo',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(JSON.stringify({ salt: [...salt], iv: [...iv], cipher: [...body] })),
  };
}

async function restore(page, items) {
  await page.click('#btnOpenSettings');
  await page.fill('#cryptoPassword', PASSWORD);
  await page.setInputFiles('#importMuoFile', makeBackup(items));
}

test('空清單備份：取消時保留原資料', async ({ app }) => {
  await addItem(app, '原有物品');
  await restore(app, []);
  await expect(app.locator('#confirmModalMessage')).toContainText('1 項');
  await app.click('#btnConfirmCancel');
  await expect(app.locator('#toastContainer')).toContainText('已取消還原');
  await app.reload();
  await expect(app.locator('#itemsGrid')).toContainText('原有物品');
});

test('空清單備份：確認後清空', async ({ app }) => {
  await addItem(app, '原有物品');
  await restore(app, []);
  await app.click('#btnConfirmOk');
  await expect(app.locator('#toastContainer')).toContainText('解密匯入成功');
  await expect(app.locator('.card')).toHaveCount(0);
});

test('目前沒有物品時，空清單備份不需確認', async ({ app }) => {
  await restore(app, []);
  await expect(app.locator('#toastContainer')).toContainText('解密匯入成功');
  await expect(app.locator('#confirmModal')).not.toHaveClass(/active/);
});

test('備份內容全部無法辨識時，拒絕還原', async ({ app }) => {
  await addItem(app, '原有物品');
  await restore(app, [null, 1, 'x']);
  await expect(app.locator('#toastContainer')).toContainText('解密匯入失敗');
  await app.reload();
  await expect(app.locator('#itemsGrid')).toContainText('原有物品');
});
