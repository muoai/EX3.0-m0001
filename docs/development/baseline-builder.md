# EX3.0-m0001 基線建置與安全強化作業流程

## 目的

依據本倉庫單檔離線 HTML 應用的既有規格，建立可驗證、零執行期相依，且保留既有資料與安全契約的應用基線。此流程亦規範安全強化、臨時記憶體模式、快照匯出入及回歸驗收。

## 適用時機

- 依本倉庫規格建構或調整單檔離線 HTML 網頁系統。
- 提供舊版 HTML，要求比對並補齊既有功能。
- 依 `docs/roadmap.md` 套用資料保護強化。
- 新增「永久模式（IndexedDB）／臨時模式（純記憶體）」切換及快照檔匯出入。
- 區分靜態語法檢查、Node 單元測試、環境版本差異與畫面渲染驗收狀態。

## 核心原則

1. **先鎖定基線，再進行修改**：未完成倉庫契約盤點與基準線驗證前，不擅自改寫既有程式邏輯或增減功能。
2. **嚴守離線單檔與零相依**：保留單一 HTML 入口，不引入外部框架、CDN 或遠端資源。
3. **保護既有資料相容性**：IndexedDB 名稱與版本、localStorage 鍵值、匯出入格式（包含 JSON 與加密備份檔）在無遷移方案與回歸測試前不得變更。
4. **如實區分驗證狀態**：未在目標環境或目標 Node.js 版本通過的項目，明確標註環境限制或待驗證狀態，不得宣稱全部通過。
5. **小範圍、可回復**：每次修改前保留可回復版本，並將變更限制在明確範圍。

## 標準作業流程

### 階段一：取得倉庫並盤點檔案結構

1. 使用淺層複製取得目標倉庫：

```bash
mkdir -p <intermediate_dir>/repo_baseline
rm -rf <intermediate_dir>/repo_baseline
git clone --depth 1 <repo_url> <intermediate_dir>/repo_baseline
```

2. 列出近期提交紀錄與目錄結構（排除 `.git/`），確認主入口 HTML 檔名與版本：

```bash
git -C <intermediate_dir>/repo_baseline log -n 5 --oneline
find <intermediate_dir>/repo_baseline -maxdepth 4 -not -path '*/.git/*'
```

3. 記錄基準分支、Commit ID、工作目錄狀態及主入口檔案路徑。

### 階段二：讀取契約文件與基線規格

依序讀取下列檔案（若存在），記錄專案不可違反的邊界條件：

- `package.json`：確認目標 Node.js 版本（例如 `engines.node`）與測試指令。
- `README.md`：確認專案定位、入口檔名與快速啟動方式。
- `CLAUDE.md` 或 `AGENTS.md`：確認協作規範與禁止事項。
- `docs/architecture/overview.md`：記錄核心模組、資料結構、IndexedDB 名稱與 store、localStorage 鍵值及加密備份格式。
- `docs/decisions/*.md`：確認單檔保留或其他架構決策。
- `docs/roadmap.md`：記錄已知缺陷、待確認風險與工程改善項目。
- `docs/testing/strategy.md`：確認既有測試覆蓋範圍與未涵蓋風險。

同時記錄主 HTML 入口的檔案大小、行數與 SHA-256 雜湊值：

```bash
ls -lh "<html_path>"
wc -l "<html_path>"
sha256sum "<html_path>"
```

### 階段三：執行內建測試並核對環境版本

1. 檢查 Node.js 版本，並與 `package.json` 的 `engines.node` 比對：

```bash
node -v
cd "<intermediate_dir>/repo_baseline" && node --test
```

2. 掃描主 HTML 的關鍵契約與風險點，例如 CSP meta tag、`localStorage.clear()`、儲存鍵值與資料庫名稱：

```bash
grep -n "localStorage.clear\\|Content-Security-Policy\\|<db_name>\\|<storage_keys>" "<html_path>"
```

3. 若測試失敗，先檢查測試檔，判斷是執行環境版本落差或程式缺陷。驗收報告必須列明通過數、失敗數、環境版本及原因；不得直接忽略失敗。

### 階段四：舊版功能完整性比對（有提供舊檔時）

當使用者提供舊版 HTML 並要求保留或加入所有功能時，先比對再修改：

- 比對所有 DOM `id`、`data-action`、物件方法名稱與關鍵功能字串。
- 確認舊版是否存在新版未涵蓋的獨有功能。
- 若舊版功能已完整包含於新版，回報比對結果與新版新增功能，避免重複合併造成迴歸。
- 若發現差異，先列出差異與預計處理方式，再依指定範圍修改。

### 階段五：套用安全與資料保護強化

修補前先備份主 HTML（例如建立 `.prev` 副本），再逐項以精準、可檢查的修改方式套用：

