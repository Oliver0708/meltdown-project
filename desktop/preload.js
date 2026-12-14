// Bridges the web game's own achievement list (localStorage 'mdv2-ach') to Steam without touching game code.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('meltdownDesktop', {
  info: () => ipcRenderer.invoke('md-info'),
  quit: () => ipcRenderer.send('md-quit')
});

let sent = new Set();
function syncAch() {
  let got = {};
  try { got = JSON.parse(localStorage.getItem('mdv2-ach') || '{}'); } catch (e) {}
  const fresh = Object.keys(got).filter(id => !sent.has(id));
  if (fresh.length) { fresh.forEach(id => sent.add(id)); ipcRenderer.send('md-ach', fresh); }
}
window.addEventListener('DOMContentLoaded', () => { syncAch(); setInterval(syncAch, 2000); });
