'use strict';

const el = id => document.getElementById(id);
const BR = globalThis.BatchRenamer;

const PREF_KEYS = {
  lang: 'batch-renamer.language',
  rules: 'batch-renamer.rules',
  format: 'batch-renamer.format',
  osMode: 'batch-renamer.osMode'
};

const APP_TEXT = {
  en: {
    appTitle: 'Batch Renamer',
    localOnly: 'Local only',
    tabPreview: 'Preview',
    tabRules: 'Rules',
    tabInput: 'Files',
    rulesTitle: 'Rules',
    rulesHint: 'Applied top to bottom. Only rules (never filenames) are saved locally.',
    resetRules: 'Reset',
    addRule: 'Add rule',
    ruleReplace: 'Replace',
    ruleAffix: 'Prefix / Suffix',
    ruleSequence: 'Numbering',
    ruleDate: 'Date',
    ruleCase: 'Case & Clean',
    dropTitle: 'Drop a folder or files here',
    dropSub: 'Zero uploads. Names stay strictly inside your browser.',
    pickFolder: 'Pick folder',
    pickFiles: 'Add files',
    pasteList: 'Paste list',
    loadSample: 'Try example',
    loadSampleFull: 'Load 6 example files',
    clearFiles: 'Clear',
    includeSubfolders: 'Include subfolders',
    sortLabel: 'Sort',
    sortOriginal: 'Original order',
    sortNameAsc: 'Name A → Z',
    sortNameDesc: 'Name Z → A',
    sortMtimeAsc: 'Date oldest first',
    sortMtimeDesc: 'Date newest first',
    osLabel: 'Check',
    osUniversal: 'Cross-OS safe',
    osPosix: 'POSIX only',
    previewTitle: 'Preview',
    statTotal: 'total',
    statChanged: 'changed',
    statConflicts: 'conflicts',
    statInvalid: 'invalid',
    onlyChanged: 'Changed only',
    emptyHint: 'Drop a folder, add files, or paste a list to see live before-and-after previews.',
    colOriginal: 'Original',
    colNew: 'New',
    colStatus: 'Status',
    showAll: 'Show all',
    downloadRename: 'Rename script',
    downloadUndo: 'Undo script',
    copyNames: 'Copy names',
    applyInPlace: 'Rename in folder',
    undoLast: 'Undo last rename',
    shareApp: 'Share this tool',
    privacyNote: '100% local. File names and folders are never uploaded, saved to storage, or included in statistics or share links.',
    howToTitle: 'How it works',
    howToBody: 'Add files by dragging a folder, picking files, or pasting a list. Chain rules on the left; collisions and invalid OS characters block renaming until fixed. Download a script (.ps1, .bat, or .sh) and place it inside the target folder to run safely, plus an undo script to revert. In Chrome or Edge on desktop, you can also pick a folder and rename in place with automatic two-phase swap safety and an undo script.',
    scriptTip: 'Tip: Cyclic renames (e.g. a→b, b→a) and case-only changes automatically use a safe two-phase temporary rename.',
    pasteTitle: 'Paste filenames',
    pasteDesc: 'One filename per line. Subdirectory paths like sub/photo.jpg are supported.',
    pasteAppend: 'Append to current list',
    cancel: 'Cancel',
    loadList: 'Load list',
    confirmTitle: 'Rename files in folder?',
    confirmSafe: 'An undo script will also be downloaded automatically before renaming begins.',
    confirmGo: 'Download undo & rename',
    // Dynamic labels
    findLabel: 'Find',
    replaceWithLabel: 'Replace with',
    scopeLabel: 'Apply to',
    scopeStem: 'Name only',
    scopeFull: 'Name + ext',
    scopeExt: 'Extension',
    regexFlag: 'Regex',
    caseFlag: 'Case sensitive',
    globalFlag: 'Replace all',
    prefixLabel: 'Prefix',
    suffixLabel: 'Suffix',
    positionLabel: 'Position',
    posPrefix: 'Before name',
    posSuffix: 'After name',
    posReplace: 'Replace name',
    startLabel: 'Start',
    stepLabel: 'Step',
    padLabel: 'Digits',
    sepLabel: 'Separator',
    dateSourceLabel: 'Date from',
    dateMtime: 'File modified',
    dateToday: 'Today',
    dateFormatLabel: 'Format',
    caseModeLabel: 'Transform',
    caseKeep: 'Keep as is',
    caseTrim: 'Trim & collapse spaces',
    caseLower: 'lowercase',
    caseUpper: 'UPPERCASE',
    caseTitle: 'Title Case',
    caseKebab: 'kebab-case',
    caseSnake: 'snake_case',
    caseCamel: 'camelCase',
    extCaseLabel: 'Extension',
    extKeep: 'Keep',
    extLower: 'lowercase',
    extUpper: 'UPPERCASE',
    moveUp: 'Move up',
    moveDown: 'Move down',
    duplicateRule: 'Duplicate rule',
    removeRule: 'Remove rule',
    enableRule: 'Enable rule',
    statusOk: 'Rename',
    statusSame: 'Unchanged',
    statusConflict: 'Duplicate',
    statusEmpty: 'Empty name',
    statusDots: 'Invalid "."',
    statusInvalidChar: 'Illegal char',
    statusTrailingChar: 'Ends with dot/space',
    statusReserved: 'Reserved OS name',
    statusTooLong: 'Over 255 chars',
    blockedMsg: 'Blocked: fix {n} issue(s) (duplicate, illegal name, or invalid regex) before renaming.',
    moreRowsMsg: 'Showing first {shown} of {total} files. All files are still validated and exported.',
    badgeFolderRw: 'Folder ready for in-place rename',
    badgeFolderRo: 'Read-only preview — use script to rename',
    badgeList: 'Pasted list — use script to rename',
    badgeSample: 'Example list — try rules safely',
    toastCopied: 'Copied {n} filename(s)',
    toastCopyFail: 'Copy failed',
    toastShareCopied: 'Link copied',
    toastScriptDownloaded: 'Downloaded {name}',
    toastRulesReset: 'Rules reset',
    toastSampleLoaded: 'Loaded {n} example files',
    toastListLoaded: 'Loaded {n} file(s)',
    toastRenamed: 'Renamed {n} file(s). Undo script saved.',
    toastUndone: 'Reverted {n} file(s)',
    toastMoveUnsupported: 'This browser cannot move files in place safely. Please download the rename script instead.',
    toastPermDenied: 'Write permission was declined. You can still download the rename script.',
    toastInPlaceFailed: 'Rename stopped: {msg}',
    confirmSummary: 'Rename {n} file(s) inside "{folder}"? Two-phase safe swap will run if needed.',
    folderUnsupported: 'Folder picker not available here — use Add files, Paste list, or drag a folder.'
  },
  'zh-TW': {
    appTitle: '批次改檔名助手',
    localOnly: '本機零上傳',
    tabPreview: '預覽',
    tabRules: '規則',
    tabInput: '檔案',
    rulesTitle: '規則鏈',
    rulesHint: '由上而下依序套用。本機只保存規則，絕不保存檔名。',
    resetRules: '重設規則',
    addRule: '新增規則',
    ruleReplace: '尋找取代',
    ruleAffix: '前後綴',
    ruleSequence: '流水號',
    ruleDate: '日期',
    ruleCase: '大小寫整理',
    dropTitle: '拖放資料夾或檔案到這裡',
    dropSub: '100% 本機處理，絕不上傳任何檔名或內容。',
    pickFolder: '選取資料夾',
    pickFiles: '加入檔案',
    pasteList: '貼上清單',
    loadSample: '載入範例',
    loadSampleFull: '載入 6 筆範例檔名',
    clearFiles: '清空',
    includeSubfolders: '含子資料夾',
    sortLabel: '排序',
    sortOriginal: '原始順序',
    sortNameAsc: '名稱 A → Z',
    sortNameDesc: '名稱 Z → A',
    sortMtimeAsc: '日期舊到新',
    sortMtimeDesc: '日期新到舊',
    osLabel: '檢查',
    osUniversal: '跨系統安全',
    osPosix: '僅 POSIX',
    previewTitle: '即時預覽',
    statTotal: '總數',
    statChanged: '將變更',
    statConflicts: '重名',
    statInvalid: '非法',
    onlyChanged: '只看變更',
    emptyHint: '拖放資料夾、加入檔案或貼上清單，即可即時看到改名前後對照。',
    colOriginal: '原檔名',
    colNew: '新檔名',
    colStatus: '狀態',
    showAll: '顯示全部',
    downloadRename: '下載改名腳本',
    downloadUndo: '下載還原腳本',
    copyNames: '複製新檔名',
    applyInPlace: '安全原地改名',
    undoLast: '還原上次改名',
    shareApp: '分享這個工具',
    privacyNote: '100% 本機運算。檔名與資料夾內容絕不上傳、不存入瀏覽器儲存空間，也不會寫入統計或分享連結。',
    howToTitle: '使用方式',
    howToBody: '拖放資料夾、選取檔案或貼上清單，在左側組合改名規則積木；若出現重名衝突或系統非法字元會亮紅燈阻擋。所有瀏覽器皆可下載 .ps1、.bat 或 .sh 改名腳本與還原腳本，放進目標資料夾執行即可。在電腦版 Chrome／Edge 可選取資料夾，於自動下載還原腳本後執行安全原地改名。',
    scriptTip: '小提示：互調檔名（如 a→b、b→a）或只改大小寫時，會自動改用兩階段暫存名稱安全交換。',
    pasteTitle: '貼上檔名清單',
    pasteDesc: '每行一個檔名，支援子資料夾相對路徑（例如 sub/photo.jpg）。',
    pasteAppend: '附加到目前清單',
    cancel: '取消',
    loadList: '載入清單',
    confirmTitle: '確定要在資料夾內原地改名？',
    confirmSafe: '開始前會自動先下載一份一鍵還原腳本，確保隨時可回復。',
    confirmGo: '下載還原並改名',
    findLabel: '尋找',
    replaceWithLabel: '取代為',
    scopeLabel: '範圍',
    scopeStem: '僅檔名',
    scopeFull: '含副檔名',
    scopeExt: '僅副檔名',
    regexFlag: '正規表達式',
    caseFlag: '區分大小寫',
    globalFlag: '全部取代',
    prefixLabel: '前綴',
    suffixLabel: '後綴',
    positionLabel: '位置',
    posPrefix: '檔名前',
    posSuffix: '檔名後',
    posReplace: '取代檔名',
    startLabel: '起始',
    stepLabel: '間距',
    padLabel: '補零位數',
    sepLabel: '分隔符號',
    dateSourceLabel: '日期來源',
    dateMtime: '檔案修改日',
    dateToday: '今天',
    dateFormatLabel: '格式',
    caseModeLabel: '轉換方式',
    caseKeep: '保持原樣',
    caseTrim: '去除多餘空白',
    caseLower: '全部小寫',
    caseUpper: '全部大寫',
    caseTitle: '單字首大寫',
    caseKebab: 'kebab-case',
    caseSnake: 'snake_case',
    caseCamel: 'camelCase',
    extCaseLabel: '副檔名',
    extKeep: '不變',
    extLower: '小寫',
    extUpper: '大寫',
    moveUp: '上移',
    moveDown: '下移',
    duplicateRule: '複製規則',
    removeRule: '刪除規則',
    enableRule: '啟用規則',
    statusOk: '變更',
    statusSame: '未變',
    statusConflict: '重名衝突',
    statusEmpty: '空檔名',
    statusDots: '無效 "."',
    statusInvalidChar: '非法字元',
    statusTrailingChar: '結尾點／空白',
    statusReserved: '系統保留名',
    statusTooLong: '超過 255 字',
    blockedMsg: '已阻擋：請先修正 {n} 個問題（重名衝突、非法檔名或無效正規表達式）。',
    moreRowsMsg: '目前顯示前 {shown} 筆（共 {total} 筆），全部項目皆已驗證並會完整輸出。',
    badgeFolderRw: '已開啟資料夾，可安全原地改名',
    badgeFolderRo: '唯讀預覽 — 請下載腳本執行改名',
    badgeList: '文字清單 — 請下載腳本執行改名',
    badgeSample: '範例資料 — 可安心測試規則',
    toastCopied: '已複製 {n} 筆新檔名',
    toastCopyFail: '複製失敗',
    toastShareCopied: '已複製連結',
    toastScriptDownloaded: '已下載 {name}',
    toastRulesReset: '規則已重設',
    toastSampleLoaded: '已載入 {n} 筆範例檔名',
    toastListLoaded: '已載入 {n} 筆檔案',
    toastRenamed: '已完成 {n} 筆改名，並已下載還原腳本',
    toastUndone: '已還原 {n} 筆檔名',
    toastMoveUnsupported: '此瀏覽器不支援安全的原子改名 API，請改下載腳本執行。',
    toastPermDenied: '未授與寫入權限，您仍可下載改名腳本執行。',
    toastInPlaceFailed: '已中止：{msg}',
    confirmSummary: '即將在「{folder}」內修改 {n} 個檔案（必要時自動採用兩階段安全交換）。',
    folderUnsupported: '目前環境不支援選取資料夾，請改用加入檔案、貼上清單或拖放資料夾。'
  }
};

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function ui(key, vars) {
  const code = currentLang();
  const dict = APP_TEXT[code] || APP_TEXT.en;
  let str = dict[key] ?? APP_TEXT.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replaceAll('{' + k + '}', String(v));
  }
  return str;
}

