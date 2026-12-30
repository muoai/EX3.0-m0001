// 已知缺陷的重現測試。標為 todo：會執行並回報失敗，但不讓 CI 變紅。
// 修復後請移除 todo，讓它成為正式的回歸測試。詳見 docs/roadmap.md。
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, useMemoryDB } = require('./helpers/load-app');

test('KI-2 .muo 匯入寫入中途失敗時保留原資料', { todo: 'KI-2' }, async () => {
  const source = loadApp();
  useMemoryDB(source);
  source.MUO_UI.itemsCache = [{ id: 'new', name: '新資料' }];
  source.element('cryptoPassword').value = 'pw';
  await source.MUO_Crypto.exportEncryptedMuo();
  const backup = await source.downloads[0].text();

  const app = loadApp();
  const store = useMemoryDB(app, [{ id: 'old', name: '舊資料' }]);
  app.MUO_DB.saveItem = async () => { throw new Error('QuotaExceededError'); };
  app.element('cryptoPassword').value = 'pw';
  await app.MUO_Crypto.importEncryptedMuo({ target: { files: [{ text: async () => backup }], value: '' } });

  assert.ok(store.has('old'), '原資料已遺失');
});
