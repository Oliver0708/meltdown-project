// PROJECT MELTDOWN desktop shell (Steam test build)
// Wraps the web game unchanged. Serves the site files over app:// so fetch, workers and relative links behave like the website.
const { app, BrowserWindow, protocol, net, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const WEB_ROOT = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const SMOKE = process.env.MELTDOWN_SMOKE; // path for a screenshot; used for automated launch checks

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
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(WEB_ROOT, p));
  if (!file.startsWith(WEB_ROOT)) return new Response('forbidden', { status: 403 });
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) return Response.redirect(req.url.replace(/\/?$/, '/'), 301);
  if (!fs.existsSync(file)) return new Response('not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString());
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 500,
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
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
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
          `({title:document.title, canvases:document.querySelectorAll('canvas').length, w:innerWidth, h:innerHeight})`);
        console.log('[smoke] ok', JSON.stringify(info));
        app.quit();
      }, Number(process.env.MELTDOWN_SMOKE_WAIT || 8000));
    });
  }

  win.loadURL('app://meltdown/' + (SMOKE && process.env.MELTDOWN_SMOKE_PAGE || 'index.html'));
}

app.whenReady().then(() => {
  protocol.handle('app', serve);
  initSteam();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