// Persistent state: NEVER stores user filenames or folder contents.
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(PREF_KEYS.lang)); } catch {}

let rules = loadRules();
let items = []; // { id, path, lastModified, handle?, parentHandle?, name? }
let itemCounter = 1;
let dirHandle = null; // FileSystemDirectoryHandle when opened via Pick Folder
let sourceKind = 'none'; // 'none' | 'folder-rw' | 'folder-ro' | 'list' | 'sample'
let showAllRows = false;
let lastEvaluation = { rows: [], ruleErrors: new Map(), stats: { total: 0, changed: 0, unchanged: 0, conflicts: 0, invalid: 0, ruleErrors: 0, blocked: false } };
let lastRenameRecord = null; // { handle, ops: [{ oldPath, newPath }] } for 1-click undo
let busy = false;
let toastTimer = 0;

// Installed-app update guard lives in site.js (canApplyUpdate reads items & busy).

function loadRules() {
  try {
    const raw = localStorage.getItem(PREF_KEYS.rules);
    if (raw) {
      const parsed = JSON.parse(raw);
      return BR.sanitizeRules(parsed);
    }
  } catch {}
  return [BR.createRule('replace')];
}

function saveRules() {
  try { localStorage.setItem(PREF_KEYS.rules, JSON.stringify(rules)); } catch {}
}

