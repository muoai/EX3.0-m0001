# EX3.0-m0001 協作指引

家庭物品管理系統，單一離線 HTML（繁體中文）。與使用者以繁體中文溝通。

## 開工前
- 讀 `docs/architecture/overview.md`（程式地圖與資料格式）與 `docs/roadmap.md`（待辦與已知缺陷）。

## 不可違反
- 保持單檔、離線可用、零執行期相依；不引入框架或 CDN。
- 不破壞既有資料：IndexedDB 名稱、欄位、localStorage 鍵、`.muo` / JSON 格式若要改，須有遷移與向下相容測試。
- 匯入內容一律不可信任：進 `innerHTML` 前必須跳脫或驗證。
- 只管理本倉庫，不同步修改其他 EX3.0 / MUO 倉庫。
- 測試只用合成資料。

## 流程
1. 開分支，一次只做一件事。
2. 修 Bug 先寫會失敗的測試；修復 `tests/known-issues.test.js` 的項目後移除 `todo`，移到對應測試檔。
3. `node --test` 全部通過；改到畫面或儲存行為時，另外用真實瀏覽器確認。
4. 更新 `CHANGELOG.md` 與 `docs/roadmap.md`，開 PR。
