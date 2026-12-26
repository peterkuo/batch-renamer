'use strict';

// Pure, zero-dependency batch filename transformation, validation, and script generation engine.
// Shared by the browser UI (globalThis.BatchRenamer) and Node unit tests (module.exports).
(function initBatchRenamer(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BatchRenamer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const RESERVED_WIN = /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;
  const INVALID_CHARS_WIN = /[<>:"/\\|?*\x00-\x1f]/;
  const INVALID_CHARS_POSIX = /[/\x00]/;
  const ALLOWED_TYPES = new Set(['replace', 'affix', 'sequence', 'date', 'case']);
  const ALLOWED_SCOPES = new Set(['stem', 'full', 'ext']);
  const ALLOWED_POSITIONS = new Set(['prefix', 'suffix', 'replace']);
  const ALLOWED_DATE_FORMATS = new Set(['YYYY-MM-DD', 'YYYYMMDD', 'YYYY_MM_DD']);
  const ALLOWED_DATE_SOURCES = new Set(['today', 'mtime']);
  const ALLOWED_CASE_MODES = new Set(['keep', 'lower', 'upper', 'title', 'kebab', 'snake', 'camel', 'trim-spaces']);
  const ALLOWED_EXT_MODES = new Set(['keep', 'lower', 'upper']);

  let seqCounter = 1;
  function makeRuleId() {
    return 'r' + (seqCounter++);
  }

  function createRule(type = 'replace', overrides = {}) {
    const base = { id: makeRuleId(), type: ALLOWED_TYPES.has(type) ? type : 'replace', enabled: true };
    if (base.type === 'replace') {
      return { ...base, find: '', replace: '', regex: false, caseSensitive: false, global: true, scope: 'stem', ...overrides };
    }
    if (base.type === 'affix') {
      return { ...base, prefix: '', suffix: '', scope: 'stem', ...overrides };
    }
    if (base.type === 'sequence') {
      return { ...base, position: 'suffix', start: 1, step: 1, pad: 3, separator: '_', ...overrides };
    }
    if (base.type === 'date') {
      return { ...base, position: 'prefix', source: 'mtime', format: 'YYYY-MM-DD', separator: '_', ...overrides };
    }
    return { ...base, mode: 'trim-spaces', extCase: 'lower', scope: 'stem', ...overrides };
  }

  function sanitizeRules(input) {
    if (!Array.isArray(input)) return [createRule('replace')];
    const clean = [];
    for (const raw of input.slice(0, 40)) {
      if (!raw || typeof raw !== 'object' || !ALLOWED_TYPES.has(raw.type)) continue;
      const enabled = raw.enabled !== false;
      const str = (v, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');
      const int = (v, fallback, min, max) => {
        const n = Number(v);
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, Math.trunc(n)));
      };
      if (raw.type === 'replace') {
        clean.push(createRule('replace', {
          enabled,
          find: str(raw.find, 300),
          replace: str(raw.replace, 300),
          regex: Boolean(raw.regex),
          caseSensitive: Boolean(raw.caseSensitive),
          global: raw.global !== false,
          scope: ALLOWED_SCOPES.has(raw.scope) ? raw.scope : 'stem'
        }));
      } else if (raw.type === 'affix') {
        clean.push(createRule('affix', {
          enabled,
          prefix: str(raw.prefix, 120),
          suffix: str(raw.suffix, 120),
          scope: raw.scope === 'full' ? 'full' : 'stem'
        }));
      } else if (raw.type === 'sequence') {
        clean.push(createRule('sequence', {
          enabled,
          position: ALLOWED_POSITIONS.has(raw.position) ? raw.position : 'suffix',
          start: int(raw.start, 1, 0, 999999),
          step: int(raw.step, 1, 1, 9999),
          pad: int(raw.pad, 3, 1, 8),
          separator: str(raw.separator, 12)
        }));
      } else if (raw.type === 'date') {
        clean.push(createRule('date', {
          enabled,
          position: raw.position === 'suffix' ? 'suffix' : 'prefix',
          source: ALLOWED_DATE_SOURCES.has(raw.source) ? raw.source : 'mtime',
          format: ALLOWED_DATE_FORMATS.has(raw.format) ? raw.format : 'YYYY-MM-DD',
          separator: str(raw.separator, 12)
        }));
      } else if (raw.type === 'case') {
        clean.push(createRule('case', {
          enabled,
          mode: ALLOWED_CASE_MODES.has(raw.mode) ? raw.mode : 'keep',
          extCase: ALLOWED_EXT_MODES.has(raw.extCase) ? raw.extCase : 'keep',
          scope: raw.scope === 'full' ? 'full' : 'stem'
        }));
      }
    }
    return clean.length ? clean : [createRule('replace')];
  }

  // Split a relative path into directory (with trailing '/'), stem, and dot-extension.
  // Keeps leading-dot dotfiles like '.gitignore' as stem with empty extension.
  function splitPath(input) {
    const normalized = String(input ?? '').replaceAll('\\', '/');
    const slash = normalized.lastIndexOf('/');
    const dir = slash >= 0 ? normalized.slice(0, slash + 1) : '';
    const base = slash >= 0 ? normalized.slice(slash + 1) : normalized;
    const dot = base.lastIndexOf('.');
    if (dot <= 0) return { dir, base, stem: base, ext: '' };
    return { dir, base, stem: base.slice(0, dot), ext: base.slice(dot) };
  }

  function formatDate(timestamp, format) {
    const d = Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp) : new Date();
    const y = String(d.getFullYear());
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    if (format === 'YYYYMMDD') return y + m + day;
    if (format === 'YYYY_MM_DD') return y + '_' + m + '_' + day;
    return y + '-' + m + '-' + day;
  }

  function toWords(text) {
    return text
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_\-.]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function transformCase(text, mode) {
    if (!text || mode === 'keep') return text;
    if (mode === 'lower') return text.toLowerCase();
    if (mode === 'upper') return text.toUpperCase();
    if (mode === 'trim-spaces') return text.replace(/\s+/g, ' ').trim();
    if (mode === 'title') {
      return text.replace(/([\p{L}\p{N}]+)/gu, w =>
        w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
      );
    }
    if (mode === 'kebab') return toWords(text).map(w => w.toLowerCase()).join('-');
    if (mode === 'snake') return toWords(text).map(w => w.toLowerCase()).join('_');
    if (mode === 'camel') {
      const words = toWords(text);
      if (!words.length) return '';
      return words
        .map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join('');
    }
    return text;
  }

  function compileReplaceRule(rule) {
    if (!rule.find) return { regex: null, error: null };
    if (rule.regex) {
      try {
        const flags = (rule.global !== false ? 'g' : '') + (rule.caseSensitive ? '' : 'i');
        return { regex: new RegExp(rule.find, flags), error: null };
      } catch (err) {
        return { regex: null, error: err?.message || 'Invalid regular expression' };
      }
    }
    const escaped = rule.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const flags = (rule.global !== false ? 'g' : '') + (rule.caseSensitive ? '' : 'i');
    return { regex: new RegExp(escaped, flags), error: null };
  }

  function applyRuleToName(name, rule, context) {
    const { stem, ext } = splitPath(name);
    if (rule.type === 'replace') {
      if (!context.compiled || !rule.find) return name;
      if (rule.scope === 'full') return name.replace(context.compiled, rule.replace);
      if (rule.scope === 'ext') {
        const rawExt = ext.startsWith('.') ? ext.slice(1) : ext;
        const nextExt = rawExt.replace(context.compiled, rule.replace);
        if (!nextExt) return stem;
        return stem + (nextExt.startsWith('.') ? nextExt : '.' + nextExt);
      }
      return stem.replace(context.compiled, rule.replace) + ext;
    }
    if (rule.type === 'affix') {
      if (rule.scope === 'full') return (rule.prefix || '') + name + (rule.suffix || '');
      return (rule.prefix || '') + stem + (rule.suffix || '') + ext;
    }
    if (rule.type === 'sequence') {
      const num = (Number(rule.start) || 0) + context.index * (Number(rule.step) || 1);
      const token = String(Math.max(0, Math.trunc(num))).padStart(Math.max(1, Math.min(8, Number(rule.pad) || 1)), '0');
      const sep = rule.separator ?? '';
      if (rule.position === 'replace') return token + ext;
      if (rule.position === 'prefix') return token + (stem ? sep + stem : '') + ext;
      return (stem ? stem + sep : '') + token + ext;
    }
    if (rule.type === 'date') {
      const ts = rule.source === 'mtime' && Number.isFinite(context.lastModified)
        ? context.lastModified
        : context.now;
      const stamp = formatDate(ts, rule.format);
      const sep = rule.separator ?? '';
      if (rule.position === 'suffix') return (stem ? stem + sep : '') + stamp + ext;
      return stamp + (stem ? sep + stem : '') + ext;
    }
    if (rule.type === 'case') {
      let nextStem = stem;
      let nextExt = ext;
      if (rule.scope === 'full') {
        const transformed = transformCase(name, rule.mode);
        const parts = splitPath(transformed);
        nextStem = parts.stem;
        nextExt = parts.ext;
      } else {
        nextStem = transformCase(stem, rule.mode);
      }
      if (rule.extCase === 'lower') nextExt = nextExt.toLowerCase();
      else if (rule.extCase === 'upper') nextExt = nextExt.toUpperCase();
      return nextStem + nextExt;
    }
    return name;
  }

  // Validate a single resulting filename against Windows + macOS + Linux strict rules.
  function validateFileName(name, mode = 'universal') {
    const issues = [];
    if (!name || !name.trim()) {
      issues.push('empty');
      return issues;
    }
    if (name === '.' || name === '..') {
      issues.push('dots');
      return issues;
    }
    if (mode === 'posix') {
      if (INVALID_CHARS_POSIX.test(name)) issues.push('invalidChar');
    } else {
      if (INVALID_CHARS_WIN.test(name)) issues.push('invalidChar');
      if (/[. ]$/.test(name)) issues.push('trailingChar');
      const { stem } = splitPath(name);
      if (RESERVED_WIN.test(stem.trim())) issues.push('reserved');
    }
    if (name.length > 255) issues.push('tooLong');
    return issues;
  }

  const naturalCollator = typeof Intl !== 'undefined' && Intl.Collator
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : null;

  function sortItems(items, sortMode) {
    const list = items.slice();
    if (sortMode === 'original') return list;
    if (sortMode === 'name-asc') {
      return list.sort((a, b) => naturalCollator
        ? naturalCollator.compare(a.path, b.path)
        : a.path.localeCompare(b.path));
    }
    if (sortMode === 'name-desc') {
      return list.sort((a, b) => naturalCollator
        ? naturalCollator.compare(b.path, a.path)
        : b.path.localeCompare(a.path));
    }
    if (sortMode === 'mtime-asc') {
      return list.sort((a, b) => (a.lastModified || 0) - (b.lastModified || 0));
    }
    if (sortMode === 'mtime-desc') {
      return list.sort((a, b) => (b.lastModified || 0) - (a.lastModified || 0));
    }
    return list;
  }

  function evaluateBatch(items, rules, options = {}) {
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const osMode = options.osMode === 'posix' ? 'posix' : 'universal';
    const caseInsensitiveFs = osMode !== 'posix';
    const ruleErrors = new Map();
    const compiledRules = (rules || []).map(rule => {
      if (!rule.enabled) return { rule, compiled: null, skip: true };
      if (rule.type === 'replace') {
        const { regex, error } = compileReplaceRule(rule);
        if (error) ruleErrors.set(rule.id, error);
        return { rule, compiled: regex, skip: Boolean(error) || !rule.find };
      }
      return { rule, compiled: null, skip: false };
    });

    const rows = items.map((item, index) => {
      const normalized = String(item.path ?? '').replaceAll('\\', '/');
      const { dir, base } = splitPath(normalized);
      let nextBase = base;
      for (const entry of compiledRules) {
        if (entry.skip) continue;
        nextBase = applyRuleToName(nextBase, entry.rule, {
          index,
          compiled: entry.compiled,
          lastModified: item.lastModified,
          now
        });
      }
      const issues = validateFileName(nextBase, osMode);
      const nextPath = dir + nextBase;
      return {
        id: item.id,
        dir,
        oldName: base,
        newName: nextBase,
        oldPath: dir + base,
        newPath: nextPath,
        changed: nextBase !== base,
        lastModified: item.lastModified || null,
        issues,
        conflict: false,
        hasHandle: Boolean(item.handle)
      };
    });

    // Collision detection across all targets within the same directory.
    // Default universal mode checks case-insensitively to protect Windows and macOS users.
    const counts = new Map();
    const keyOf = p => (caseInsensitiveFs ? p.toLowerCase() : p);
    for (const r of rows) {
      if (r.issues.includes('empty')) continue;
      const key = keyOf(r.newPath);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    for (const r of rows) {
      if (!r.issues.includes('empty') && counts.get(keyOf(r.newPath)) > 1) {
        r.conflict = true;
      }
    }

    let changedCount = 0;
    let conflictCount = 0;
    let invalidCount = 0;
    for (const r of rows) {
      if (r.changed) changedCount++;
      if (r.conflict) conflictCount++;
      if (r.issues.length) invalidCount++;
    }

    return {
      rows,
      ruleErrors,
      stats: {
        total: rows.length,
        changed: changedCount,
        unchanged: rows.length - changedCount,
        conflicts: conflictCount,
        invalid: invalidCount,
        ruleErrors: ruleErrors.size,
        blocked: conflictCount > 0 || invalidCount > 0 || ruleErrors.size > 0
      }
    };
  }

  // Produce a minimal common-prefix/common-suffix diff for crisp inline highlighting.
  function diffSegments(oldStr, newStr) {
    if (oldStr === newStr) {
      return { prefix: oldStr, oldMid: '', newMid: '', suffix: '' };
    }
    let start = 0;
    const minLen = Math.min(oldStr.length, newStr.length);
    while (start < minLen && oldStr[start] === newStr[start]) start++;
    let endOld = oldStr.length;
    let endNew = newStr.length;
    while (endOld > start && endNew > start && oldStr[endOld - 1] === newStr[endNew - 1]) {
      endOld--;
      endNew--;
    }
    return {
      prefix: oldStr.slice(0, start),
      oldMid: oldStr.slice(start, endOld),
      newMid: newStr.slice(start, endNew),
      suffix: oldStr.slice(endOld)
    };
  }

  // Build a collision-free two-phase rename plan (handles cyclic swaps & case-only renames).
  function planSafeRenames(rows, existingPaths = [], options = {}) {
    const caseInsensitiveFs = options.osMode !== 'posix';
    const keyOf = p => (caseInsensitiveFs ? p.toLowerCase() : p);
    const changes = rows
      .filter(r => r.oldPath !== r.newPath)
      .map(r => ({
        dir: r.dir,
        oldName: r.oldName,
        newName: r.newName,
        oldPath: r.oldPath,
        newPath: r.newPath
      }));

    if (!changes.length) return { ops: [], twoPhase: false };

    const occupied = new Set(existingPaths.map(keyOf));
    for (const r of rows) occupied.add(keyOf(r.oldPath));
    for (const r of rows) occupied.add(keyOf(r.newPath));

    const sourceKeys = new Set(changes.map(c => keyOf(c.oldPath)));
    const needsTwoPhase = changes.some(c => {
      const targetKey = keyOf(c.newPath);
      const isCaseOnly = keyOf(c.oldPath) === targetKey && c.oldPath !== c.newPath;
      return isCaseOnly || sourceKeys.has(targetKey);
    });

    if (!needsTwoPhase) {
      return {
        twoPhase: false,
        ops: changes.map(c => ({ ...c, phase: 1 }))
      };
    }

    const token = Math.random().toString(36).slice(2, 8);
    const phase1 = [];
    const phase2 = [];
    changes.forEach((c, i) => {
      let idx = i;
      let tmpName = '.__brtmp_' + token + '_' + idx + '__';
      while (occupied.has(keyOf(c.dir + tmpName))) {
        idx += 1000;
        tmpName = '.__brtmp_' + token + '_' + idx + '__';
      }
      occupied.add(keyOf(c.dir + tmpName));
      phase1.push({ dir: c.dir, oldName: c.oldName, newName: tmpName, oldPath: c.oldPath, newPath: c.dir + tmpName, phase: 1 });
      phase2.push({ dir: c.dir, oldName: tmpName, newName: c.newName, oldPath: c.dir + tmpName, newPath: c.newPath, phase: 2 });
    });
    return { twoPhase: true, ops: [...phase1, ...phase2] };
  }

  function invertRows(rows) {
    return rows
      .filter(r => r.oldPath !== r.newPath)
      .map(r => ({
        dir: r.dir,
        oldName: r.newName,
        newName: r.oldName,
        oldPath: r.newPath,
        newPath: r.oldPath
      }));
  }

  function psQuote(s) {
    return "'" + String(s).replaceAll("'", "''") + "'";
  }

  function shQuote(s) {
    return "'" + String(s).replaceAll("'", "'\\''") + "'";
  }

  function batEscapePath(s) {
    return String(s).replaceAll('/', '\\').replaceAll('%', '%%');
  }

  function generateScript(rows, format = 'ps1', options = {}) {
    const isUndo = Boolean(options.undo);
    const osMode = options.osMode || (format === 'sh' ? 'posix' : 'universal');
    const sourceRows = isUndo ? invertRows(rows) : rows;
    const plan = planSafeRenames(sourceRows, rows.map(r => r.oldPath), { osMode });
    const modeLabel = isUndo ? 'UNDO' : 'RENAME';
    const stamp = options.dateLabel || new Date().toISOString().slice(0, 10);
    const changeCount = sourceRows.filter(r => r.oldPath !== r.newPath).length;

    if (format === 'ps1') {
      const lines = [
        '# Batch Renamer (' + modeLabel + ') - ' + stamp,
        '# Files to rename: ' + changeCount + (plan.twoPhase ? ' (2-phase safe swap)' : ''),
        '# Generated 100% locally in your browser. Place inside the target folder and run.',
        '$ErrorActionPreference = "Stop"',
        '$baseDir = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }',
        '$done = 0',
        'function Invoke-SafeRename([string]$relOld, [string]$newName) {',
        '  $sourcePath = Join-Path $baseDir ($relOld -replace "/", [IO.Path]::DirectorySeparatorChar)',
        '  if (-not (Test-Path -LiteralPath $sourcePath)) { throw "Missing source: $relOld" }',
        '  Rename-Item -LiteralPath $sourcePath -NewName $newName',
        '}',
        ''
      ];
      if (!plan.ops.length) {
        lines.push('Write-Host "Nothing to rename."');
      } else {
        for (const op of plan.ops) {
          lines.push('Invoke-SafeRename ' + psQuote(op.oldPath) + ' ' + psQuote(op.newName));
          if (!plan.twoPhase || op.phase === 2) lines.push('$done++');
        }
        lines.push('');
        lines.push('Write-Host "Completed: $done file(s) renamed."');
      }
      // UTF-8 BOM ensures Windows PowerShell 5.1 parses CJK & Unicode filenames accurately.
      return '\uFEFF' + lines.join('\r\n') + '\r\n';
    }

    if (format === 'bat') {
      const lines = [
        '@echo off',
        'chcp 65001 >nul',
        'rem Batch Renamer (' + modeLabel + ') - ' + stamp,
        'rem Files to rename: ' + changeCount + (plan.twoPhase ? ' (2-phase safe swap)' : ''),
        'rem Place inside the target folder and double-click to run.',
        'setlocal',
        'pushd "%~dp0"',
        ''
      ];
      if (!plan.ops.length) {
        lines.push('echo Nothing to rename.');
      } else {
        for (const op of plan.ops) {
          lines.push('ren "' + batEscapePath(op.oldPath) + '" "' + batEscapePath(op.newName) + '" || goto :err');
        }
        lines.push('');
        lines.push('echo Completed: ' + changeCount + ' file(s) renamed.');
      }
      lines.push('popd');
      lines.push('exit /b 0');
      lines.push(':err');
      lines.push('echo Rename failed. Check filenames and permissions.');
      lines.push('popd');
      lines.push('pause');
      lines.push('exit /b 1');
      return lines.join('\r\n') + '\r\n';
    }

    // POSIX sh
    const lines = [
      '#!/usr/bin/env sh',
      '# Batch Renamer (' + modeLabel + ') - ' + stamp,
      '# Files to rename: ' + changeCount + (plan.twoPhase ? ' (2-phase safe swap)' : ''),
      '# Run inside the target folder: sh ./this-script.sh',
      'set -eu',
      ''
    ];
    if (!plan.ops.length) {
      lines.push('echo "Nothing to rename."');
    } else {
      for (const op of plan.ops) {
        lines.push('mv -- ' + shQuote('./' + op.oldPath) + ' ' + shQuote('./' + op.newPath));
      }
      lines.push('');
      lines.push('echo "Completed: ' + changeCount + ' file(s) renamed."');
    }
    return lines.join('\n') + '\n';
  }

  return {
    createRule,
    sanitizeRules,
    splitPath,
    formatDate,
    transformCase,
    compileReplaceRule,
    applyRuleToName,
    validateFileName,
    sortItems,
    evaluateBatch,
    diffSegments,
    planSafeRenames,
    invertRows,
    psQuote,
    shQuote,
    batEscapePath,
    generateScript
  };
});