function detectDefaultFormat() {
  try {
    const saved = localStorage.getItem(PREF_KEYS.format);
    if (saved === 'ps1' || saved === 'bat' || saved === 'sh') return saved;
  } catch {}
  const ua = (navigator.userAgent || '').toLowerCase();
  return ua.includes('win') ? 'ps1' : 'sh';
}

function loadOsMode() {
  try {
    const saved = localStorage.getItem(PREF_KEYS.osMode);
    if (saved === 'universal' || saved === 'posix') return saved;
  } catch {}
  return 'universal';
}

function showToast(message, durationMs = 1800) {
  const toast = el('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

// Header & i18n setup
const language = el('language');
const helpDialog = el('helpDialog');
const pasteDialog = el('pasteDialog');
const confirmDialog = el('confirmDialog');
const workbench = document.querySelector('.workbench');

el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

el('scriptFormat').value = detectDefaultFormat();
el('osMode').value = loadOsMode();

const canPickDirectory = typeof window.showDirectoryPicker === 'function';
if (!canPickDirectory) {
  el('pickFolder').title = ui('folderUnsupported');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = ui('appTitle');
  el('appTitle').textContent = ui('appTitle');
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const id of ['pasteClose', 'confirmClose']) el(id).setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of document.querySelectorAll('[data-ui]')) node.textContent = ui(node.dataset.ui);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'batch-renamer', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderRules();
  updateSourceBadge();
  renderPreview();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(PREF_KEYS.lang, choice);
    else localStorage.removeItem(PREF_KEYS.lang);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => helpDialog.showModal();

// Mobile tab switching
function setMobileTab(tab) {
  workbench.dataset.mobileView = tab;
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  }
}
el('tabPreview').onclick = () => setMobileTab('preview');
el('tabRules').onclick = () => setMobileTab('rules');
el('tabInput').onclick = () => setMobileTab('input');

// Rule UI helpers
function makeEl(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeIconSvg(pathData) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of pathData) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

function ruleTitleKey(type) {
  if (type === 'replace') return 'ruleReplace';
  if (type === 'affix') return 'ruleAffix';
  if (type === 'sequence') return 'ruleSequence';
  if (type === 'date') return 'ruleDate';
  return 'ruleCase';
}

function buildField(labelKey, inputNode) {
  const wrap = makeEl('label', 'field');
  wrap.append(makeEl('span', '', ui(labelKey)), inputNode);
  return wrap;
}

