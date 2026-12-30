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
  /* ?one = the single link a RISMAC marble shop gives to anyone: only the 3D rooms, without the 360° tool and the Design Maker,
     under the shop's own name (n), line (l), phone (p) and address (a) from the link. Text only: marks are taken out. */
  const Q = new URLSearchParams(location.search), one = Q.has('one'), qt = (k, max) => (Q.get(k) || '').replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  let from = 'site', over = null;
  if (/[?&]draft\b/.test(location.search)) { try { over = JSON.parse(window.parent.__um9 || window.parent.parent.__um9 || 'null'); } catch {} over = over || read('um9-draft');       // straight from customize.html, also where browser storage is off
    if (over) from = 'draft'; }
  else if (!one) { over = read('um9-local'); if (over) from = 'pc'; }
  const S = window.SHOWROOM = merge(over || site);
  if (one) {
    const n = qt('n', 60) || 'Marble showroom';
    S.shop = { name: n, line: qt('l', 90) || 'Marble · Granite · Tiles', lineHi: 'मार्बल · ग्रेनाइट · टाइल्स', mark: (n.match(/[\p{L}\p{N}]/u) || ['M'])[0].toUpperCase(), logo: '', phone: qt('p', 20).replace(/[^\d+ ]/g, ''), address: qt('a', 160), map: '', open: '' };
    S.home.designer = S.home.screens = false; S.designs = []; S.slabs = [];
  }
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
  const U = window.UMC = {
    S, DEF, ROOT, from, one, site, merge, url, rgb, lum, font, FONTS, mark,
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
