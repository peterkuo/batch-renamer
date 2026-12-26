# Batch Renamer

A calm, 100% local batch file renaming workbench for desktops, tablets, and phones. Drag a folder, add files, or paste a filename list, chain renaming rules, preview before-and-after diffs with automatic collision and illegal-character blocking, and export safe `.ps1`, `.bat`, or `.sh` rename and undo scripts — zero uploads, offline ready.

## Features

- **Building-block rule chain**: Find & Replace (literal or regex, case sensitivity, replace all, stem/full/ext scope), Prefix & Suffix, Zero-padded Numbering, Date Prefix/Suffix (file modified date or today), and Case & Cleanup (`trim-spaces`, `lower`, `upper`, `Title Case`, `kebab-case`, `snake_case`, `camelCase`, extension case).
- **Live diff preview & safety blocking**: Highlights only the changed substring (`tabular-nums` counters), detects case-insensitive duplicate collisions (including collisions with unchanged files in the same directory), catches OS-illegal characters, trailing dots/spaces, Windows reserved names (`CON`, `NUL`, `COM1`, etc.), and invalid regular expressions — blocking rename until resolved.
- **Two-phase safe swap**: Cyclic renames (`a → b`, `b → a`) and case-only changes (`Photo.JPG → photo.jpg`) automatically use a temporary intermediate name so files never overwrite each other.
- **Works in every browser**: Download ready-to-run **PowerShell (`.ps1`, UTF-8 BOM + `-LiteralPath`)**, **Windows Batch (`.bat`, UTF-8 `chcp 65001`)**, or **POSIX Shell (`.sh`)** rename and matching **undo** scripts.
- **Optional in-place folder rename**: On Chromium desktop browsers supporting the File System Access API (`showDirectoryPicker` + atomic `move()`), pick a folder to rename directly after automatically downloading an undo script, with one-click rollback.
- **100% local & private**: Filenames and folder contents never leave your browser and are never saved to `localStorage`. Only non-private preferences (language, script format, rule settings, OS check mode) persist locally.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/batch-renamer/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, filenames, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have files loaded, finish or clear them before reloading. Both modes can use their last complete copy offline.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy that never auto-updates.

For iPhone and iPad, use Safari’s Share menu → Add to Home Screen. For Android phones and tablets, open Chrome’s menu → Install or Add to Home screen.

## Languages

Automatic uses the browser’s primary language or English if unsupported. **Beta (`v001 · Beta`)** provides complete English (`en`) and Traditional Chinese (`zh-TW`) workspace interfaces with safe fallback to English, while shared chrome, help, updates, and install instructions cover all 18 languages.

## Version history

Open **?** and expand **Version history** while online to open or download earlier releases in isolated storage.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs tools/renamer.test.mjs
node tools/preview.mjs
```

Public directory names are filled for all 18 locales in `tools/directory-names.json`. Before publishing, review `docs/HANDOFF.md` and run `stability-lint.mjs` and `stability-smoke.mjs` from the sibling `webapp-kit`.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
