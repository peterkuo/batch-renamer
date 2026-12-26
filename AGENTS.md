# batch-renamer 專案規則

此為獨立的 GitHub Pages 純靜態 Web App「批次改檔名助手（Batch Renamer）」。開工先讀相鄰 `../webapp-kit/AGENTS.md`、`../webapp-kit/docs/TASTE.md` 及本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md`。無法存取共用庫時讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文（台灣）溝通。

## 產品定位與專案例外

- 通用型純本機批次改檔名工具（屬 `(C)` 可泛化工具，**不標記**硬地區限定 `data-region`）。
- **隱私底線**：`localStorage` 僅保存非私密偏好（語系、腳本格式、規則鏈、跨系統檢查模式），**嚴禁保存使用者貼上或拖放的檔名清單或資料夾資訊**；統計與 R053 分享連結皆嚴禁夾帶任何檔名或清單參數。
- **Beta 語系狀態**：`v001 · Beta` 首版完整提供繁中（`zh-TW`）與英文（`en`）核心工作區文案並安全回退至 `en`；外框／說明／安裝／更新／意見連結維持全 18 語系，`tools/directory-names.json` 已填齊 18 語系簡短名稱。正式轉正（移除 `Beta` 標記）前須補齊核心介面 18 語並通過 5 角色 Persona QA。
- **安全改名鐵律**：
  - 預設採跨系統最嚴格檢查（`universal`：攔截 Windows 非法字元、結尾點／空白、保留名、>255 字與大小寫不敏感重名衝突）。
  - 出現任何衝突、非法字元或正規表達式錯誤時紅燈阻擋改名與改名腳本下載。
  - 互調／循環改名與僅改大小寫一律走兩階段暫存名稱安全交換；原地改名須在執行前檢查 `FileSystemFileHandle.move()` 並先自動下載還原腳本。
- **R053 分享二分與許願箱**：本工具屬純個人本機工具，分享按鈕收進「？」說明頁頂端（不放主頁）；「？」頁底部保留低調意見許願箱連結指向 `https://peterkuo.github.io/webApps/feedback/?app=batch-renamer&v=v001&lang=...`（`verify.mjs` 僅放行精確前綴）。

## 開發與驗收指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs tools/renamer.test.mjs
node tools/preview.mjs
```

- 發布流程遵循 `../webapp-kit/publishing.md`；新 App 首發採 GH 單線發布解耦模式（完成本機驗收、乾淨 commit、填齊 `directory-names.json` 與 `docs/HANDOFF.md`、登記 Local 清單並釋鎖後，交由常駐窗口「GH 發布員」統一建倉、推送、啟用 Pages 與投遞 `directory-queue`）。
