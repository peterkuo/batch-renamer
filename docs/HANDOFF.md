# batch-renamer 專案交接

## 目前狀態

- **版本**：`v002 · Beta`（`version.js` 為 `const RELEASE = 'v002';`，頁首顯示 `v002 · Beta · by TaiOne`）。
- **交付進度**：**已完成本機交付與驗收，待 GH 發布員統一建倉發布**。
- **嚴守 GH 單線解耦**：本對話未執行 `gh repo create`、`git push`、Pages 啟用或 `publish-app.mjs --publish`。待常駐窗口「**GH 發布員**」單線排隊接手建倉、推送 `main`、啟用 GitHub Pages、線上驗收並投遞 `directory-queue`。

## 目標與使用情境

- 獨立純靜態 Web App「批次改檔名助手（Batch Renamer）」，屬通用型工具（無硬地區限定，不設 `data-region`）。
- 支援桌機／平板／手機免安裝批次改檔名：拖放資料夾或檔案、標準選檔、貼上清單、6 筆一鍵範例、積木式規則鏈（尋找取代含正規表達式、前後綴、流水號補零、日期前後綴、大小寫與空白整理）、即時「原檔名 → 新檔名」差異對照表、紅燈阻擋重名衝突與非法字元。
- 所有瀏覽器皆可下載 `.ps1`（UTF-8 BOM + `-LiteralPath`）、`.bat`（`chcp 65001`）與 `.sh` 改名及一鍵還原腳本；桌機 Chromium 支援 File System Access API 選取資料夾安全原地改名（先自動下載還原腳本，採兩階段暫存名稱安全交換）。

## 使用者已確認的偏好、專案例外及原因

- 使用者全權授權自主完成 `v001 · Beta` MVP 本機交付、乾淨 `git commit`、登記 Local 清單並釋鎖；嚴禁個別卡 GH 冷卻。
- **美學品味（`TASTE.md`）**：暖米白與深森林灰綠實體工具風、零 emoji 主按鈕、統一線條感 SVG、等寬數字防抖動、桌機雙欄／手機 3 分頁（預覽／規則／檔案）、≥ 44px 觸控熱區。
- **R053 分享二分與許願箱**：純個人本機工具，分享鍵收進「？」說明頁頂端；「？」底部保留低調意見連結 `https://peterkuo.github.io/webApps/feedback/?app=batch-renamer&v=v001&lang=...`（`offline.html` 保留並列入 `verify.mjs` 白名單）。
- **Beta 語系**：外框、說明、安裝、更新、授權與許願箱維持全 18 語；核心工作區文案先完整提供 `en` 與 `zh-TW`（其餘語系安全回退 `en`）。`tools/directory-names.json` 已填齊全部 18 語簡短在地名稱。
- **隱私底線**：`localStorage` 僅保存非私密偏好（語系、腳本格式、規則鏈、檢查模式），絕不寫入檔名清單。

## 檔案分工、資料保存、版本與快取機制

- `renamer.js`：零依賴純 JS 規則引擎、差異分段、跨系統合法性驗證、兩階段安全交換規劃器與 `.ps1`/`.bat`/`.sh` 正向／還原腳本產生器（瀏覽器與 Node 單元測試共用）。
- `app.js`：UI 控制器、拖放／選檔／資料夾句柄／貼上清單、動態渲染規則鏈、即時預覽（上限 300 列平滑顯示並提供「顯示全部」，全部項目皆驗證與輸出）、Script 下載與原地改名／一鍵還原。
- `index.html`、`style.css`：語意化版面、3 個 `<dialog>`（`#helpDialog` 排第一以相容 `site.js`）、`#toast`（`popover="manual"`）、頂端安全區留白（`--top-gap`）。
- `locales.js`：模板 18 語共用字串。
- `sw.js`：預快取清單已納入 `./renamer.js`，維持瀏覽器自動查版與安裝版手動更新快取隔離。
- `tools/icons.mjs`：自製極簡雙檔條＋箭頭 PNG 圖示（180／192／512）。
- `tools/renamer.test.mjs`、`tools/verify.mjs`：引擎單元測試與範本／規範驗證。
- `offline.html`：由 `tools/prepare-preview.mjs` 建置，含內嵌 CSS/JS、完整 MIT 授權與許願箱連結，零外部 CDN／統計。

## 單檔離線版產生與驗收、授權和素材來源

- 單檔由 `node tools/prepare-preview.mjs` 產生，所有程式碼與圖示均為原創自製（詳見 `docs/RIGHTS.md`），MIT License 署名 TaiOne。
- `history/index.json` 為首版空清單 `[]`，`tools/blocked-versions.json` 為 `[]`。