1. **交易完成確認**：`saveItem`、`deleteItem`、`clearAll` 等 IndexedDB 操作應等待 `tx.oncomplete` 後才 resolve，並在 `tx.onabort`／`tx.onerror` 時安全 reject。
2. **一般 JSON 匯入防覆蓋**：比對匯入資料與現有 `itemsCache` 的 `id` 集合；有重複 ID 時，先顯示站內確認對話框並告知預計覆蓋筆數。
3. **空清單加密備份防誤清空**：解密後的備份若為 0 筆且目前資料庫非空，強制二次確認。
4. **限縮清除範圍**：將系統「一鍵銷毀」中的 `localStorage.clear()` 改為逐一 `removeItem`，只清除本系統專屬鍵值，不影響同來源其他應用資料。
5. **維持匯入資料正規化**：所有外部匯入資料應經既有或明確定義的 sanitize／驗證程序，不得直接信任輸入內容。

### 階段六：新增臨時模式（純記憶體）與快照備份功能

以單一儲存層狀態旗標實作，避免污染正式資料：

1. 在資料層加入 `mode: 'persistent' | 'memory'` 與 `memoryStore: new Map()`。
2. 所有讀寫與替換方法（例如 `getAllItems`、`saveItem`、`saveItems`、`deleteItem`、`clearAll`、`replaceAllItems`）在 `mode === 'memory'` 時只操作 `memoryStore`，並以深拷貝避免參考污染；不得觸碰 IndexedDB。
3. 在標頭加入模式切換按鈕（永久模式 ↔ 臨時模式）。臨時模式啟用時顯示清楚、高對比提示，標明重新整理即清除。
4. 提供記憶體快照匯出（`.json`），至少包含 `type`、`version`、`mode`、`exportedAt`、`itemCount`、`maxFileSizeMB`、`items`。
5. 匯入快照時，先經資料正規化與驗證；若目前為永久模式，先詢問是否切換至臨時模式，避免意外覆蓋正式資料。
6. 臨時模式下，設定儲存與一鍵清除只更新記憶體狀態，不寫入或清除 localStorage 與正式 IndexedDB。

### 階段七：回歸驗證與交付

1. 執行靜態 HTML 健康檢查，並與 `.prev` 基準比對，確認沒有遺失既有功能、重複 ID 或語法錯誤。
2. 將更新後的 HTML 同步至測試副本並重跑 `node --test`，確認原本通過的契約測試未出現新增失敗。
3. 若有可用的瀏覽器自動化環境，執行 Playwright E2E；另行標示 Node VM 測試、E2E 與人工渲染驗收的差異，不得混為同一驗證。
4. 在可預覽環境檢查桌面與必要的行動版渲染，確認版面無裁切、重疊，新按鈕與提示清晰。
5. 交付最終 HTML、變更摘要、測試結果、基準資訊與尚未驗證的限制。

## 常見問題與防呆

- **測試腳本獨立抽取函式時的相依錯誤**：若測試會單獨抽取 `replaceAllItems` 等方法執行，函式內應直接使用 `if (this.mode === 'memory')`，避免依賴未一併抽取的同物件輔助方法。
- **不要擅自補加 CSP 或 CDN**：預覽沙盒可能限制 CSP 行為，且離線單檔契約禁止外部 CDN。新增或調整安全標頭應另開明確任務並搭配測試。
- **Node.js 版本差異造成誤判**：若環境版本低於倉庫要求，加密或瀏覽器 API 測試可能失敗。必須回報實際版本與通過比例。
- **區分靜態基線與動態完整驗收**：Node VM 測試通常以模擬物件取代 IndexedDB 與 DOM；真實瀏覽器互動與交易完整性仍需 Playwright E2E 或目標環境實測補足。

## 檢核清單

- [ ] 已複製目標倉庫並記錄基準 Commit ID 與 SHA-256。
- [ ] 已讀取架構、協作指引、路線圖與測試策略文件。
- [ ] 已完成舊版功能比對（若有提供舊檔），確認無遺漏功能。
- [ ] 已檢查交易完成等待、覆蓋確認、空備份二次確認及 localStorage 清除範圍。
- [ ] 已實作並驗證臨時模式、提示橫幅與快照匯出入（若本次任務要求）。
- [ ] 獨立可測方法維持自足，不依賴未提供的輔助方法。
- [ ] 已執行靜態檢查與 `node --test`，並如實記錄環境限制。
- [ ] 已完成適用的 E2E／渲染驗收，或明確列出尚未執行項目。
- [ ] 已交付最終檔案、變更摘要與測試紀錄。

## 與本倉庫既有規範的關係

本文件是本倉庫單檔應用基線建置與安全強化的作業程序。若本文件與 `README.md`、`CLAUDE.md`、架構文件、技術決策或測試策略有衝突，應先停止相關修改，釐清衝突並更新正式規範；不得自行選擇較寬鬆的規則。所有實作仍須遵守本倉庫既有的資料相容性及離線單檔契約。