function buildTextInput(value, onChange, mono = true) {
  const input = document.createElement('input');
  input.type = 'text';
  input.dir = 'ltr';
  input.spellcheck = false;
  input.value = value ?? '';
  if (mono) input.className = 'mono';
  input.addEventListener('input', () => {
    onChange(input.value);
    saveRules();
    evaluateAndRender();
  });
  return input;
}

function buildNumberInput(value, min, max, onChange) {
  const input = document.createElement('input');
  input.type = 'number';
  input.dir = 'ltr';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.addEventListener('input', () => {
    const n = Number(input.value);
    if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, Math.trunc(n))));
    saveRules();
    evaluateAndRender();
  });
  return input;
}

function buildSelect(options, value, onChange) {
  const sel = document.createElement('select');
  for (const [val, labelKey] of options) {
    sel.add(new Option(ui(labelKey), val));
  }
  sel.value = value;
  sel.addEventListener('change', () => {
    onChange(sel.value);
    saveRules();
    evaluateAndRender();
  });
  return sel;
}

function buildFlag(labelKey, checked, onChange) {
  const lbl = makeEl('label', 'flag-check');
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = Boolean(checked);
  cb.addEventListener('change', () => {
    onChange(cb.checked);
    saveRules();
    evaluateAndRender();
  });
  lbl.append(cb, makeEl('span', '', ui(labelKey)));
  return lbl;
}

function renderRules() {
  const list = el('rulesList');
  list.replaceChildren();
  el('ruleCount').textContent = String(rules.length);
  el('tabRulesCount').textContent = String(rules.length);

  rules.forEach((rule, index) => {
    const errText = lastEvaluation.ruleErrors.get(rule.id);
    const card = makeEl('div', 'rule-card' + (!rule.enabled ? ' disabled' : '') + (errText ? ' has-error' : ''));
    card.dataset.ruleId = rule.id;

    // Header
    const head = makeEl('div', 'rule-head');
    const toggle = makeEl('label', 'rule-toggle');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = rule.enabled;
    cb.setAttribute('aria-label', ui('enableRule'));
    cb.onchange = () => {
      rule.enabled = cb.checked;
      card.classList.toggle('disabled', !rule.enabled);
      saveRules();
      evaluateAndRender();
    };
    const idxTag = makeEl('span', 'rule-index', '#' + (index + 1));
    idxTag.dir = 'ltr';
    toggle.append(cb, idxTag, makeEl('span', '', ui(ruleTitleKey(rule.type))));

    const ctrls = makeEl('div', 'rule-controls');
    const upBtn = makeEl('button', 'icon-btn');
    upBtn.type = 'button';
    upBtn.disabled = index === 0;
    upBtn.setAttribute('aria-label', ui('moveUp'));
    upBtn.appendChild(makeIconSvg(['M5 12l5-5 5 5']));
    upBtn.onclick = () => {
      if (index === 0) return;
      [rules[index - 1], rules[index]] = [rules[index], rules[index - 1]];
      saveRules();
      evaluateAndRender();
      renderRules();
    };

    const downBtn = makeEl('button', 'icon-btn');
    downBtn.type = 'button';
    downBtn.disabled = index === rules.length - 1;
    downBtn.setAttribute('aria-label', ui('moveDown'));
    downBtn.appendChild(makeIconSvg(['M5 8l5 5 5-5']));
    downBtn.onclick = () => {
      if (index >= rules.length - 1) return;
      [rules[index], rules[index + 1]] = [rules[index + 1], rules[index]];
      saveRules();
      evaluateAndRender();
      renderRules();
    };

    const dupBtn = makeEl('button', 'icon-btn');
    dupBtn.type = 'button';
    dupBtn.setAttribute('aria-label', ui('duplicateRule'));
    dupBtn.appendChild(makeIconSvg(['M7 7h8v8H7z', 'M5 13H4V4h9v1']));
    dupBtn.onclick = () => {
      const { id: _ignored, ...rest } = rule;
      rules.splice(index + 1, 0, BR.createRule(rule.type, rest));
      saveRules();
      evaluateAndRender();
      renderRules();
    };

    const delBtn = makeEl('button', 'icon-btn del');
    delBtn.type = 'button';
    delBtn.setAttribute('aria-label', ui('removeRule'));
    delBtn.appendChild(makeIconSvg(['M5 5l10 10M15 5L5 15']));
    delBtn.onclick = () => {
      rules.splice(index, 1);
      if (!rules.length) rules.push(BR.createRule('replace'));
      saveRules();
      evaluateAndRender();
      renderRules();
    };

    ctrls.append(upBtn, downBtn, dupBtn, delBtn);
    head.append(toggle, ctrls);
    card.appendChild(head);

    // Body fields
    const fields = makeEl('div', 'rule-fields');
    if (rule.type === 'replace') {
      const row = makeEl('div', 'rule-row');
      row.append(
        buildField('findLabel', buildTextInput(rule.find, v => { rule.find = v; })),
        buildField('replaceWithLabel', buildTextInput(rule.replace, v => { rule.replace = v; }))
      );
      fields.appendChild(row);
      const flags = makeEl('div', 'rule-flags');
      flags.append(
        buildFlag('regexFlag', rule.regex, v => { rule.regex = v; }),
        buildFlag('caseFlag', rule.caseSensitive, v => { rule.caseSensitive = v; }),
        buildFlag('globalFlag', rule.global, v => { rule.global = v; })
      );
      fields.appendChild(flags);
      fields.appendChild(buildField('scopeLabel', buildSelect([
        ['stem', 'scopeStem'],
        ['full', 'scopeFull'],
        ['ext', 'scopeExt']
      ], rule.scope, v => { rule.scope = v; })));
    } else if (rule.type === 'affix') {
      const row = makeEl('div', 'rule-row');
      row.append(
        buildField('prefixLabel', buildTextInput(rule.prefix, v => { rule.prefix = v; })),
        buildField('suffixLabel', buildTextInput(rule.suffix, v => { rule.suffix = v; }))
      );
      fields.appendChild(row);
      fields.appendChild(buildField('scopeLabel', buildSelect([
        ['stem', 'scopeStem'],
        ['full', 'scopeFull']
      ], rule.scope, v => { rule.scope = v; })));
    } else if (rule.type === 'sequence') {
      const row1 = makeEl('div', 'rule-row');
      row1.append(
        buildField('positionLabel', buildSelect([
          ['suffix', 'posSuffix'],
          ['prefix', 'posPrefix'],
          ['replace', 'posReplace']
        ], rule.position, v => { rule.position = v; })),
        buildField('sepLabel', buildTextInput(rule.separator, v => { rule.separator = v; }))
      );
      const row2 = makeEl('div', 'rule-row triple');
      row2.append(
        buildField('startLabel', buildNumberInput(rule.start, 0, 999999, v => { rule.start = v; })),
        buildField('stepLabel', buildNumberInput(rule.step, 1, 9999, v => { rule.step = v; })),
        buildField('padLabel', buildNumberInput(rule.pad, 1, 8, v => { rule.pad = v; }))
      );
      fields.append(row1, row2);
    } else if (rule.type === 'date') {
      const row1 = makeEl('div', 'rule-row');
      row1.append(
        buildField('positionLabel', buildSelect([
          ['prefix', 'posPrefix'],
          ['suffix', 'posSuffix']
        ], rule.position, v => { rule.position = v; })),
        buildField('dateSourceLabel', buildSelect([
          ['mtime', 'dateMtime'],
          ['today', 'dateToday']
        ], rule.source, v => { rule.source = v; }))
      );
      const row2 = makeEl('div', 'rule-row');
      row2.append(
        buildField('dateFormatLabel', buildSelect([
          ['YYYY-MM-DD', 'YYYY-MM-DD'],
          ['YYYYMMDD', 'YYYYMMDD'],
          ['YYYY_MM_DD', 'YYYY_MM_DD']
        ].map(([v]) => [v, v]), rule.format, v => { rule.format = v; })),
        buildField('sepLabel', buildTextInput(rule.separator, v => { rule.separator = v; }))
      );
      fields.append(row1, row2);
    } else if (rule.type === 'case') {
      const row = makeEl('div', 'rule-row');
      row.append(
        buildField('caseModeLabel', buildSelect([
          ['trim-spaces', 'caseTrim'],
          ['lower', 'caseLower'],
          ['upper', 'caseUpper'],
          ['title', 'caseTitle'],
          ['kebab', 'caseKebab'],
          ['snake', 'caseSnake'],
          ['camel', 'caseCamel'],
          ['keep', 'caseKeep']
        ], rule.mode, v => { rule.mode = v; })),
        buildField('extCaseLabel', buildSelect([
          ['lower', 'extLower'],
          ['upper', 'extUpper'],
          ['keep', 'extKeep']
        ], rule.extCase, v => { rule.extCase = v; }))
      );
      fields.appendChild(row);
      fields.appendChild(buildField('scopeLabel', buildSelect([
        ['stem', 'scopeStem'],
        ['full', 'scopeFull']
      ], rule.scope, v => { rule.scope = v; })));
    }

    card.appendChild(fields);
    if (errText) {
      const errNode = makeEl('p', 'rule-error', errText);
      errNode.dir = 'ltr';
      errNode.dataset.errFor = rule.id;
      card.appendChild(errNode);
    }
    list.appendChild(card);
  });
}