## 本次更新的通用偏好與範本同步狀態

- 2026-12-26 開工唯讀檢視 `../webApp/AGENTS.md`、`../webapp-kit/AGENTS.md`、`../webapp-kit/publishing.md`、`../webapp-kit/docs/TASTE.md`。
- 以 `webapp-kit/tools/new.mjs batch-renamer` 建立專案並保留 `.webapp-kit` 基準與 `docs/WEBAPP-RULES.md` 快照。

## 共用測試清單與公開目錄登記

- `tools/directory-names.json`：已填齊 18 語系簡短在地名稱並通過 `validateDirectoryNames`。
- Local 清單：於交付末尾執行 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add batch-renamer` 登記。
- GitHub 公開 `webApps` 目錄：待 GH 發布員統一建倉部署並投遞 `directory-queue`（建議標記 `Beta`，無 `data-region`）。

## GitHub 發布目標規格（待 GH 發布員接手）

- 預期儲存庫：`peterkuo/batch-renamer`（Public）
- 分支與 Pages 來源：`main` 根目錄
- 預期正式網址：`https://peterkuo.github.io/batch-renamer/`
- GoatCounter 固定路徑：`/batch-renamer/`（`t=batch-renamer`，已寫入 `site.js` 與測試）
- 建議英文 About：`100% local batch file renamer with rule chains, live diff preview, collision blocking, and safe .ps1/.bat/.sh + undo scripts.`

## 本機預覽、測試與建置指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs tools/renamer.test.mjs
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目

- **自動化驗收**（2026-12-26 實跑全過）：
  - `node tools/prepare-preview.mjs`：PASS（`v001`、`offline.html` 同步）
  - `node --test tools/verify.mjs tools/renamer.test.mjs`：PASS（29/29 通過、0 skipped，含 18 語目錄名稱驗證、引擎 5 類積木規則／衝突／合法性／兩階段交換／三種腳本跳脫與還原往返測試）
  - `webapp-kit/tools/stability-lint.mjs batch-renamer --strict`：PASS（0 error(s), 0 warn(s)）
  - `webapp-kit/tools/stability-smoke.mjs batch-renamer --wait 300`（經 concurrency-gate）：PASS（5/5 關）
  - 自訂無頭瀏覽器互動驗收（經 concurrency-gate，已清理暫存）：PASS（桌面 `1280×800` 32 項控件 Hit-Test 無遮擋、6 筆範例載入與 `localStorage` 零檔名留存、正規表達式重名衝突紅燈阻擋、貼上清單 `CON.txt` 阻擋、R053 分享鍵僅在「？」內與許願箱連結參數正確、`zh-TW`／`de`／`ar` RTL 零溢位、手機 `390×844` 三分頁零溢位且全可見按鈕 ≥ 44px、`file://` 單檔 `offline.html` 完整互動 0 錯誤）
- **實機待測**：iOS Safari 主畫面安裝與頂端安全區、Android Chrome 選檔與下載腳本、桌機 Chrome/Edge File System Access API 實機原地改名與 `.ps1`/`.bat`/`.sh` 腳本實際執行。

## 已知限制與下一步

- `Beta` 期間核心工作區文案提供 `en` / `zh-TW`（其餘 16 語系先回退 `en`）；轉正前補齊 18 語並執行 5 角色黑盒假人驗貨（Persona QA）。
- 拖放資料夾在標準瀏覽器為唯讀預覽，僅桌機 Chromium 透過「選取資料夾」且支援 `FileSystemFileHandle.move()` 時啟用原地改名。
- 下一步：由「GH 發布員」接手建倉、推送、啟用 Pages 與收錄 `webApps`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T15:13:59.579Z
- **GitHub 儲存庫**：https://github.com/peterkuo/batch-renamer（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/batch-renamer/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs batch-renamer --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 2 修繕紀錄（v002）
- 補上全域 `[hidden] { display: none !important; }`（R105），修復 `#moreRowsBar`、`#undoLast`、`#applyInPlace` 被 `display: flex` 覆蓋外露。
- 於「？」說明彈窗 `<footer>`（`<!-- web:install -->` 之外）補上 R110 `#moreApps` 連結，同步補齊 18 語 `moreApps` 字串，並更新 `tools/history.mjs` 與 `tools/verify.mjs` 的 `offline.html` 雙連結白名單。
- `#feedback` 版本參數更新為 `v=v002`；升版至 `v002`、重建 `offline.html`、封存 `history/v001.html`。
- 驗收：`verify.mjs` + `renamer.test.mjs` 29/29、`stability-lint` 0 error、`stability-smoke` 通過。
