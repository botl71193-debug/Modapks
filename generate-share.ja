/**
 * Generator halaman share statis (supaya preview WhatsApp/Telegram benar).
 * Jalankan:  node generate-share.js
 * Membaca apks.js -> membuat share/<slug>.html untuk tiap aplikasi.
 */
const fs = require('fs');
const path = require('path');

const BASE = 'https://botl71193-debug.github.io/Modapks/';
const DEFAULT_IMG = 'https://diverse-aqua-iq7wghij.edgeone.app/M.png';
const DEFAULT_DESC = 'Ekosistem & Database Aplikasi Android Modded Premium dari MMK Team.';

const apksPath = path.join(__dirname, 'apks.js');
if (!fs.existsSync(apksPath)) {
  console.error('GAGAL: apks.js tidak ditemukan di folder utama repo (sejajar dengan generate-share.js).');
  console.error('File di folder ini: ' + fs.readdirSync(__dirname).join(', '));
  process.exit(1);
}
let list = [];
try {
  const src = fs.readFileSync(apksPath, 'utf8');
  // apks.js dibuat untuk browser, jadi sediakan objek browser palsu agar tidak error
  const store = {};
  const fakeLS = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const win = {};
  const run = new Function('window', 'localStorage', 'sessionStorage', 'document', 'navigator', 'self', 'globalThis',
    src + '\nreturn (typeof apks !== "undefined") ? apks : (window.apks || []);');
  list = run(win, fakeLS, fakeLS, {}, {}, win, win);
  if (!Array.isArray(list)) throw new Error('isi variabel apks bukan array');
} catch (e) {
  console.error('GAGAL membaca apks.js: ' + e.message);
  process.exit(1);
}

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  .replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugify = n => String(n || '').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/(^-+|-+$)/g, '');
const abs = u => !u ? DEFAULT_IMG : (/^https?:\/\//i.test(u) ? u : (u.startsWith('//') ? 'https:' + u : BASE + u.replace(/^\.?\//, '')));
// Ikon bertipe data: (base64) tidak bisa dipakai preview -> simpan jadi file gambar
function imgUrl(a, slug) {
  const u = a.imageUrl || '';
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(u);
  if (m) {
    const ext = m[1].toLowerCase().replace('jpeg', 'jpg');
    fs.mkdirSync(path.join(__dirname, 'share', 'img'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'share', 'img', slug + '.' + ext), Buffer.from(m[2], 'base64'));
    return BASE + 'share/img/' + slug + '.' + ext;
  }
  return abs(u);
}
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

fs.mkdirSync(path.join(__dirname, 'share'), { recursive: true });
let n = 0;
for (const a of list) {
  const slug = slugify(a.name);
  if (!slug) continue;
  const title = esc(a.name) + (a.version ? ' ' + esc(a.version) : '');
  const desc = esc(cut(a.description, 180) || DEFAULT_DESC);
  const img = esc(BASE + 'share/img/' + slug + '.png');
  const url = esc(BASE + 'share/' + slug + '.html');
  const dl = esc(a.downloadUrl || '#');
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MMK | MODS">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(a.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${img}">
<link rel="stylesheet" href="../style.css">
<style>
body{padding:20px;display:flex;align-items:center;justify-content:center;min-height:100vh}
.share-page-card{max-width:420px;width:100%}
.apk-icon-frame{width:84px;height:84px}
.apk-title{white-space:normal!important;font-size:1.3rem}
.share-back-link{display:block;text-align:center;margin-top:14px;color:var(--text-dim);font-size:.82rem;text-decoration:none}
</style>
</head>
<body>
<div class="share-page-card">
  <div class="apk-card">
    <div class="apk-top-flex">
      <div class="apk-icon-frame"><img src="${esc(abs(a.imageUrl))}" alt="${esc(a.name)}" onerror="this.style.display='none'"></div>
      <div class="apk-main-info">
        <span class="apk-title">${esc(a.name)}</span>
        <span class="apk-version">Versi ${esc(a.version || '1.0')}</span>
        <div class="apk-badge-row">
          <span class="apk-badge">💾 ${esc(a.size || '0 MB')}</span>
          <span class="apk-badge">🤖 ${esc(a.android || '5.0+')}</span>
          <span class="apk-badge">📁 ${esc(a.category || 'General')}</span>
        </div>
      </div>
    </div>
    <div class="apk-desc-area">${esc(a.description || DEFAULT_DESC)}</div>
    <a href="${dl}" target="_blank" rel="noopener" class="download-action-btn">⬇️ DOWNLOAD</a>
  </div>
  <a href="${BASE}" class="share-back-link">🔎 Lihat Aplikasi Lain di MMK MODS</a>
</div>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, 'share', slug + '.html'), html);
  n++;
}
fs.writeFileSync(path.join(__dirname, 'share', '_data.json'), JSON.stringify(list.map(a => ({
  slug: slugify(a.name), name: a.name || '', version: a.version || '', description: a.description || '',
  size: a.size || '', android: a.android || '', category: a.category || '', imageUrl: a.imageUrl || ''
})).filter(a => a.slug)));
console.log('Selesai: ' + n + ' halaman share dibuat di folder share/');