function addRule(type) {
  rules.push(BR.createRule(type));
  saveRules();
  evaluateAndRender();
  renderRules();
}

el('addReplace').onclick = () => addRule('replace');
el('addAffix').onclick = () => addRule('affix');
el('addSequence').onclick = () => addRule('sequence');
el('addDate').onclick = () => addRule('date');
el('addCase').onclick = () => addRule('case');
el('resetRules').onclick = () => {
  rules = [BR.createRule('replace')];
  saveRules();
  evaluateAndRender();
  renderRules();
  showToast(ui('toastRulesReset'));
};

// Preview & evaluation
function updateSourceBadge() {
  const badge = el('sourceBadge');
  if (sourceKind === 'none' || !items.length) {
    badge.hidden = true;
    badge.textContent = '';
    return;
  }
  badge.hidden = false;
  badge.classList.toggle('readonly', sourceKind !== 'folder-rw');
  if (sourceKind === 'folder-rw') badge.textContent = ui('badgeFolderRw');
  else if (sourceKind === 'folder-ro') badge.textContent = ui('badgeFolderRo');
  else if (sourceKind === 'sample') badge.textContent = ui('badgeSample');
  else badge.textContent = ui('badgeList');
}

function renderDiffCell(oldText, newText, isNew) {
  const frag = document.createDocumentFragment();
  const { prefix, oldMid, newMid, suffix } = BR.diffSegments(oldText, newText);
  if (prefix) frag.append(document.createTextNode(prefix));
  if (isNew && newMid) frag.append(makeEl('span', 'diff-ins', newMid));
  if (!isNew && oldMid) frag.append(makeEl('span', 'diff-del', oldMid));
  if (suffix) frag.append(document.createTextNode(suffix));
  return frag;
}

function syncRuleErrorBadges() {
  for (const card of document.querySelectorAll('.rule-card')) {
    const id = card.dataset.ruleId;
    const err = lastEvaluation.ruleErrors.get(id);
    card.classList.toggle('has-error', Boolean(err));
    const prev = card.querySelector('.rule-error');
    if (err) {
      if (prev) prev.textContent = err;
      else {
        const node = makeEl('p', 'rule-error', err);
        node.dir = 'ltr';
        card.appendChild(node);
      }
    } else if (prev) {
      prev.remove();
    }
  }
}

