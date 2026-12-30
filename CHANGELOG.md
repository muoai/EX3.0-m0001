# 變更紀錄

本文件記錄 EX3.0-m0001 的重要變更。格式以日期與版本／階段分類，新增功能、修正及維護調整分開描述。

## [Unreleased]

### Fixed
- 匯入資料的圖片欄位只接受 base64 資料網址，避免注入可執行內容。
- JSON 匯入與加密還原改為單一交易寫入，失敗時保留原資料。

### Added
- 建立專案 README、架構與開發文件。
- 建立 Node.js 內建測試基線及 GitHub Actions 品質工作流程。
- 建立貢獻、安全回報與 Issue／Pull Request 範本。

- 新增純函式單元測試與 Playwright 資料流程測試，CI 同步執行。

### Changed
- 將倉庫維護流程整理為文件化、可追蹤的獨立專案流程。

### Preserved
- 保留原始「白山羊EX 家庭物品管理系統 V1.2.html」與既有 LICENSE；本次不修改應用程式功能。

## V1.2 Baseline
- 初始應用基準版本。以倉庫既有 HTML 檔案為準。
