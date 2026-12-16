// Copies the game's web files into www/ for the iOS app. Run before `npx cap sync ios`.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const WWW = path.join(__dirname, 'www');
const ITEMS = ['index.html', 'mdgl.js', 'manifest.webmanifest', 'icons', 'lab', 'signature', 'about'];
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });
for (const it of ITEMS) fs.cpSync(path.join(ROOT, it), path.join(WWW, it), { recursive: true });
// The service worker is for the website; inside the app the files are already on the device.
console.log('www ready:', ITEMS.join(', '));