function evaluateAndRender() {
  const sorted = BR.sortItems(items, el('sortMode').value);
  lastEvaluation = BR.evaluateBatch(sorted, rules, { osMode: el('osMode').value });
  syncRuleErrorBadges();
  renderPreview();
}

function renderPreview() {
  const { rows, stats } = lastEvaluation;
  el('statTotal').textContent = String(stats.total);
  el('statChanged').textContent = String(stats.changed);
  el('tabPreviewCount').textContent = String(stats.total);
  el('statConflicts').textContent = String(stats.conflicts);
  el('statInvalid').textContent = String(stats.invalid);
  el('statConflictWrap').hidden = stats.conflicts === 0;
  el('statInvalidWrap').hidden = stats.invalid === 0;

  const issueTotal = stats.conflicts + stats.invalid + stats.ruleErrors;
  const banner = el('blockingBanner');
  if (issueTotal > 0) {
    banner.hidden = false;
    banner.textContent = ui('blockedMsg', { n: issueTotal });
  } else {
    banner.hidden = true;
  }

  const hasRows = rows.length > 0;
  el('emptyState').hidden = hasRows;
  el('previewTable').hidden = !hasRows;

  const onlyChanged = el('onlyChanged').checked;
  const filtered = onlyChanged
    ? rows.filter(r => r.changed || r.conflict || r.issues.length > 0)
    : rows;

  const limit = showAllRows ? filtered.length : 300;
  const visible = filtered.slice(0, limit);

  const tbody = el('previewBody');
  tbody.replaceChildren();
  visible.forEach((row, i) => {
    const tr = document.createElement('tr');
    const isErr = row.conflict || row.issues.length > 0;
    tr.className = isErr ? 'is-error' : (row.changed ? 'is-changed' : 'is-unchanged');

    const tdIdx = makeEl('td', 'col-idx', String(i + 1));
    tdIdx.dir = 'ltr';

    const tdOld = makeEl('td', 'col-old');
    tdOld.dir = 'ltr';
    if (row.dir) tdOld.append(makeEl('span', 'file-dir', row.dir));
    tdOld.append(row.changed ? renderDiffCell(row.oldName, row.newName, false) : document.createTextNode(row.oldName));

    const tdArrow = makeEl('td', 'col-arrow', '→');
    tdArrow.setAttribute('aria-hidden', 'true');

    const tdNew = makeEl('td', 'col-new');
    tdNew.dir = 'ltr';
    if (row.changed || isErr) {
      const mobileOld = makeEl('span', 'mobile-old-line', row.dir + row.oldName + ' →');
      tdNew.append(mobileOld);
    }
    if (row.dir) tdNew.append(makeEl('span', 'file-dir', row.dir));
    tdNew.append(row.changed ? renderDiffCell(row.oldName, row.newName, true) : document.createTextNode(row.newName));

    const tdStatus = makeEl('td', 'col-status');
    let statusCls = 'status-same';
    let statusText = ui('statusSame');
    if (row.conflict) {
      statusCls = 'status-err';
      statusText = ui('statusConflict');
    } else if (row.issues.length) {
      statusCls = 'status-err';
      const first = row.issues[0];
      statusText = ui('status' + first[0].toUpperCase() + first.slice(1));
    } else if (row.changed) {
      statusCls = 'status-ok';
      statusText = ui('statusOk');
    }
    const tag = makeEl('span', 'status-tag ' + statusCls);
    tag.append(makeEl('span', 'status-dot'), document.createTextNode(statusText));
    tdStatus.appendChild(tag);

    tr.append(tdIdx, tdOld, tdArrow, tdNew, tdStatus);
    tbody.appendChild(tr);
  });

  const moreBar = el('moreRowsBar');
  if (filtered.length > visible.length) {
    moreBar.hidden = false;
    el('moreRowsNote').textContent = ui('moreRowsMsg', { shown: visible.length, total: filtered.length });
  } else {
    moreBar.hidden = true;
  }

  // Action buttons state
  const canExport = stats.changed > 0 && !stats.blocked;
  el('downloadRename').disabled = !canExport;
  el('downloadUndo').disabled = !canExport;
  el('copyNewNames').disabled = rows.length === 0 || stats.blocked;

  const applyBtn = el('applyInPlace');
  if (sourceKind === 'folder-rw' && dirHandle) {
    applyBtn.hidden = false;
    applyBtn.disabled = !canExport || busy;
  } else {
    applyBtn.hidden = true;
  }
  el('undoLast').hidden = !(lastRenameRecord && lastRenameRecord.handle);
}

el('showAllRows').onclick = () => {
  showAllRows = true;
  renderPreview();
};
el('onlyChanged').onchange = () => {
  showAllRows = false;
  renderPreview();
};
el('sortMode').onchange = () => evaluateAndRender();
el('osMode').onchange = () => {
  try { localStorage.setItem(PREF_KEYS.osMode, el('osMode').value); } catch {}
  evaluateAndRender();
};
el('scriptFormat').onchange = () => {
  try { localStorage.setItem(PREF_KEYS.format, el('scriptFormat').value); } catch {}
};

// File loading helpers
function resetWorkspaceItems(newItems, kind, handle = null) {
  items = newItems;
  dirHandle = handle;
  sourceKind = kind;
  showAllRows = false;
  if (kind !== 'folder-rw') lastRenameRecord = null;
  updateSourceBadge();
  evaluateAndRender();
  if (window.innerWidth < 900 && newItems.length) setMobileTab('preview');
}

