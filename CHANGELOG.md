# 變更紀錄

本文件記錄 EX3.0-m0001 的重要變更。格式以日期與版本／階段分類，新增功能、修正及維護調整分開描述。

## [Unreleased]

- 還原空白加密備份前先要求確認；備份內容全部無法辨識時拒絕還原。
- 一般 JSON 匯入改為單一交易，中途失敗不再只寫入一部分。
- 新增 Playwright 瀏覽器資料流程測試，CI 同步執行。

### Security
- **KI-1：** 強化備份匯入圖片白名單，要求 MIME 與 PNG／JPEG／GIF／WebP 實際檔案簽章一致；SVG、HTML、外部 URL 與不符簽章內容不顯示。圖片預覽與既有資料卡片在渲染時再次驗證圖片來源，避免舊資料繞過匯入檢查。
- **KI-2：** 加密 .muo 匯入改以單一 IndexedDB readwrite transaction 執行清除與整批寫入；只有 transaction complete 才回報成功，發生錯誤時等待 abort 完成回滾後才回報失敗，保留原始資料。
- 新增匯入安全與原子替換回歸測試，涵蓋資料替換成功、模擬寫入失敗回滾及圖片渲染入口檢查。


### Added
- 建立專案 README、架構與開發文件。
- 建立 Node.js 內建測試基線及 GitHub Actions 品質工作流程。
- 建立貢獻、安全回報與 Issue／Pull Request 範本。

- 行為測試：資料正規化、到期判斷、`.muo` 加密往返。
- 程式地圖與資料格式文件、路線圖、`CLAUDE.md`、`.editorconfig`、`.gitattributes`。

### Changed
- 將倉庫維護流程整理為文件化、可追蹤的獨立專案流程。

### Preserved
- 保留原始「白山羊EX 家庭物品管理系統 V1.2.html」與既有 LICENSE；本次不修改應用程式功能。

## V1.2 Baseline
- 初始應用基準版本。以倉庫既有 HTML 檔案為準。
