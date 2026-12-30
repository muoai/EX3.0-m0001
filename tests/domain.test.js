const test = require('node:test');
const assert = require('node:assert/strict');
const { loadPureFunctions } = require('./helpers/app-source');

const { escapeHTML, sanitizeItem, getExpiryStatus } = loadPureFunctions();

function localDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

test('escapeHTML 跳脫 HTML 特殊字元', () => {
  assert.equal(escapeHTML(`<a href="x" data-y='z'>&`), '&lt;a href=&quot;x&quot; data-y=&#039;z&#039;&gt;&amp;');
  assert.equal(escapeHTML(null), '');
});

test('sanitizeItem 拒絕非物件', () => {
  for (const raw of [null, undefined, 1, 'x']) assert.equal(sanitizeItem(raw), null);
});

test('sanitizeItem 補齊預設值並正規化型別', () => {
  const item = sanitizeItem({ name: '  ', price: '-5', stock: '3.9' });
  assert.equal(item.name, '未命名物品');
  assert.equal(item.category, '未分類');
  assert.equal(item.location, '未設定');
  assert.equal(item.price, 0);
  assert.equal(item.stock, 3);
  assert.match(item.id, /^item_/);
});

test('到期狀態的邊界：昨天、今天、第 7 天、第 8 天', () => {
  assert.equal(getExpiryStatus(localDate(-1)).code, 'EXPIRED');
  assert.equal(getExpiryStatus(localDate(0)).code, 'WARNING');
  assert.equal(getExpiryStatus(localDate(7)).code, 'WARNING');
  assert.equal(getExpiryStatus(localDate(8)).code, 'SAFE');
  assert.equal(getExpiryStatus('').code, 'SAFE');
});