function loadSampleFiles() {
  const now = Date.now();
  const sample = [
    { path: 'IMG_20260101_001.JPG', lastModified: now - 86400000 * 12 },
    { path: 'IMG_20260101_002.JPG', lastModified: now - 86400000 * 10 },
    { path: 'Kyoto   trip  final (1).JPG', lastModified: now - 86400000 * 7 },
    { path: 'Kyoto   trip  final (2).JPG', lastModified: now - 86400000 * 5 },
    { path: 'receipt-scan_draft.pdf', lastModified: now - 86400000 * 3 },
    { path: 'meeting notes   v2.txt', lastModified: now - 86400000 * 1 }
  ].map(f => ({ id: 'f' + (itemCounter++), ...f }));
  // Give first-time visitors a subtle instant preview if they only have an empty replace rule.
  if (rules.length === 1 && rules[0].type === 'replace' && !rules[0].find && !rules[0].replace) {
    rules = [
      BR.createRule('case', { mode: 'trim-spaces', extCase: 'lower', scope: 'stem' }),
      BR.createRule('replace', { find: ' ', replace: '_', scope: 'stem' })
    ];
    saveRules();
    renderRules();
  }
  resetWorkspaceItems(sample, 'sample', null);
  showToast(ui('toastSampleLoaded', { n: sample.length }));
}

el('loadSample').onclick = loadSampleFiles;
el('emptySample').onclick = loadSampleFiles;
el('clearFiles').onclick = () => {
  lastRenameRecord = null;
  resetWorkspaceItems([], 'none', null);
};

// Paste modal
el('openPaste').onclick = () => {
  el('pasteArea').value = '';
  pasteDialog.showModal();
  el('pasteArea').focus();
};
el('pasteApply').onclick = () => {
  const lines = el('pasteArea').value
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);
  if (!lines.length) {
    pasteDialog.close();
    return;
  }
  const added = lines.map(path => ({ id: 'f' + (itemCounter++), path, lastModified: null }));
  const next = el('pasteAppend').checked ? items.concat(added) : added;
  pasteDialog.close();
  resetWorkspaceItems(next, 'list', null);
  showToast(ui('toastListLoaded', { n: added.length }));
};

// Standard file picker (works everywhere including mobile)
el('pickFiles').onclick = () => el('fileInput').click();
el('fileInput').onchange = () => {
  const fileList = [...(el('fileInput').files || [])];
  el('fileInput').value = '';
  if (!fileList.length) return;
  const loaded = fileList.map(f => ({
    id: 'f' + (itemCounter++),
    path: f.webkitRelativePath || f.name,
    lastModified: f.lastModified || null
  }));
  resetWorkspaceItems(loaded, 'folder-ro', null);
  showToast(ui('toastListLoaded', { n: loaded.length }));
};

// File System Access API folder picker (optional in-place rename)
async function readDirectoryHandle(handle, prefix, includeSub) {
  const out = [];
  for await (const [name, entry] of handle.entries()) {
    if (entry.kind === 'file') {
      let lastModified = null;
      try {
        const f = await entry.getFile();
        lastModified = f.lastModified || null;
      } catch {}
      out.push({
        id: 'f' + (itemCounter++),
        path: prefix + name,
        name,
        lastModified,
        handle: entry,
        parentHandle: handle
      });
    } else if (entry.kind === 'directory' && includeSub) {
      const sub = await readDirectoryHandle(entry, prefix + name + '/', true);
      out.push(...sub);
    }
  }
  return out;
}

el('pickFolder').onclick = async () => {
  if (!canPickDirectory) {
    showToast(ui('folderUnsupported'), 2800);
    return;
  }
  try {
    const handle = await window.showDirectoryPicker({ mode: 'read' });
    const includeSub = el('includeSubfolders').checked;
    const loaded = await readDirectoryHandle(handle, '', includeSub);
    resetWorkspaceItems(loaded, 'folder-rw', handle);
    showToast(ui('toastListLoaded', { n: loaded.length }));
  } catch (err) {
    if (err?.name !== 'AbortError') showToast(err?.message || ui('folderUnsupported'), 2800);
  }
};

// Drag & Drop support (files and folders)
async function collectEntryFiles(entry, relDir, includeSub, isRootDir) {
  if (entry.isFile) {
    return new Promise(resolve => {
      entry.file(
        f => resolve([{ id: 'f' + (itemCounter++), path: relDir + f.name, lastModified: f.lastModified || null }]),
        () => resolve([{ id: 'f' + (itemCounter++), path: relDir + entry.name, lastModified: null }])
      );
    });
  }
  if (entry.isDirectory && (isRootDir || includeSub)) {
    const reader = entry.createReader();
    const collected = [];
    const readChunk = () => new Promise(resolve => reader.readEntries(resolve, () => resolve([])));
    const nextDir = isRootDir ? '' : relDir + entry.name + '/';
    let batch;
    while ((batch = await readChunk()).length > 0) {
      for (const child of batch) {
        if (child.isFile || (child.isDirectory && includeSub)) {
          collected.push(...await collectEntryFiles(child, nextDir, includeSub, false));
        }
      }
    }
    return collected;
  }
  return [];
}

const dropzone = el('dropzone');
const sourceArea = el('sourceArea');
for (const zone of [dropzone, sourceArea]) {
  zone.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  zone.addEventListener('dragleave', e => {
    if (!zone.contains(e.relatedTarget)) dropzone.classList.remove('drag-over');
  });
  zone.addEventListener('drop', async e => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const includeSub = el('includeSubfolders').checked;
    const dtItems = [...(e.dataTransfer?.items || [])];
    const hasEntryApi = dtItems.some(it => typeof it.webkitGetAsEntry === 'function');
    if (hasEntryApi) {
      const results = [];
      for (const it of dtItems) {
        const entry = it.webkitGetAsEntry?.();
        if (!entry) continue;
        results.push(...await collectEntryFiles(entry, '', includeSub, entry.isDirectory));
      }
      if (results.length) {
        resetWorkspaceItems(results, 'folder-ro', null);
        showToast(ui('toastListLoaded', { n: results.length }));
        return;
      }
    }
    const rawFiles = [...(e.dataTransfer?.files || [])];
    if (!rawFiles.length) return;
    const loaded = rawFiles.map(f => ({
      id: 'f' + (itemCounter++),
      path: f.webkitRelativePath || f.name,
      lastModified: f.lastModified || null
    }));
    resetWorkspaceItems(loaded, 'folder-ro', null);
    showToast(ui('toastListLoaded', { n: loaded.length }));
  });
}

