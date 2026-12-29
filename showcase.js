/* Keyboard control and saved designs for the room studio.
   Saved designs: made before the customer comes, then shown full screen one after the other with the arrow keys.
   They stay in this browser; customize.html can put them on the website (SHOWROOM.designs) so every device has them. */
(function () {
  'use strict';
  if (/[?&]show(?![\w=])/.test(location.search)) return;                 // the TV player drives the page itself
  const KEY = 'd8v2-saved', MAX = 100, $ = s => document.querySelector(s);
  const read = () => { try { const L = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(L) ? L : []; } catch { return mem; } };
  let mem = [], D = null, X = null;
  const write = L => { mem = L; try { localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch { return false; } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const copy = o => JSON.parse(JSON.stringify(o));
  function el(tag, a = {}, ...kids) {
    const e = document.createElement(tag);
    for (const k in a) if (k === 'text') e.textContent = a[k]; else if (k.startsWith('on')) e[k] = a[k]; else e.setAttribute(k, a[k]);
    e.append(...kids); return e;
  }
  const CSS = `
.sc-hud{position:absolute;left:50%;bottom:132px;transform:translate(-50%,12px);z-index:7;display:flex;align-items:center;gap:14px;padding:10px 16px;border-radius:18px;background:rgba(15,14,12,.86);color:#f6f1e7;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:92%;white-space:nowrap}
.sc-hud.on{opacity:1;transform:translate(-50%,0)}body.show .sc-hud{bottom:90px}
.sc-hud .p{display:flex;flex-direction:column;align-items:flex-start;border-right:1px solid rgba(246,241,231,.2);padding-right:14px;font-size:12px;color:#d7b878;font-weight:700}.sc-hud .p b{color:#f6f1e7;font-size:15px}
.sc-hud i{width:40px;height:40px;border-radius:9px;background-size:cover;background-position:center;flex:none;opacity:.6}.sc-hud i.c{width:58px;height:58px;opacity:1;box-shadow:0 0 0 2px #d7b878}
.sc-hud .n{font-size:12px;color:rgba(246,241,231,.72)}.sc-hud .n b{display:block;font:500 20px var(--display);color:#f6f1e7}
.sc-show{display:none}body.sc-on .sc-show{display:flex;position:absolute;left:22px;right:22px;bottom:22px;z-index:8;align-items:flex-end;justify-content:space-between;gap:16px;pointer-events:none}
body.sc-on #cap,body.sc-on #showBar,body.sc-on #mplan,body.sc-on #showRis{display:none!important}
.sc-card{background:rgba(15,14,12,.82);color:#f6f1e7;border-left:3px solid #d7b878;border-radius:0 18px 18px 0;padding:16px 22px;max-width:min(760px,74vw);pointer-events:auto}
.sc-card small{color:#d7b878;font-weight:700;font-size:13px}.sc-card h2{font:500 clamp(24px,2.6vw,42px)/1.12 var(--display);margin:4px 0 12px;overflow-wrap:anywhere}
.sc-card ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px 18px}.sc-card li{display:flex;align-items:center;gap:9px;font-size:14px}.sc-card li i{width:34px;height:34px;border-radius:8px;background-size:cover;background-position:center}.sc-card li span{display:block;font-size:12px;opacity:.7}
.sc-nav{display:flex;gap:6px;pointer-events:auto}.sc-nav button{border:0;border-radius:12px;background:rgba(15,14,12,.82);color:#f6f1e7;padding:12px 16px;font-weight:700}
.sc-dlg{border:0;border-radius:20px;padding:0;background:var(--bg);color:#1d1b18;width:min(880px,94vw);max-height:90vh;box-shadow:0 30px 90px rgba(0,0,0,.4)}.sc-dlg::backdrop{background:rgba(12,11,10,.55)}
.sc-dlg .in{padding:24px 26px}.sc-dlg h2{font:500 26px var(--display);margin:0 0 4px}.sc-dlg p{margin:0 0 16px;color:#5b554c;font-size:14px}
.sc-keys{display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:6px 26px}.sc-keys div{display:flex;align-items:center;gap:12px;padding:6px 0;border-bottom:1px solid rgba(29,27,24,.09);font-size:14px;font-weight:600}
.sc-keys small{display:block;font-weight:500;color:#5b554c;font-size:12.5px}.sc-keys span.k{flex:none;min-width:84px;display:flex;gap:4px}
kbd{font:700 12.5px var(--ui);background:#fff;border:1px solid rgba(29,27,24,.25);border-bottom-width:3px;border-radius:7px;padding:4px 8px;color:#1d1b18}
.sc-dlg input{width:100%;font:600 17px var(--ui);padding:13px 14px;border-radius:12px;border:1px solid rgba(29,27,24,.3);background:#fff;color:#1d1b18}
.sc-row{display:flex;gap:10px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap}.sc-b{border:1px solid var(--line2);background:transparent;border-radius:11px;padding:10px 15px;font-weight:700;font-size:13.5px}.sc-b.p{background:var(--acc);color:var(--acc-ink);border-color:transparent}
.sc-dlg .sc-b.p{background:#1f4a3d;color:#fff}.sc-dlg .sc-b{border-color:rgba(29,27,24,.2)}
.sc-top{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.sc-top .p{flex:1 1 100%;padding:13px}
.sc-h{font-size:12.5px;font-weight:700;color:var(--ink2);margin:14px 0 8px}
.sc-it{border:1px solid var(--line);border-radius:14px;margin-bottom:10px;overflow:hidden}.sc-it .im{display:block;width:100%;aspect-ratio:16/8;border:0;background:#ddd center/cover}.sc-it .tx{padding:10px 12px 4px;font-size:12.5px;color:var(--ink2)}.sc-it .tx b{display:block;font-size:15px;color:var(--ink);overflow-wrap:anywhere}
.sc-it .bt{display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px 10px}.sc-it .bt button{padding:7px 11px;font-size:12.5px}
.sc-fol{margin-top:12px;padding:12px 14px;border:1px solid var(--line2);border-radius:14px}.sc-fol[hidden]{display:none}.sc-fol label{display:flex;gap:11px;align-items:center;cursor:pointer;font-weight:700;font-size:14px}.sc-fol label small{display:block;font-weight:500;color:var(--ink2);font-size:12.5px}
.sc-fol input{width:20px;height:20px;flex:none;accent-color:var(--acc)}.sc-fol .sw{display:flex;gap:8px;margin-top:10px}.sc-fol .sw:empty{display:none}.sc-fol .sw button{width:44px;height:32px;border-radius:9px;border:1px solid var(--line2)}.sc-fol .sw button[aria-pressed=true]{outline:2px solid var(--acc);outline-offset:2px}
.rtabs button{position:relative}.rtabs .kn{position:absolute;top:3px;right:5px;font:700 10px var(--ui);opacity:.65}
@media (pointer:coarse){.rtabs .kn,#scKeys{display:none}}
@media (max-width:760px){.sc-hud i:not(.c){display:none}.sc-show{flex-direction:column;align-items:stretch!important}.sc-card{max-width:none}}
@media (prefers-reduced-motion:reduce){.sc-hud{transition:none}}`;

  /* ---------- parts and stones with the arrow keys */
  function parts() {
    const M = D.meta(), L = M.surfaces.filter(s => !X.goneSurf(s.k) && !(X.kdOn() && (s.k === 'splash' || s.k === 'shutter'))).map(s => ({ k: s.k, n: s.label }));
    const w = X.wallKeys(); if (w.length > 1) L.splice(L.findIndex(p => p.k === w[0]), 0, { k: w[0], n: 'All walls', all: 1 });
    return L;
  }
  const at = L => Math.max(0, L.findIndex(p => p.k === X.cur && !!p.all === !!(X.allW && /^wall_/.test(X.cur))));
  function part(d) {
    const L = parts(), p = L[(at(L) + d + L.length) % L.length];
    D.selectSurf(p.k); X.allW = !!p.all;
    const st = D.state()[p.k], cats = X.catsFor(X.SF(p.k)); let c = st.mode === 'paint' ? 'Paint' : X.cat === 'Paint' ? 'All' : X.cat;
    if (c !== 'All' && c !== 'Paint' && (X.ITEMS.find(i => i.k === st.k) || {}).cat !== c) c = 'All';
    X.cat = cats.includes(c) ? c : cats[0];
    if (!p.all) X.focusSurf(p.k); else D.goView(D.views().overview ? 'overview' : 'room');
    hud();
  }
  function options() {
    const sf = X.SF(X.cur), ok = new Set(X.catsFor(sf));
    if (X.cat === 'Paint') return X.PAINTS.flatMap(([, l]) => l).map(([n, h]) => ({ paint: h, n: n + ' paint', t: 'Paint', bg: h }));
    return X.ITEMS.filter(s => ok.has(s.cat) && (X.cat === 'All' || s.cat === X.cat)).map(s => ({ k: s.k, n: s.n, t: s.cat, no: X.NO(s.k), bg: X.thumb(s.k) }));
  }
  let step = 0;
  const now = L => { const s = D.state()[X.cur]; return L.findIndex(o => s.mode === 'paint' ? o.paint === s.paint : o.k === s.k); };
  let want = null;                                               // where fast key presses have got to, before the picture has loaded
  async function stone(d) {
    const L = options(); if (!L.length) return;
    const base = want && want.cur === X.cur && want.cat === X.cat ? want.i : now(L), i = base < 0 ? (d > 0 ? 0 : L.length - 1) : (base + d + L.length) % L.length, o = L[i], n = ++step, cur = X.cur;
    want = { cur, cat: X.cat, i }; hud(L, i);
    if (o.k) await X.itemTex(o.k);
    if (n !== step || cur !== X.cur) return;
    want = null; const s = D.state()[cur];
    if (o.paint) { s.mode = 'paint'; s.paint = o.paint; if (!X.FIN_PAINT[s.f]) s.f = 'm'; }
    else { const was = X.isTile(s.k); s.mode = 'stone'; s.k = o.k; if (X.isTile(o.k) !== was || !X.finFor(s)[s.f]) s.f = X.isTile(o.k) ? 'g' : 'p'; }
    D.changed(); if (o.k && L[(i + d + L.length) % L.length].k) X.itemTex(L[(i + d + L.length) % L.length].k).catch(() => {});
  }
  function kind() { const c = X.catsFor(X.SF(X.cur)); X.cat = c[(c.indexOf(X.cat) + 1) % c.length]; const L = options(); if (now(L) < 0) stone(1); else hud(); }
  let hudT;
  function hud(L = options(), i = now(L)) {
    const h = $('.sc-hud'), P = parts(), p = P[at(P)], o = L[i], bg = q => { const e = el('i'); if (q) e.style.background = q.paint ? q.bg : `center/cover ${q.bg}`; return e; };
    const cur = bg(o); cur.className = 'c'; const n = L.length;
    h.replaceChildren(el('div', { class: 'p' }, '↑ ↓', el('b', { text: p ? p.n : '' })), bg(L[(i - 1 + n) % n]), cur, bg(L[(i + 1) % n]),
      el('div', { class: 'n' }, el('b', { text: o ? o.n : X.itemName(D.state()[X.cur]) }), `← → ${i + 1} of ${n} · ${X.cat === 'All' ? 'all stones' : X.cat} (C: change)`));
    h.classList.add('on'); clearTimeout(hudT); hudT = setTimeout(() => h.classList.remove('on'), 4200);
  }

  /* ---------- wall colour that follows the floor (the tick box under the surfaces, key R) */
  const FOLLOW = 'um9-wall-follows';
  let follow = false; try { follow = localStorage.getItem(FOLLOW) === '1'; } catch {}
  const SUIT = {                                                 // four wall paints for each kind of floor
    blue: ['Powder Blue', 'Silver Grey', 'Light Grey', 'Lavender'], green: ['Mint', 'Sage', 'Cream', 'Light Grey'], black: ['Blush', 'Light Grey', 'Sage', 'Cream'],
    red: ['Blush', 'Peach', 'Cream', 'Warm Grey'], brown: ['Cream', 'Peach', 'Sand', 'Warm Grey'], beige: ['Sand', 'Cream', 'Blush', 'Sage'],
    white: ['Warm Grey', 'Powder Blue', 'Sage', 'Blush'], grey: ['Silver Grey', 'Powder Blue', 'Lavender', 'Light Grey'] };
  function floorKind(it) {
    if (/amazonite|aqua|blue|sky/i.test(it.n)) return 'blue';
    if (/green|verde|kota|sage/i.test(it.n)) return 'green';
    const [R, G, B] = it.avg || [.7, .7, .7], l = .3 * R + .59 * G + .11 * B, warm = R - B, c = Math.max(R, G, B) - Math.min(R, G, B);
    if (B - R > .04) return 'blue'; if (G - Math.max(R, B) > .03) return 'green';
    if (l < .3 && c < .1) return 'black'; if (R - G > .1 && G - B < .06) return 'red';
    if (warm > .07) return l < .6 ? 'brown' : 'beige'; return l > .74 ? 'white' : 'grey';
  }
  function suits(k) {                                            // the paints for this floor; its own one first, always the same for the same stone
    const it = X.ITEMS.find(i => i.k === k); if (!it) return [];
    const kind = floorKind(it), all = X.PAINTS.flatMap(([, l]) => l), L = SUIT[kind].map(n => all.find(p => p[0] === n)).filter(Boolean);
    let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; h = /blue|green|red/.test(kind) ? 0 : h % (L.length || 1);        // a coloured floor always gets its own colour family first
    return [...L.slice(h), ...L.slice(0, h)];
  }
  const painted = () => X.wallKeys().filter(k => D.state()[k].mode === 'paint');
  function paintWalls([name, hex], tell = true) {
    const W = painted(), st = D.state(); if (!W.length) return;
    for (const k of W) { st[k].paint = hex; if (!X.FIN_PAINT[st[k].f]) st[k].f = 'm'; D.applySurface(k); }
    D.changed(); if (tell) X.toast('Walls: ' + name + ', to suit ' + X.itemName(st.floor));
  }
  function followNow() {
    if (!X.SF('floor')) return; if (!painted().length) return X.toast('The walls of this room have stone or tiles. Give them a paint first.');
    const p = suits(D.state().floor.k)[0]; if (!p) return; quiet = true; try { paintWalls(p); } finally { quiet = false; }
  }
  function setFollow(on) { follow = on; try { localStorage.setItem(FOLLOW, on ? '1' : ''); } catch {} if (on) followNow(); else X.toast('The wall colour stays as it is'); followBox(); }
  function followBox() {
    const b = $('.sc-fol'); if (!b) return; const f = X.SF('floor') && D.state().floor; b.hidden = !f || !X.wallKeys().length; if (b.hidden) return;
    b.querySelector('input').checked = follow; const W = painted(), on = W.length ? D.state()[W[0]].paint : '';
    b.querySelector('.sw').replaceChildren(...(W.length ? suits(f.k).map(p => el('button', { title: p[0], 'aria-label': p[0] + ' on the walls', 'aria-pressed': String(p[1] === on), style: 'background:' + p[1], onclick: () => paintWalls(p) })) : []));
  }

  /* ---------- undo */
  let past = [], last = null, quiet = false;
  const counted = { pic: ['t', 'a'], bd: ['len'], inl: ['a'] };     // the studio works these out itself after a change: not a change of the customer's
  const same = j => { const s = JSON.parse(j); for (const f of Object.values(s)) if (f && typeof f === 'object') for (const g in counted) if (f[g]) for (const x of counted[g]) delete f[g][x]; return JSON.stringify(s); };
  function mark(room, state) {
    const j = JSON.stringify(state);
    if (last && last.room === room && last.j !== j && !quiet && same(last.j) !== same(j)) { past.push(last); if (past.length > 60) past.shift(); }
    const f = last && last.room === room && !quiet && follow && X.cur === 'floor' && X.lookOn < 0 && state.floor && state.floor.mode !== 'paint' && last.f !== state.floor.k;
    last = { room, j, f: state.floor && state.floor.k };
    if (f) setTimeout(followNow, 0);                             // one Undo takes back the floor and the walls together
    followBox();
  }
  let undoing = Promise.resolve();
  const undo = () => (undoing = undoing.then(undoOne, undoOne));    // two quick presses: one after the other
  async function undoOne() {
    const p = past.pop(); if (!p) return X.toast('Nothing to undo');
    quiet = true; try { await X.openDesign({ room: p.room, s: JSON.parse(p.j), n: D.night() }); last = p; X.toast('Undone'); } finally { quiet = false; }
  }

  /* ---------- saved designs */
  const all = () => { const L = read(), ids = new Set(L.map(d => d.id)); return [...L, ...((window.SHOWROOM || {}).designs || []).filter(d => !ids.has(d.id)).map(d => ({ ...d, shop: 1 }))].filter(d => d && d.s && D.roomList[d.room]); };
  const roomName = d => { const [r, z] = d.room.split('-'); return `${D.label[r] || r} · ${X.SIZEN[z] || ''}`; };
  function stones(d) {                                            // the stones worth naming: one line each, equal walls together
    const out = [], walls = {};
    for (const sf of D.roomList[d.room].surfaces) {
      const s = d.s[sf.k]; if (!s || !(s.k || s.paint)) continue; if (d.e && ({ living: ['console'], kitchen: ['shutter'], stairs: ['console'] }[d.room.split('-')[0]] || []).includes(sf.k)) continue;
      const o = { n: X.itemName(s), l: sf.label, bg: s.mode === 'paint' ? s.paint : X.thumb(s.k), paint: s.mode === 'paint' };
      if (/^wall_/.test(sf.k)) { if (walls[o.n]) { walls[o.n].l = 'Walls'; continue; } walls[o.n] = o; }
      out.push(o);
    }
    return out;
  }
  const autoName = () => { const L = stones({ room: D.roomId(), s: D.state(), e: X.empty }), f = L.find(x => /floor/i.test(x.l)) || L[0], w = L.find(x => /feature|headboard|platform|wall/i.test(x.l) && x !== f); return [f, w].filter(Boolean).map(x => x.n).join(' + '); };
  const src = u => /^(data:image\/|https?:)/.test(u || '') ? u : u ? '../' + encodeURI(u) : '';
  function save() {
    let img = ''; try { img = D.snapshot(420).toDataURL('image/jpeg', 0.72); } catch {}
    const d = { id: uid(), room: D.roomId(), s: copy(D.state()), n: D.night(), e: X.empty ? 1 : 0, v: WHOLE.test(D.dbg().view) ? D.dbg().view : '', at: Date.now(), img };
    ask('Save this design', 'Give it a name you will remember, then press Enter.', autoName(), n => {
      const L = read(); if (L.length >= MAX) return X.toast(`${MAX} designs are saved already. Remove one first.`);
      d.name = n || autoName(); const kept = write([d, ...L]); list();
      X.toast(kept ? 'Saved. Press V to show your saved designs.' : window.claude ? 'Saved until you close this page. Use “Copy to a file” to keep it.' : 'This browser has no room to keep it. Remove an old design and save again.');
    });
  }
  function ask(title, sub, val, done) {
    const i = el('input', { value: val, maxlength: 80, 'aria-label': 'Name' }), g = el('dialog', { class: 'sc-dlg', style: 'max-width:480px' });
    const f = el('form', { class: 'in', onsubmit: e => { e.preventDefault(); g.close(); done(i.value.trim()); } }, el('h2', { text: title }), el('p', { text: sub }), i,
      el('div', { class: 'sc-row' }, el('button', { type: 'button', class: 'sc-b', text: 'Cancel', onclick: () => g.close() }), el('button', { class: 'sc-b p', text: 'Save' })));
    g.append(f); g.onclose = () => g.remove(); document.body.append(g); g.showModal(); i.select();
  }
  function edit(id, fn) { const L = read(), i = L.findIndex(d => d.id === id); if (i < 0) return; fn(L, i); write(L); list(); }
  function list() {
    const b = $('#sl'); if (!b || !D) return;
    const L = all(), own = L.filter(d => !d.shop), shop = L.filter(d => d.shop); $('#savedN').textContent = L.length;
    const B = (t, f, c = '', a = {}) => el('button', { class: 'sc-b ' + c, text: t, onclick: f, ...a });
    const row = d => { const p = el('button', { class: 'im', 'aria-label': 'Show ' + (d.name || roomName(d)), onclick: () => showAt(L.indexOf(d)) }); if (d.img) p.style.backgroundImage = `url("${src(d.img)}")`;
      const q = el('div', { class: 'bt' }, B('Show', () => showAt(L.indexOf(d)), 'p'), B('Change', () => open(d)));
      if (!d.shop) { const del = B('Remove', () => { if (del.dataset.y) return edit(d.id, (A, i) => A.splice(i, 1)); del.dataset.y = 1; del.textContent = 'Remove it?'; setTimeout(() => { delete del.dataset.y; del.textContent = 'Remove'; }, 3000); });
        q.append(B('Rename', () => ask('Rename', '', d.name || roomName(d), n => n && edit(d.id, (A, i) => { A[i].name = n; }))), B('↑', () => edit(d.id, (A, i) => { if (i) A.splice(i - 1, 0, A.splice(i, 1)[0]); }), '', { title: 'Show it earlier', 'aria-label': 'Show it earlier' }), del); }
      return el('div', { class: 'sc-it' }, p, el('div', { class: 'tx' }, el('b', { text: d.name || roomName(d) }), `${roomName(d)} · ${d.n ? 'Evening' : 'Day'}${d.e ? ' · Empty' : ''}`), q); };
    const top = el('div', { class: 'sc-top' });
    if (L.length) top.append(B('Show all to the customer (V)', () => showAt(0), 'p'));
    if (own.length) top.append(B('Copy to a file', exportFile)); top.append(B('Bring in from a file', importFile));
    b.replaceChildren(top, ...(L.length ? [] : [el('div', { class: 'empty', text: 'Nothing saved yet. Make a design, press Save (or Enter) and give it a name. When the customer comes, press V to show them all.' })]),
      ...(own.length ? [el('div', { class: 'sc-h', text: 'Saved on this device' }), ...own.map(row)] : []), ...(shop.length ? [el('div', { class: 'sc-h', text: 'On the website, on every device' }), ...shop.map(row)] : []));
  }
  async function open(d) { quiet = true; try { if (d.pics && window.__dg) await window.__dg.take(d.pics.map(p => ({ ...p, url: src(p.url) }))); await X.openDesign(d); if (!!d.e !== !!X.empty) X.setFurn(d.e ? 1 : 0); } finally { quiet = false; } last = null; mark(D.roomId(), D.state()); }
  async function exportFile() {
    const data = new Blob([JSON.stringify({ kind: 'room-designs', designs: read().map(d => { const P = window.__dg ? window.__dg.owned(d.s) : []; return P.length ? { ...d, pics: P } : d; }) })], { type: 'application/json' });
    if (window.claude) {                                   // the claude.ai copy saves files its own way
      const d = await window.claude.use('downloads').catch(() => null); if (!d) return X.toast('Files cannot be saved from this view. Use the website.');
      try { await d.save({ filename: 'saved-designs.json', data }); } catch { X.toast('The file was not saved'); } return;
    }
    const a = el('a', { href: URL.createObjectURL(data), download: 'saved-designs.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
  function importFile() {
    const f = el('input', { type: 'file', accept: '.json,application/json' });
    f.onchange = async () => { try {
      const J = JSON.parse(await f.files[0].text()), L = read(), ids = new Set(L.map(d => d.id)), N = (J.designs || []).filter(d => d && d.s && D.roomList[d.room] && !ids.has(d.id)).map(d => ({ ...d, id: d.id || uid(), img: /^data:image\//.test(d.img || '') ? d.img : '' }));
      for (const d of N) { if (d.pics && window.__dg) await window.__dg.take(d.pics, true); delete d.pics; }
      const kept = write([...L, ...N].slice(0, MAX)); list(); X.toast(kept ? `${N.length} designs added` : 'This browser has no room for all of them');
    } catch { X.toast('This is not a saved-designs file'); } };
    f.click();
  }

  /* ---------- showing them to a customer */
  const WHOLE = /^(room|overview|centre|feature|window|street|gate|drone)$/, viewOf = d => { const V = D.views(); return [d.v, 'room', 'overview', 'street', ...Object.keys(V)].find(k => k && V[k]); };
  let S = null;
  const showing = () => !!S;
  async function showAt(i) {
    const L = all(); if (!L.length) { D.tab('saved'); return X.toast('Nothing saved yet. Press Enter to save this design.'); }
    if (!S) { S = { back: { room: D.roomId(), s: copy(D.state()), n: D.night(), e: X.empty } }; document.body.classList.add('sc-on'); X.stopTour(); if (!X.show) X.setShow(1); }
    i = (i + L.length) % L.length; S.i = i; const d = L[i], me = S.n = (S.n || 0) + 1;
    $('.sc-card').replaceChildren(el('small', { text: `${i + 1} of ${L.length} · ${roomName(d)}` }), el('h2', { text: d.name || roomName(d) }), el('ul', {}, ...stones(d).slice(0, 6).map(o => { const p = el('i'); p.style.background = o.paint ? o.bg : `center/cover ${o.bg}`; return el('li', {}, p, el('div', {}, el('span', { text: o.l }), o.n)); })));
    while (S && S.busy) await new Promise(r => setTimeout(r, 60));
    if (!S || S.n !== me) return;                                 // another arrow key came in the meantime
    S.busy = 1; try { await window.__hdLoad; } catch {}
    try { await open(d); D.goView(viewOf(d)); } catch (e) { console.error(e); X.toast('Could not open this design'); } finally { if (S) S.busy = 0; }
    if (!S || S.n !== me) return;
    const nx = L[(i + 1) % L.length]; if (nx.room !== d.room) D.preloadRoom(nx.room);
  }
  async function endShow(keep) {
    if (!S) return; const b = S.back; while (S.busy) await new Promise(r => setTimeout(r, 60));
    S = null; document.body.classList.remove('sc-on'); if (X.show) X.setShow(0);
    try { await window.__hdLoad; } catch {}
    if (!keep) await open(b);
  }

  /* ---------- the keys */
  const KEYS = [['← →', 'Next stone or colour', 'अगला पत्थर / रंग'], ['↑ ↓', 'Next part: floor, wall, counter', 'फ़र्श, दीवार, काउंटर बदलें'], ['C', 'Kind: marble, granite, tiles, paint', 'मार्बल / ग्रेनाइट / टाइल / पेंट'], ['L', 'Next ready look', 'तैयार डिज़ाइन'], ['R', 'Wall colour follows the floor: on or off', 'फ़र्श बदलते ही दीवार का रंग भी बदले'],
    ['1 – 9', 'Rooms: 1 is the whole house', 'कमरे (1 = पूरा घर)'], ['Z', 'Room size: small, medium, large', 'कमरे का साइज़'], ['Space', 'Next view (Shift+Space: back)', 'अगला व्यू'], ['T', 'Walk through the whole house', 'पूरा घर अपने-आप दिखाएँ'],
    ['G', 'Next picture tile design, or floor design', 'अगला टाइल / फ़र्श डिज़ाइन'], ['D', 'Tile height: 2 ft, 3 ft, 5 ft, full wall, with a gap', 'टाइल की ऊँचाई'], ['J', 'Join slabs: 2 slabs one design, 4 slabs one design', '2 या 4 स्लैब का एक डिज़ाइन'], ['I', 'Bit (patti) between tiles or slabs: gold, steel, black, stone', 'टाइल / मार्बल के बीच बिट (पट्टी)'], ['X', 'Keep this look, then compare two looks', 'दो डिज़ाइन की तुलना'], ['Y', 'Torch test: see the shine', 'टॉर्च से चमक देखें'], ['Enter', 'Save this design', 'डिज़ाइन सेव करें'], ['V', 'Show saved designs, then ← →', 'सेव किए डिज़ाइन दिखाएँ'], ['N', 'Day or evening', 'दिन / शाम'], ['F', 'Furnished or empty', 'फ़र्नीचर / ख़ाली'],
    ['B', 'Big screen on or off', 'बड़ी स्क्रीन'], ['+ −', 'Zoom', 'ज़ूम'], ['0', 'Back to the room view', 'पूरा कमरा'], ['Shift+↑↓←→', 'Look around', 'चारों ओर देखें'],
    ['Backspace', 'Undo the last change', 'पिछला बदलाव वापस'], ['E', 'Estimate', 'एस्टिमेट'], ['P', 'Hide or show the side panel', 'साइड पैनल'], ['M', 'Choose by stone number', 'नंबर से चुनें'], ['Esc', 'Close', 'बंद करें'], ['H', 'This list', 'यह सूची']];
  function help() {
    const o = $('.sc-help'); if (o) return o.close();
    const g = el('dialog', { class: 'sc-dlg sc-help' }, el('div', { class: 'in' }, el('h2', { text: 'Keyboard' }), el('p', { text: 'The four arrow keys are enough for most customers: ↑ ↓ picks the floor or a wall, ← → changes its stone.' }),
      el('div', { class: 'sc-keys' }, ...KEYS.map(([k, t, hi]) => el('div', {}, el('span', { class: 'k' }, ...k.split(' ').filter(x => x !== '–' || k === '1 – 9').map(x => x === '–' ? '–' : el('kbd', { text: x }))), el('div', { style: 'display:block;border:0;padding:0' }, t, el('small', { text: hi, lang: 'hi' }))))),
      el('div', { class: 'sc-row' }, el('button', { class: 'sc-b p', text: 'Close', onclick: () => g.close() }))));
    g.onclose = () => g.remove(); document.body.append(g); g.showModal();
  }
  function room(n) {
    const t = X.TAB_ORDER.find(r => (X.ROOM_NO[r] === 11 ? 9 : X.ROOM_NO[r]) === n), id = t && X.tabRoomId(t); if (!id || t === X.dkey(D.meta().room)) return;
    X.openRoom(id);
  }
  function size() { const [r, z] = D.roomId().split('-'), L = ['S', 'M', 'L'].filter(q => D.roomList[r + '-' + q]); X.openRoom(r + '-' + L[(L.indexOf(z) + 1) % L.length]); }
  let tabbed = false, t0 = 0;
  addEventListener('pointerdown', () => { tabbed = false; }, true);
  addEventListener('keydown', e => {
    if (!D || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const k = e.key, t = performance.now(), fast = t - t0 < 60; if (k.length === 1) t0 = t;
    if (k === 'Tab') { tabbed = true; return; }
    if (e.target.matches && e.target.matches('input,textarea,select')) return;
    if (window.DM && DM.on) return;                                          // the Tile Design Maker has its own keys
    const dlg = $('dialog[open]'); if (dlg) { if (/^[h?]$/i.test(k) && dlg.matches('.sc-help')) { e.preventDefault(); dlg.close(); } return; }
    if (typeof Numbers !== 'undefined' && Numbers.on) return;                // choosing by number has its own keys
    if (fast && (k.length === 1 || k === 'Enter')) return;                  // a label scanner types very fast
    const own = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (tabbed && (k === 'Enter' || k === ' ')) return;                     // a button reached with Tab
    const g = $('#guide'); if (g && g.classList.contains('on') && (k === 'Enter' || k === 'Escape')) { own(); $('#guideOk').click(); return; }
    if (S) {                                                                 // showing saved designs
      if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown') { own(); showAt(S.i + 1); return; }
      if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') { own(); showAt(S.i - 1); return; }
      if (k === 'Escape' || /^v$/i.test(k)) { own(); if (!e.repeat) endShow(); return; }
      if (k === 'Enter') { own(); endShow(true); return; }
      if (/^[1-9ctlzfbmpergdjixy]$/i.test(k) || k === 'Backspace') { own(); return; }
    }
    if (/^Arrow/.test(k)) { if (e.shiftKey) return; own(); if (X.busy) return; if (k === 'ArrowUp' || k === 'ArrowDown') { if (!e.repeat) part(k === 'ArrowDown' ? 1 : -1); } else stone(k === 'ArrowRight' ? 1 : -1); return; }
    if (k === ' ') { own(); if (!e.repeat) X.stepView(e.shiftKey ? -1 : 1); return; }
    if (e.repeat && !/^[+=\-_]$/.test(k)) return;
    const f = { Enter: save, Backspace: undo, c: kind, v: () => showAt(0), t: () => X.present(), n: () => D.setNight(D.night() ? 0 : 1), f: () => X.setFurn(X.empty ? 0 : 1), b: () => X.setShow(X.show ? 0 : 1), r: () => setFollow(!follow), h: help, '?': help, z: size, g: () => window.__dg && window.__dg.next(e.shiftKey ? -1 : 1), d: () => window.__dg && window.__dg.height(e.shiftKey ? -1 : 1), j: () => window.__dg && window.__dg.join(e.shiftKey ? -1 : 1), i: () => window.__dg && window.__dg.bit(e.shiftKey ? -1 : 1), x: () => window.__dg && window.__dg.compare(), y: () => window.__dg && window.__dg.torch(),
      l: () => { const L = X.lookList(); if (L.length) X.applyReady((X.lookOn + 1) % L.length); else X.toast('This room has no ready looks'); }, e: () => { if (X.show) return; D.openPanel(true); D.tab($('#pEst').classList.contains('on') ? 'design' : 'est'); }, p: () => $('#cBig').click(),
      0: () => $('#cReset').click(), Home: () => $('#cReset').click(), '+': () => $('#cIn').click(), '=': () => $('#cIn').click(), '-': () => $('#cOut').click(), _: () => $('#cOut').click() }[k.length === 1 ? k.toLowerCase() : k];
    if (f) { own(); if (!X.busy || /^[bhBH?]$/.test(k)) f(); return; }
    if (/^[1-9]$/.test(k)) { own(); room(+k); }
  }, true);

  /* the number of each room on its tab */
  function badges() { const M = X.ROOM_NO; document.querySelectorAll('#rtabs button').forEach(b => { if (!b.querySelector('.kn')) b.append(el('span', { class: 'kn', 'aria-hidden': 'true', text: M[b.dataset.t] === 11 ? 9 : M[b.dataset.t] })); }); }

  window.Showcase = {
    mark, list, showing, showAt, all,
    start(d) {
      D = d; X = d.x; const L = read(); if (L.some(x => x && !x.id)) write(L.map(x => ({ ...x, id: x.id || uid() })));
      document.head.append(el('style', { text: CSS })); const st = $('#stage');
      const B = (t, f) => el('button', { text: t, onclick: f });
      st.append(el('div', { class: 'sc-hud', role: 'status' }), el('div', { class: 'sc-show' }, el('div', { class: 'sc-card' }), el('div', { class: 'sc-nav' }, B('← Back', () => showAt(S.i - 1)), B('Next →', () => showAt(S.i + 1)), B('Change this one', () => endShow(true)), B('Close', () => endShow()))));
      const hb = $('#helpBtn'), kb = el('button', { class: 'ib', id: 'scKeys', title: 'Keyboard (H)', 'aria-label': 'Keyboard keys', onclick: help }); kb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.1M10 10h.1M13.5 10h.1M17 10h.1M8 14h8"/></svg>'; hb.before(kb);
      $('#surfs').after(el('div', { class: 'sc-fol' }, el('label', {}, el('input', { type: 'checkbox', id: 'scFollow', onchange: e => setFollow(e.target.checked) }), el('span', {}, 'Wall colour follows the floor', el('small', { text: 'फ़र्श बदलते ही दीवार का रंग भी बदले', lang: 'hi' }))), el('div', { class: 'sw' })));
      $('#saveBtn').onclick = save; new MutationObserver(badges).observe($('#rtabs'), { childList: true }); badges(); list(); mark(D.roomId(), D.state());
      document.addEventListener('fullscreenchange', () => setTimeout(() => { if (S && !X.show) endShow(); }, 50));
      if (/[?&]saved\b/.test(location.search)) showAt(0);
    } };
})();
