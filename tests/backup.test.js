const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, useMemoryDB } = require('./helpers/load-app');

const sample = { id: 'item_1', name: '合成米', category: '食品', location: '廚房', price: 100, stock: 2, images: [] };

const fileEvent = (text) => ({ target: { files: [{ text: async () => text }], value: '' } });

async function exportBackup(password) {
  const app = loadApp();
  useMemoryDB(app);
  app.MUO_UI.itemsCache = [sample];
  app.element('cryptoPassword').value = password;
  await app.MUO_Crypto.exportEncryptedMuo();
  assert.equal(app.downloads.length, 1);
  return app.downloads[0].text();
}

async function importBackup(text, password, initial) {
  const app = loadApp();
  const store = useMemoryDB(app, initial);
  app.element('cryptoPassword').value = password;
  await app.MUO_Crypto.importEncryptedMuo(fileEvent(text));
  return store;
}

test('.muo 加密匯出後可解密匯入', async () => {
  const backup = await exportBackup('test-password');
  assert.ok(!backup.includes('合成米'), '備份不可含明文');
  const store = await importBackup(backup, 'test-password', []);
  assert.equal(store.get('item_1').name, '合成米');
});

test('.muo 密碼錯誤時保留原資料', async () => {
  const backup = await exportBackup('test-password');
  const store = await importBackup(backup, 'wrong', [{ ...sample, id: 'old' }]);
  assert.deepEqual([...store.keys()], ['old']);
});

test('.muo 格式毀損時保留原資料', async () => {
  const store = await importBackup('{"salt":1}', 'x', [sample]);
  assert.deepEqual([...store.keys()], ['item_1']);
});