// Script downloads
function triggerDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadScript(undo) {
  const { rows, stats } = lastEvaluation;
  if (!stats.changed || stats.blocked) return;
  const fmt = el('scriptFormat').value;
  const osMode = el('osMode').value;
  const dateLabel = new Date().toISOString().slice(0, 10);
  const script = BR.generateScript(rows, fmt, { undo, osMode, dateLabel });
  const name = (undo ? 'undo-rename-' : 'batch-rename-') + dateLabel + '.' + fmt;
  triggerDownload(name, script);
  showToast(ui('toastScriptDownloaded', { name }));
}

el('downloadRename').onclick = () => downloadScript(false);
el('downloadUndo').onclick = () => downloadScript(true);

el('copyNewNames').onclick = async () => {
  const text = lastEvaluation.rows.map(r => r.newPath).join('\n');
  try {
    await navigator.clipboard.writeText(text);
    showToast(ui('toastCopied', { n: lastEvaluation.rows.length }));
  } catch {
    showToast(ui('toastCopyFail'));
  }
};

// Optional safe in-place rename (File System Access API with two-phase swap & auto undo script)
async function resolveSubdirHandle(rootHandle, dirPath) {
  let curr = rootHandle;
  const parts = dirPath.split('/').filter(Boolean);
  for (const part of parts) {
    curr = await curr.getDirectoryHandle(part);
  }
  return curr;
}

async function executeRenameOps(rootHandle, ops) {
  // Preflight check: ensure browser supports atomic FileSystemFileHandle.move().
  for (const op of ops) {
    const parent = await resolveSubdirHandle(rootHandle, op.dir);
    const fh = await parent.getFileHandle(op.oldName);
    if (typeof fh.move !== 'function') {
      throw Error(ui('toastMoveUnsupported'));
    }
    break; // API capability checked once before mutating anything.
  }
  for (const op of ops) {
    const parent = await resolveSubdirHandle(rootHandle, op.dir);
    const fh = await parent.getFileHandle(op.oldName);
    await fh.move(op.newName);
  }
}

el('applyInPlace').onclick = () => {
  if (!dirHandle || lastEvaluation.stats.blocked || !lastEvaluation.stats.changed) return;
  el('confirmSummary').textContent = ui('confirmSummary', {
    n: lastEvaluation.stats.changed,
    folder: dirHandle.name
  });
  confirmDialog.showModal();
};

el('confirmProceed').onclick = async () => {
  confirmDialog.close();
  if (!dirHandle || busy) return;
  busy = true;
  renderPreview();
  try {
    const perm = await dirHandle.requestPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      showToast(ui('toastPermDenied'), 2800);
      return;
    }
    const { rows } = lastEvaluation;
    const changes = rows.filter(r => r.changed);
    const plan = BR.planSafeRenames(rows, rows.map(r => r.oldPath), { osMode: el('osMode').value });
    // Always download undo script BEFORE touching any file on disk.
    downloadScript(true);
    await executeRenameOps(dirHandle, plan.ops);
    lastRenameRecord = {
      handle: dirHandle,
      rows: changes.map(r => ({ dir: r.dir, oldName: r.oldName, newName: r.newName, oldPath: r.oldPath, newPath: r.newPath }))
    };
    const refreshed = await readDirectoryHandle(dirHandle, '', el('includeSubfolders').checked);
    resetWorkspaceItems(refreshed, 'folder-rw', dirHandle);
    showToast(ui('toastRenamed', { n: changes.length }), 2600);
  } catch (err) {
    showToast(ui('toastInPlaceFailed', { msg: err?.message || 'Error' }), 3400);
  } finally {
    busy = false;
    renderPreview();
  }
};

el('undoLast').onclick = async () => {
  if (!lastRenameRecord?.handle || busy) return;
  busy = true;
  renderPreview();
  try {
    const perm = await lastRenameRecord.handle.requestPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      showToast(ui('toastPermDenied'), 2800);
      return;
    }
    const inverted = BR.invertRows(lastRenameRecord.rows);
    const plan = BR.planSafeRenames(inverted, inverted.map(r => r.oldPath), { osMode: el('osMode').value });
    await executeRenameOps(lastRenameRecord.handle, plan.ops);
    const count = inverted.length;
    const h = lastRenameRecord.handle;
    lastRenameRecord = null;
    const refreshed = await readDirectoryHandle(h, '', el('includeSubfolders').checked);
    resetWorkspaceItems(refreshed, 'folder-rw', h);
    showToast(ui('toastUndone', { n: count }), 2400);
  } catch (err) {
    showToast(ui('toastInPlaceFailed', { msg: err?.message || 'Error' }), 3400);
  } finally {
    busy = false;
    renderPreview();
  }
};

// R053: Share inside Help dialog only (never leaking any local filenames!)
el('shareApp').onclick = async () => {
  const url = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/batch-renamer/'
    : location.origin + location.pathname;
  const shareData = { title: ui('appTitle'), url };
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(shareData);
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    showToast(ui('toastShareCopied'));
  } catch {
    showToast(ui('toastCopyFail'));
  }
};

// Boot
translate();
