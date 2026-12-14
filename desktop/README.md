# PROJECT MELTDOWN desktop (Steam test build)

The web game, unchanged, wrapped as a desktop app with Electron. Site files are served over `app://` so the game behaves as it does on the website.

## Run and build
```
cd desktop
npm install
npm start            # run from the repo files
npm run dist:win     # Windows zip in desktop/dist/
```
The Windows build copies `index.html`, `mdgl.js`, `sw.js`, `manifest.webmanifest`, `icons/`, `lab/`, `signature/` and `about/` into the app.

## Steam
- Steam is off unless an app id is given: put `steam_appid.txt` (one line, the app id) next to `PROJECT MELTDOWN.exe`, or set `MELTDOWN_STEAM_APPID`. For a quick test before you have your own app id, Valve's test app id `480` works while Steam is running.
- Achievements: the game's own list (`tools/v2build/ach.js`, saved in localStorage `mdv2-ach`) is copied to Steam. Each id becomes the Steam API name `ACH_<ID>`, for example `play` → `ACH_PLAY`, `bwing3` → `ACH_BWING3`. Create these 12 names in Steamworks when the store app exists.
- The Steam overlay is enabled through steamworks.js.

## Window
- F11 toggles full screen. Links to other sites open in the player's browser.
- The exe has the default Electron icon for now (icon editing was skipped on the Linux build machine).
