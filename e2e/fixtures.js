const { test: base, expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const appPath = path.join(__dirname, '..', '白山羊EX 家庭物品管理系統 V1.2.html');

// 每個測試使用全新的瀏覽器 context，只放合成資料。
const test = base.extend({
  app: async ({ page }, use) => {
    await page.goto(pathToFileURL(appPath).href);
    await expect(page.locator('#logConsole')).toContainText('載入完畢');
    await use(page);
  },
});

async function addItem(page, name) {
  await page.click('#btnAddNewItem');
  await page.fill('#itemName', name);
  await page.click('#btnSaveItem');
  await expect(page.locator('#itemsGrid')).toContainText(name);
}

async function importJson(page, data) {
  await page.setInputFiles('#importJsonFile', {
    name: 'import.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)),
  });
}

module.exports = { test, expect, addItem, importJson };
