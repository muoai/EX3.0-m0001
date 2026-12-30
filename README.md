# 白山羊 EX3.0-m0001｜家庭物品管理系統

> 獨立維護的白山羊 EX3.0 專案。以現有 V1.2 單頁應用為基準，逐步建立可測試、可追蹤、可持續演進的工程基礎。

## 專案定位

- **專案代號：** EX3.0-m0001
- **目前應用：** 白山羊 EX 家庭物品管理系統 V1.2
- **主要入口：** `白山羊EX 家庭物品管理系統 V1.2.html`
- **預設分支：** `main`
- **專案原則：** 獨立版本管理、保留既有功能、先建立品質護欄再逐步重構。

本倉庫是獨立專案，不代表其他 EX3.0 或 MUO 倉庫，也不會在未經確認下同步修改其他倉庫。

## 目前狀態

目前程式以單一 HTML 檔案交付，包含頁面結構、樣式與應用邏輯。第一階段以文件、目錄規範、基礎自動化檢查建立維護基線；不在結構整理階段改寫既有應用。

> ⚠️ 目前版本有已知安全缺陷：請勿匯入來源不明的備份檔。詳見 [路線圖](docs/roadmap.md)。

## 快速開始

1. 下載或 Clone 本倉庫。
2. 使用現代瀏覽器直接開啟 `白山羊EX 家庭物品管理系統 V1.2.html`。
3. 目前沒有必要的建置步驟或第三方套件安裝流程。

執行基礎品質測試（需要 Node.js 20 以上）：

```bash
node --test
```

瀏覽器資料流程測試（僅測試用相依套件，應用本身仍免安裝）：

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

## 專案結構

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
├── docs/
│   ├── architecture/
│   ├── decisions/
│   ├── development/
│   ├── testing/
│   └── roadmap.md
├── tests/
│   └── helpers/
├── 白山羊EX 家庭物品管理系統 V1.2.html
├── CHANGELOG.md
├── CLAUDE.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── SECURITY.md
└── package.json
```

## 維護文件

- [路線圖與已知缺陷](docs/roadmap.md)
- [AI 協作指引](CLAUDE.md)
- [架構總覽](docs/architecture/overview.md)
- [開發指南](docs/development/setup.md)
- [測試策略](docs/testing/strategy.md)
- [技術決策紀錄](docs/decisions/0001-single-file-baseline.md)
- [變更紀錄](CHANGELOG.md)
- [貢獻指南](CONTRIBUTING.md)
- [安全政策](SECURITY.md)

## 演進原則

1. 先理解並記錄現況，再調整程式。
2. 每次變更保持範圍明確、可回復、可驗證。
3. 優先補足資料匯入匯出、備份還原、儲存相容性及錯誤處理測試。
4. 在測試護欄足夠前，不進行大規模拆檔或框架遷移。
5. 使用 Pull Request 與自動化檢查管理重要變更。

## 版本狀態

目前基準版本為 V1.2。後續版本與功能里程碑將更新於 [CHANGELOG.md](CHANGELOG.md) 及專案 Issues。
