// PROJECT MELTDOWN desktop shell (Windows game build, Steam ready)
// Wraps the web game unchanged. Serves the site files over app:// so fetch, workers and relative links behave like the website.
const { app, BrowserWindow, protocol, net, ipcMain, shell, session, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const WEB_ROOT = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const FONTS = app.isPackaged ? path.join(process.resourcesPath, 'fonts') : path.join(__dirname, 'fonts');
const SMOKE = process.env.MELTDOWN_SMOKE; // path for a screenshot; used for automated launch checks

// Only one copy of the game at a time: a second launch brings the open window to the front.
if (!SMOKE && !app.requestSingleInstanceLock()) app.exit(0);

// Small settings file next to the save data (fullscreen on or off).
const SETTINGS = path.join(app.getPath('userData'), 'settings.json');
function loadSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); } catch (e) { return {}; } }
function saveSettings(o) { try { fs.writeFileSync(SETTINGS, JSON.stringify(Object.assign(loadSettings(), o))); } catch (e) {} }

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true, corsEnabled: true }
}]);

// ---- Steam (optional). The game runs the same without Steam. ----
let steam = null;
function initSteam() {
  let appId = Number(process.env.MELTDOWN_STEAM_APPID || 0);
  if (!appId) {
    try { appId = Number(fs.readFileSync(path.join(path.dirname(process.execPath), 'steam_appid.txt'), 'utf8').trim()); } catch (e) {}
  }
  if (!appId) return;
  try {
    const sw = require('steamworks.js');
    steam = sw.init(appId);
    sw.electronEnableSteamOverlay();
    console.log('[steam] connected as', steam.localplayer.getName(), 'app', appId);
  } catch (e) {
    steam = null;
    console.log('[steam] not available:', e.message);
  }
}

// Achievement ids from the game (tools/v2build/ach.js) map to Steam API names ACH_<ID>.
ipcMain.on('md-ach', (_e, ids) => {
  if (!steam || !Array.isArray(ids)) return;
  for (const id of ids) {
    const name = 'ACH_' + String(id).toUpperCase();
    try { if (!steam.achievement.isActivated(name)) steam.achievement.activate(name); } catch (e) {}
  }
});
ipcMain.on('md-quit', () => app.quit());
ipcMain.handle('md-info', () => ({ steam: !!steam, version: app.getVersion() }));

function serve(req) {
  const u = new URL(req.url);
  let p = decodeURIComponent(u.pathname);
  if (p.startsWith('/__fonts/')) {
    // Bundled copies of the Google Fonts the pages use (see fetch-fonts.js), so text looks right offline.
    const f = path.normalize(path.join(FONTS, p.slice(9)));
    if (!f.startsWith(FONTS) || !fs.existsSync(f)) return new Response('not found', { status: 404 });
    return net.fetch(pathToFileURL(f).toString());
  }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(WEB_ROOT, p));
  if (!file.startsWith(WEB_ROOT)) return new Response('forbidden', { status: 403 });
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) return Response.redirect(req.url.replace(/\/?$/, '/'), 301);
  if (!fs.existsSync(file)) return new Response('not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString());
}

let mainWin = null;
function createWindow() {
  const full = !SMOKE && loadSettings().fullscreen !== false; // a game starts fullscreen unless the player turned it off
  const win = mainWin = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 500, fullscreen: full,
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#000000', title: 'PROJECT MELTDOWN', autoHideMenuBar: true, show: !SMOKE,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, sandbox: true,
      autoplayPolicy: 'no-user-gesture-required',
      backgroundThrottling: false
    }
  });
  win.setMenuBarVisibility(false);

  // Links to other sites open in the player's browser, never inside the game window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });
  win.webContents.on('before-input-event', (e, input) => {
    // F11 or Alt+Enter switches fullscreen and window, and the choice is remembered for next time.
    if (input.type === 'keyDown' && (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      const f = !win.isFullScreen(); win.setFullScreen(f); saveSettings({ fullscreen: f }); e.preventDefault();
    }
  });

  if (SMOKE) {
    win.webContents.on('console-message', (_e, level, message, line, src) => {
      if (level >= 2) console.log('[page]', message, src ? `(${src}:${line})` : '');
    });
    win.webContents.on('render-process-gone', (_e, d) => { console.log('[smoke] renderer gone', d.reason); app.exit(2); });
    win.webContents.once('did-finish-load', () => {
      if (process.env.MELTDOWN_SMOKE_ENTER) setTimeout(() => {
        win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Enter' });
        win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Enter' });
      }, 3000);
      setTimeout(async () => {
        const img = await win.webContents.capturePage();
        fs.writeFileSync(SMOKE, img.toPNG());
        const info = await win.webContents.executeJavaScript(
          `({title:document.title, canvases:document.querySelectorAll('canvas').length, w:innerWidth, h:innerHeight, fonts:[...new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family))], localFonts:performance.getEntriesByType('resource').filter(r=>r.name.includes('/__fonts/')).length})`);
        console.log('[smoke] ok', JSON.stringify(info));
        app.quit();
      }, Number(process.env.MELTDOWN_SMOKE_WAIT || 8000));
    });
  }

  win.loadURL('app://meltdown/' + (SMOKE && process.env.MELTDOWN_SMOKE_PAGE || 'index.html'));
}

app.on('second-instance', () => {
  if (mainWin) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.focus(); }
});

app.whenReady().then(() => {
  // The installed game has no menu (no reload or developer tools shortcuts).
  if (app.isPackaged) Menu.setApplicationMenu(null);
  protocol.handle('app', serve);
  let fontMap = {};
  try { fontMap = JSON.parse(fs.readFileSync(path.join(FONTS, 'map.json'), 'utf8')); } catch (e) {}
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['https://fonts.googleapis.com/*'] }, (d, cb) => {
    const css = fontMap[d.url];
    cb(css ? { redirectURL: 'app://meltdown/__fonts/' + css } : {});
  });
  initSteam();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
