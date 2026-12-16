// Downloads the Google Fonts the game uses into fonts/ so the installed game looks the same offline.
// The fonts are under the SIL Open Font License. Run: node fetch-fonts.js (npm run fonts)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'fonts');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const key = u => crypto.createHash('sha1').update(u).digest('hex').slice(0, 16);

(async () => {
  const urls = new Set();
  for (const f of ['index.html', 'lab/index.html']) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of s.matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'\s<>]+/g)) urls.add(m[0].replace(/&amp;/g, '&'));
  }
  fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
  const map = {};
  let n = 0, bytes = 0;
  for (const u of urls) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error('font css ' + r.status + ' ' + u);
    let css = await r.text();
    const files = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]))];
    for (const fu of files) {
      const name = key(fu) + path.extname(new URL(fu).pathname);
      const dst = path.join(OUT, 'files', name);
      if (!fs.existsSync(dst)) {
        const fr = await fetch(fu, { headers: { 'User-Agent': UA } });
        if (!fr.ok) throw new Error('font file ' + fr.status + ' ' + fu);
        const buf = Buffer.from(await fr.arrayBuffer());
        fs.writeFileSync(dst, buf); bytes += buf.length;
      }
      css = css.split(fu).join('app://meltdown/__fonts/files/' + name);
      n++;
    }
    const cssName = key(u) + '.css';
    fs.writeFileSync(path.join(OUT, cssName), css);
    map[u] = cssName;
  }
  fs.writeFileSync(path.join(OUT, 'map.json'), JSON.stringify(map, null, 1));
  console.log('fonts:', urls.size, 'stylesheets,', n, 'files,', Math.round(bytes / 1024), 'KB downloaded');
})().catch(e => { console.error(e.message); process.exit(1); });
