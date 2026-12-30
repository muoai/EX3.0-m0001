const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load-app');

const app = loadApp();

// vm 內物件的原型與外部不同，比較前先轉為一般物件
const plain = (v) => JSON.parse(JSON.stringify(v));

function daysFromToday(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((x) => String(x).padStart(2, '0')).join('-');
}

test('escapeHTML 跳脫特殊字元', () => {
  assert.equal(app.escapeHTML(`<a href="x">'&'</a>`),
    '&lt;a href=&quot;x&quot;&gt;&#039;&amp;&#039;&lt;/a&gt;');
  assert.equal(app.escapeHTML(null), '');
});

test('sanitizeItem 補齊預設值並限制數值', () => {
  const item = app.sanitizeItem({ price: -5, stock: '3.9', name: '   ' });
  assert.equal(item.name, '未命名物品');
  assert.equal(item.category, '未分類');
  assert.equal(item.location, '未設定');
  assert.equal(item.price, 0);
  assert.equal(item.stock, 3);
  assert.match(item.id, /^item_/);
  assert.equal(app.sanitizeItem(null), null);
});

test('sanitizeItem 只保留 data:image/ 圖片', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo='; // PNG 檔案簽章
  const item = app.sanitizeItem({ images: ['https://example.com/a.png', png, 1] });
  assert.deepEqual(plain(item.images), [png]);
});

test('到期狀態邊界：昨天過期、今天與 7 天內警示、第 8 天正常', () => {
  const code = (date) => app.MUO_UI.getExpiryStatus(date).code;
  assert.equal(code(daysFromToday(-1)), 'EXPIRED');
  assert.equal(code(daysFromToday(0)), 'WARNING');
  assert.equal(code(daysFromToday(7)), 'WARNING');
  assert.equal(code(daysFromToday(8)), 'SAFE');
  assert.equal(code(''), 'SAFE');
});
