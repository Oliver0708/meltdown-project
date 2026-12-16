# PROJECT MELTDOWN desktop (Windows game, Steam ready)

The web game, unchanged, wrapped as a desktop app with Electron. Site files are served over `app://` so the game behaves as it does on the website.

## Run and build
```
cd desktop
npm install
npm start            # run from the repo files
npm run dist:win     # Windows installer + portable exe in desktop/dist/
npm run dist:zip     # Windows zip (unzip and run PROJECT MELTDOWN.exe)
```
`dist:win` makes two files:
- `PROJECT-MELTDOWN-Setup-<version>.exe`: installer with desktop and Start menu shortcuts and an uninstaller.
- `PROJECT-MELTDOWN-<version>-portable.exe`: one file that runs without installing (starts a little slower).

`build-win.js` builds both without Wine on Linux or macOS. `fetch-fonts.js` (run by every dist script) bundles the Google Fonts the pages use, so text looks the same offline.
The exes are not code signed, so Windows SmartScreen shows "Windows protected your PC" on first run (More info > Run anyway) until a signing certificate is added.
The Windows build copies `index.html`, `mdgl.js`, `sw.js`, `manifest.webmanifest`, `icons/`, `lab/`, `signature/` and `about/` into the app.

## Steam
- Steam is off unless an app id is given: put `steam_appid.txt` (one line, the app id) next to `PROJECT MELTDOWN.exe`, or set `MELTDOWN_STEAM_APPID`. For a quick test before you have your own app id, Valve's test app id `480` works while Steam is running.
- Achievements: the game's own list (`tools/v2build/ach.js`, saved in localStorage `mdv2-ach`) is copied to Steam. Each id becomes the Steam API name `ACH_<ID>`, for example `play` → `ACH_PLAY`, `bwing3` → `ACH_BWING3`. Create these 12 names in Steamworks when the store app exists.
- The Steam overlay is enabled through steamworks.js.

## Window
- Starts fullscreen. F11 or Alt+Enter switches between fullscreen and a window, and the choice is remembered.
- Only one copy runs at a time. The installed game has no menu, reload or developer tools shortcuts.
- Saves (localStorage) live in the player's AppData folder and stay when the game is uninstalled or updated.
- Links to other sites open in the player's browser. The exe uses the game icon.
