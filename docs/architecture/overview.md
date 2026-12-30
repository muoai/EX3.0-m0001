# 架構總覽

正式入口是根目錄唯一的 `白山羊EX *.html`：CSS、HTML、JavaScript 集中於一檔，腳本包在一個 IIFE 內。

## 程式地圖（以名稱搜尋定位）

| 名稱 | 責任 |
|---|---|
| `escapeHTML`、`sanitizeItem` | 輸出跳脫、匯入資料正規化（安全邊界） |
| `safeGetStorage` / `safeSetStorage` | localStorage 包裝 |
| `showToast`、`showConfirmDialog` | 提示與確認對話框 |
| `MUO_TTS` | 語音朗讀 |
| `MUO_EyeCare` | 字級、配色、行距等護眼設定 |
| `MUO_Logger` | 運行日誌與匯出 |
| `MUO_DB` | IndexedDB 存取 |
| `MUO_Crypto` | `.muo` 加密匯出入 |
| `MUO_Lightbox` | 圖片預覽 |
| `MUO_Stats` | 分類與狀態圖表 |
| `MUO_UI` | 啟動、事件、卡片渲染、CRUD、圖片壓縮、JSON 匯出入、清除 |

啟動：`DOMContentLoaded` → `MUO_UI.init()` → 護眼設定 → 開啟資料庫 → 綁定事件 → 渲染。
`MUO_UI.itemsCache` 是畫面使用的記憶體副本。

## 資料格式（相容性契約）

- IndexedDB：`MUO_Home_Inventory_DB` v1，store `items`，keyPath `id`
- 物品欄位：`id, name, category, location, purchaseDate, expiryDate, price, stock, images[], updatedAt`
  - 日期為 `YYYY-MM-DD` 或空字串；`images` 為 data URL（上傳時壓成 JPEG，長邊 1200px）
- localStorage：`MUO_EYECARE_PREFS_V1`（護眼設定 JSON）、`MUO_MAX_SIZE`（單檔上限 MB）
- JSON 匯出：物品陣列；匯入為合併（同 ID 覆蓋）
- `.muo`：JSON `{ salt[16], iv[12], cipher[] }`，PBKDF2-SHA256 100,000 次 → AES-256-GCM
  - 明文為 `{ version: "1.2", timestamp, items }`；匯入為**整庫取代**

## 演進方向

暫不拆檔。測試覆蓋足夠、且有維持「單檔交付」的建置方式後，再評估依 UI／資料規則／儲存／備份分層。
