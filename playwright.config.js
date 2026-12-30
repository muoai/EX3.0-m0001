const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
});
