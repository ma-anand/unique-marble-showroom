/* Reads the shop's settings and gives every page (screens, home page, room studio, design maker) the same ones.
   Order: ?draft (the preview in customize.html) → settings saved on this PC → showroom.js on the website. */
(function () {
  'use strict';
  const ROOT = new URL('.', document.currentScript.src).href;
  const DEF = {
    shop: { name: 'Unique Marble & Granite', line: 'Italian marble · Indian granite · Designer tiles', lineHi: 'इटैलियन मार्बल · ग्रेनाइट · डिज़ाइनर टाइल्स', mark: 'U', logo: '', phone: '', address: 'Tajpur Road, Dudhpura, Samastipur', map: '', open: '' },
    look: { accent: '#d4b27a', base: '#080706', site: '#12372d', font: 'Fraunces', lang: 'both', side: 'left', size: 1, shade: 1, motion: 'calm', evening: true, qr: true, room: true, live: true, caption: true, bar: true, ticker: '' },
    texts: {
      now: ['Now showing', 'अभी देखिए'], room: ['Real stone · real light · see it day and evening', 'असली पत्थर · असली रोशनी · दिन और शाम दोनों में'],
      live: ['Live 3D · real light', 'लाइव 3D · असली रोशनी'], spot: ['Stone of the moment', 'आज का ख़ास पत्थर'], ask: ['Ask for today’s rate at the counter', 'आज का रेट काउंटर पर पूछें'],
      eve: ['Evening light', 'शाम की रोशनी'], eveName: ['Same room, after sunset', 'वही कमरा, शाम के बाद'], eveSub: ['Warm lamps · cove light · the stone keeps its shine', 'लैंप की रोशनी में भी पत्थर की वही चमक'],
      qr: ['Design this room on your phone', 'स्कैन करें — यही डिज़ाइन अपने फ़ोन पर बदलें'], qrSpot: ['See this stone in a room', 'स्कैन करें — इस पत्थर को अपने कमरे में देखें'], qrWa: ['Message us on WhatsApp', 'स्कैन करें — WhatsApp पर बात करें'], qrSite: ['Open our 3D rooms', 'स्कैन करें — हमारे 3D कमरे देखें'], scan: ['Scan · free', 'स्कैन करें · फ़्री'],
    },
    hours: { on: false, from: '10:00', to: '20:30' },
    home: { title: 'See your stone in a real room before you buy', hi: 'ख़रीदने से पहले अपना पत्थर असली कमरे में देखें', lead: 'Pick a marble, granite or tile and watch it on the floor, walls, kitchen platform and stairs, in daylight and in the evening.', rooms: ['living-L', 'kitchen-M', 'bathroom-M', 'bedroom-L', 'stairs-M', 'house-M', 'parking-M', 'balcony-M', 'poojat-M'], designer: true, screens: true },
    screens: 2, mode: 'spread', roomSeconds: 72, cardSeconds: 12, playlist: ['living-M', 'spot'], perScreen: {}, cards: {}, names: {}, rates: {}, hide: [], stones: {}, slabs: [], designs: [],
    publicURL: '', assetVersion: 1,
  };
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  const DEEP = ['shop', 'look', 'texts', 'hours', 'home'];
  function merge(over) {
    const o = obj(over) ? over : {}, S = JSON.parse(JSON.stringify(DEF));
    for (const k of Object.keys(o)) {
      if (DEEP.includes(k)) { if (obj(o[k])) Object.assign(S[k], o[k]); }
      else if (!(k in S) || (Array.isArray(S[k]) ? Array.isArray(o[k]) : typeof o[k] === typeof S[k])) S[k] = o[k];
    }
    for (const k of ['accent', 'base', 'site']) if (!/^#[0-9a-f]{6}$/i.test(S.look[k])) S.look[k] = DEF.look[k];
    for (const k of Object.keys(DEF.texts)) if (!Array.isArray(S.texts[k])) S.texts[k] = DEF.texts[k];
    const num = (v, a, b, d) => (v = +v, v >= a && v <= b ? v : d);
    S.screens = Math.round(num(S.screens, 1, 10, 2)); S.roomSeconds = num(S.roomSeconds, 30, 600, 72); S.cardSeconds = num(S.cardSeconds, 5, 120, 12);
    S.look.size = num(S.look.size, .7, 1.4, 1); S.look.shade = num(S.look.shade, 0, 1.5, 1);
    S.slabs = S.slabs.filter(s => obj(s) && /^own-[\w-]+$/.test(s.k) && s.photo);
    S.designs = S.designs.filter(d => obj(d) && obj(d.s) && /^[a-z]+-[SML]$/.test(d.room));
    return S;
  }
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const site = window.SHOWROOM || {};
  /* ?one&shop=KEY = the single link a RISMAC marble shop gives to anyone: only the 3D rooms, without the 360° tool and the Design Maker,
     with the shop's own name and only the stones it has in stock (load() below reads them from RISMAC). */
  const Q = new URLSearchParams(location.search), one = Q.has('one'), shopKey = one && /^[\w-]{30,60}$/.test(Q.get('shop') || '') ? Q.get('shop') : '';
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^\d{2,5}$/.test(Q.get('port') || '') ? `http://localhost:${Q.get('port')}/api/v1` : 'https://api.rismacglobal.com/api/v1';
  let from = 'site', over = null;
  if (/[?&]draft\b/.test(location.search)) { try { over = JSON.parse(window.parent.__um9 || window.parent.parent.__um9 || 'null'); } catch {} over = over || read('um9-draft');       // straight from customize.html, also where browser storage is off
    if (over) from = 'draft'; }
  else if (!one) { over = read('um9-local'); if (over) from = 'pc'; }
  const S = window.SHOWROOM = merge(over || site);
  const line = (x, max) => String(x || '').replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  function shopIs(name, phone, address) {
    const n = line(name, 60) || 'Marble showroom';
    S.shop = { name: n, line: 'Marble · Granite · Tiles', lineHi: 'मार्बल · ग्रेनाइट · टाइल्स', mark: (n.match(/[\p{L}\p{N}]/u) || ['M'])[0].toUpperCase(), logo: '', phone: line(phone, 20).replace(/[^\d+ ]/g, ''), address: line(address, 160), map: '', open: '' };
  }
  if (one) { shopIs(); S.home.designer = S.home.screens = false; S.designs = []; S.slabs = []; }
  const url = p => !p ? '' : /^(data:image\/|https?:)/.test(p) ? p : new URL(encodeURI(p), ROOT).href;

  const tidy = t => String(t || '').replace(/[<>"]/g, '');
  /* the shop's own slabs join the stone list; renamed stones get their new name everywhere */
  if (window.D8STONES) {
    for (const s of S.slabs) window.D8STONES.push({ k: s.k, n: tidy(s.n) || 'Our slab', f: s.f || 'Marble', kind: s.f === 'Granite' ? 'grain' : 'vein', avg: s.avg || [.7, .7, .7], url: url(s.photo), own: 1 });
    const cat = window.D8CAT || {};
    for (const s of [...window.D8STONES, ...(cat.stones || []), ...(cat.tiles || [])]) if (S.names[s.k]) s.n = tidy(S.names[s.k]);
  }
  for (const s of S.slabs) for (const p of s.use || []) if (S.stones[p] && !S.stones[p].includes(s.k)) S.stones[p] = [s.k, ...S.stones[p]];

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const FONTS = { Fraunces: 'Fraunces:opsz,wght@9..144,300;9..144,500', 'Playfair Display': 'Playfair+Display:wght@400;500', 'Cormorant Garamond': 'Cormorant+Garamond:wght@400;500', Marcellus: 'Marcellus', Poppins: 'Poppins:wght@300;500', Manrope: 'Manrope:wght@400;600' };
  function font(name) {
    if (!FONTS[name]) name = 'Fraunces';
    if (name !== 'Fraunces' && !document.getElementById('umf-' + name)) {
      const l = document.createElement('link'); l.id = 'umf-' + name; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + FONTS[name] + '&display=swap'; document.head.appendChild(l);
    }
    return `'${name}','Noto Sans Devanagari',Georgia,serif`;
  }
  function mark(el, shop) {                          // the logo picture, or the letter
    el.textContent = '';
    if (shop.logo) {
      const i = new Image(); i.src = url(shop.logo); i.alt = shop.name; i.style.cssText = 'width:100%;height:100%;object-fit:contain;position:relative;z-index:1';
      el.append(i); el.classList.add('has-logo');
    } else { el.textContent = shop.mark || (shop.name || 'U')[0]; el.classList.remove('has-logo'); }
  }
  /* The shop's stones in stock, from RISMAC. Marble and granite are whole slabs, tiles keep their real size. */
  const cm = v => Math.round(v / 10);
  function sizeOf(s) {                                // tile size in cm: from its label, else from what the shop typed (mm, cm, inch or feet)
    let w = s.w_mm || 0, h = s.h_mm || 0;
    if (!w) {
      const m = /(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(mm|cm|inch|in|"|ft|feet|')?/i.exec(s.size || ''); if (!m) return null;
      const a = +m[1], b = +m[2], u = (m[3] || '').toLowerCase(), k = u === 'mm' ? 1 : u === 'cm' ? 10 : /^in|"/.test(u) ? 25.4 : /^f|'/.test(u) ? 304.8 : Math.max(a, b) >= 200 ? 1 : Math.max(a, b) > 8 ? 10 : 304.8;
      w = a * k; h = b * k;
    }
    return w >= 50 && h >= 50 && w <= 3000 && h <= 3000 ? [cm(w), cm(h)] : null;
  }
  const kindOf = s => { const t = (s.kind + ' ' + s.name).toLowerCase(); return /granite/.test(t) ? 'Granite' : /tile|vitrified|ceramic|porcelain/.test(t) ? 'Tiles' : /marble|onyx|statuario|makrana|italian|travertine/.test(t) ? 'Marble' : 'Stone'; };
  async function colour(src) {
    try { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, s = [0, 0, 0]; for (let n = 0; n < d.length; n += 4) for (let j = 0; j < 3; j++) s[j] += d[n + j]; return s.map(v => +(v / 64 / 255).toFixed(3)); } catch { return [.7, .7, .7]; }
  }
  async function load() {
    let r; try { r = await fetch(`${API}/public/marble-rooms/${shopKey}`, { credentials: 'omit' }); } catch { return 'net'; }
    if (r.status === 404) return 'off'; if (!r.ok) return 'net';
    const d = await r.json(); shopIs(d.shop, d.phone, d.address); window.STONE_NO = {};
    U.stock = await Promise.all((d.stones || []).filter(s => s.thumb).map(async s => {
      const cat = kindOf(s), z = cat === 'Tiles' ? sizeOf(s) || [60, 60] : null, k = 'rs' + String(s.id).replace(/[^\da-f]/gi, '').slice(0, 16);
      if (s.number) window.STONE_NO[k] = line(s.number, 20).replace(/^M(?=\d+$)/, '');
      return { k, n: line(s.name, 60) || 'Stone', f: cat, cat, stk: 1, slab: 1, kind: 'vein', url: /^data:image\/jpeg;base64,[\w+/=]+$/.test(s.thumb) ? s.thumb : '', big: `${API}/public/marble-rooms/${shopKey}/photo/${encodeURIComponent(s.id)}?v=${+s.ver || 1}`,
        avg: await colour(s.thumb), ...(z ? { fit: 1, tile: z.join('x'), asp: Math.min(...z) / Math.max(...z) } : {}) };
    }));
    U.brand(); return U.stock.length ? '' : 'empty';
  }
  const U = window.UMC = {
    load,
    S, DEF, ROOT, from, one, shopKey, stock: null, site, merge, url, rgb, lum, font, FONTS, mark,
    get name() { return S.shop.name; }, get phone() { return String(S.shop.phone || '').replace(/\D/g, '').replace(/^0?(\d{10})$/, '91$1'); }, get address() { return S.shop.address; },
    get two() { const w = S.shop.name.split(' '); if (w.length < 2) return [S.shop.name, '']; let i = S.shop.name.includes(' & ') ? w.indexOf('&') : Math.ceil(w.length / 2); return [w.slice(0, i).join(' '), w.slice(i).join(' ')]; },
    brand() {                                         // fills [data-um="…"] on the customers' pages
      document.querySelectorAll('[data-um]').forEach(el => {
        const k = el.dataset.um;
        if (k === 'mark') { if (S.shop.logo || (S.shop.mark || 'U') !== el.textContent) mark(el, S.shop); }
        else if (k.startsWith('home.')) el.textContent = S.home[k.slice(5)] || '';
        else el.textContent = S.shop[k] || '';
      });
      if (S.shop.name !== DEF.shop.name) document.title = document.title.replace(DEF.shop.name, S.shop.name);
      let css = '.mark.has-logo{background:none!important;border:0!important;box-shadow:none!important;border-radius:6px!important}.mark.has-logo:after{display:none!important}';
      if (S.look.site !== DEF.look.site) { const ink = lum(S.look.site) > .4 ? '#1d1b18' : '#fff'; css += `:root{--acc:${S.look.site};--acc-ink:${ink}}body:not(.night) .hdr{background:${S.look.site};color:${ink}}.btn.d{color:${ink}!important}`; }
      if (S.look.font !== DEF.look.font) css += `:root{--display:${font(S.look.font)}}`;
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    },
  };
  // a page opened from the preview keeps the preview's settings
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => U.brand()); else U.brand();
})();
