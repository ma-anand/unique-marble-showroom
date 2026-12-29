"""Bring the latest Design 7 and Design 8 into this showroom folder.

    python tools/sync_designs.py            (from the design-9-showroom folder)

- designer/  <- ../design-7-photoreal-3d   (all files except the .js model copies)
- studio/    <- ../design-8-real-room      (index.html + assets, without the .js copies, the baker or the v1 room)
Then, in the copies only:
- the god picture tiles are taken out (this is a public website); mandala, swans and borders stay
- studio gets the showroom hooks: local three.js, ?show mode for tv.html, short QR links, setStone, heartbeat
Designs 7 and 8 themselves are never changed. Prints what changed."""
import hashlib, json, pathlib, posixpath, re, shutil, sys

HERE = pathlib.Path(__file__).resolve().parent.parent
D7 = HERE.parent / 'design-7-photoreal-3d'
D8 = HERE.parent / 'design-8-real-room'
GODS = ['ganesh', 'laxmi', 'laxmi-ganesh-saraswati', 'ram-darbar', 'kali-mata', 'shiva', 'om-namah-shivaya']
GOD_RE = re.compile(r'(^|/)(' + '|'.join(map(re.escape, GODS)) + r')(_th)?\.jpg$')


def md5(p):
    return hashlib.md5(p.read_bytes()).hexdigest()


def mirror(src, dst, keep, label):
    """Copy the files keep(rel) accepts from src to dst; delete files in dst that are no longer wanted."""
    want = {}
    for f in src.rglob('*'):
        if f.is_file():
            rel = f.relative_to(src).as_posix()
            if keep(rel):
                want[rel] = f
    new = changed = gone = 0
    for rel, f in want.items():
        t = dst / rel
        if not t.exists():
            new += 1
        elif t.stat().st_size != f.stat().st_size or md5(t) != md5(f):
            changed += 1
        else:
            continue
        t.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, t)
    if dst.exists():
        for t in list(dst.rglob('*')):
            if t.is_file() and t.relative_to(dst).as_posix() not in want:
                t.unlink(); gone += 1
    print(f'{label}: {len(want)} files, {new} new, {changed} changed, {gone} removed')


# ---------------------------------------------------------------- copy
def keep7(rel):
    if GOD_RE.search(rel) or rel == 'images/shop/pics.js':
        return False
    if rel.startswith('tools/'):
        return False
    if rel.startswith('models/') and rel.endswith('.js'):
        return False
    return True


def keep8(rel):
    if rel in ('index.html', 'designs.js'):
        return True
    if not rel.startswith('assets/') or GOD_RE.search(rel):
        return False
    if rel in ('assets/room.glb',) or rel.startswith('assets/lm/'):
        return False                                   # the first prototype's room, not used by the page
    if rel.endswith('.js'):
        return rel in ('assets/rooms.js', 'assets/catalog.js', 'assets/meta.js', 'assets/numbers.js', 'assets/stone-numbers.js', 'assets/pdf/pdf.js', 'assets/pdf/pdf.worker.js')
    return True


# ---------------------------------------------------------------- god pictures out of the code
KEYS = r'(?:gGanesh|gLaxmi2|gLaxmi|gRam|gKali|gShiva|bOm)'
ENTRY = re.compile(KEYS + r":\s*\[[^\]]*\],?\s*")
SWAP = {"'gGanesh'": "'gMandala'", "'gLaxmi'": "'gSwans'", "'gShiva'": "'gMandala'"}


def strip_gods(s):
    s = ENTRY.sub('', s)
    for a, b in SWAP.items():
        s = s.replace(a, b)
    left = re.findall(KEYS + r'\b', s)
    if left:
        raise SystemExit('god picture keys still in the page: ' + ', '.join(sorted(set(left))))
    return s


# ---------------------------------------------------------------- showroom hooks in studio/index.html
def patch_studio(s):
    def rep(old, new):
        nonlocal s
        n = s.count(old)
        if n != 1:
            raise SystemExit(f'Design 8 has changed where the showroom hook goes ({n} matches): {old[:80]!r}')
        s = s.replace(old, new)

    rep('{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}',
        '{"imports":{"three":"../vendor/three/build/three.module.js","three/addons/":"../vendor/three/jsm/"}}')
    rep('</head>', """<script>if (/[?&]show/.test(location.search)) document.documentElement.classList.add('show');</script>
<style>
html.show .hdr,html.show #panel,html.show .rtabs,html.show #inside,html.show #hint,html.show .dock,html.show #hot,
html.show #toast,html.show #busy,html.show #guide,html.show #loader{display:none!important}
html.show .app{top:0}
html.show .stage{height:100%!important}
html.show #c{cursor:none}
</style>
</head>""")
    rep("const SHOT = /[?&]shot/.test(location.search);",
        "const SHOT = /[?&]shot/.test(location.search);\nconst TVSHOW = /[?&]show/.test(location.search);              // the showroom TV player drives this page")
    rep("const PR_MAX = Math.min(devicePixelRatio, MOB ? 1.5 : 2); let prNow = PR_MAX;",
        "const QPR = parseFloat((location.search.match(/[?&]pr=([\\d.]+)/) || [])[1]);\n"
        "const PR_MAX = QPR > 0 ? QPR : TVSHOW ? Math.min(devicePixelRatio, 1) : Math.min(devicePixelRatio, MOB ? 1.5 : 2); let prNow = PR_MAX;")
    rep("const canvas = $('#c');",
        "const canvas = $('#c');\ncanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (TVSHOW) setTimeout(() => location.reload(), 1200); });")
    rep("if (k === 'centre' && !SHOT && view === 'centre')", "if (k === 'centre' && !SHOT && !TVSHOW && view === 'centre')")
    rep("if (!guided && !SHOT) setTimeout", "if (!guided && !SHOT && !TVSHOW && !fromTV) setTimeout")
    rep("function writeHash() { if (ART || !roomId) return;", "function writeHash() { if (window.Showcase && roomId && !TVSHOW) Showcase.mark(roomId, state); if (ART || TVSHOW || !roomId) return;")
    rep("!RM._hdOn) loadRoom(roomId);", "!RM._hdOn) window.__hdLoad = loadRoom(roomId);")          # showcase.js waits for it before it opens another room
    rep("function renderSaved() {", "function renderSaved() { if (window.Showcase) return Showcase.list();")
    rep("if (look.spin && !look.drag && !look.glide) { look.yaw += 0.00011 * dt; applyLook(); }",
        "if (look.spin && !look.drag && !look.glide) { look.yaw += (look.spinV || 0.00011) * dt; applyLook(); }")
    rep("""  if (id && P.get('d')) { try { designs[dkey(ROOMS[id].room)] = JSON.parse(unb64(P.get('d'))); } catch {} }
  return id;""", """  if (id && P.get('d')) { try { designs[dkey(ROOMS[id].room)] = JSON.parse(unb64(P.get('d'))); } catch {} }
  if (id && P.get('s')) {
    const D = designs[dkey(ROOMS[id].room)] ||= {};
    for (const part of P.get('s').split('~')) {
      const [k, v] = part.split('.'), sf = ROOMS[id].surfaces.find(x => x.k === k);
      if (sf && v) D[k] = stoneState(D[k] || defState(ROOMS[id].room, sf), v);
    }
  }
  fromTV = P.get('src') === 'tv';
  return id;""")
    rep("let started = false;", """let started = false, fromTV = false;
// put a stone (or a paint, '#rrggbb' / 6 hex digits) on a surface state
function stoneState(st, v, extra) {
  if (IK[v]) st = { ...st, mode: 'stone', k: v, ...(st.mode === 'paint' ? { f: 'p', size: 'bm', gw: 0 } : {}) };
  else if (/^#?[0-9a-f]{6}$/i.test(v)) st = { ...st, mode: 'paint', paint: v[0] === '#' ? v : '#' + v, f: 'm' };
  return { ...st, ...(extra || {}) };
}
async function setStone(k, v, extra, o = {}) {
  const sf = SF(k); if (!sf) return false;
  state[k] = stoneState(state[k] || defState(RM.room, sf), v, extra);
  await applySurface(k, o); return true;
}""")
    rep("selectSurf, openPanel, state: () => state, applySurface, changed, tab, rooms };",
        """selectSurf, openPanel, state: () => state, applySurface, changed, tab, rooms,
    setStone, glow, spin, look, glideTo, dirOf, surfView, snapshot, items: IK, roomList: ROOMS, label: RLABEL, hindi: HINDI,
    views: () => VIEWS, meta: () => RM, roomId: () => roomId, night: () => night, camera: () => camera,
    x: { ITEMS, PAINTS, TAB_ORDER, ROOM_NO, NO, SF, SIZEN, dkey, goneSurf, kdOn, catsFor, isTile, finFor, FIN_PAINT, itemTex, itemName, thumb, focusSurf, stepView, setShow, setFurn, applyReady, lookList, openDesign, openRoom, tabRoomId, roomIdFor, present, toast, wallKeys, renderSaved,
      get cur() { return cur; }, get cat() { return cat; }, set cat(v) { cat = v; }, get allW() { return allW; }, set allW(v) { allW = v; }, get show() { return SHOW; }, get empty() { return noFurn; }, get lookOn() { return lookOn; }, get busy() { return !!(opening || walking || enterAnim); }, stopTour() { tourOn = 0; } } };
  if (window.Showcase) Showcase.start(window.__d8);
  if (fromTV) setTimeout(() => toast('This is the design from our showroom screen · change anything you like'), 1200);""")
    rep("  const dt = Math.min(64, now - lastT); lastT = now;",
        "  const dt = Math.min(64, now - lastT); lastT = now; window.__beat = (window.__beat || 0) + 1;")
    return s


# ---------------------------------------------------------------- the shop's own settings (showroom.js + config.js)
def swap(s, pairs, what):
    for old, new, count in pairs:
        n = s.count(old)
        if n != count:
            raise SystemExit(f'{what} has changed where a shop setting goes ({n} matches, wanted {count}): {old[:80]!r}')
        s = s.replace(old, new)
    return s


def shop_studio(s):
    """Shop name, logo, WhatsApp number, colours and the shop's own slabs in the room studio."""
    return swap(s, [
        ('<script src="assets/stone-numbers.js"></script>', '<script src="../showroom.js"></script><script src="../config.js"></script><script src="../showcase.js"></script>\n<script src="assets/stone-numbers.js"></script>', 1),
        ('<span class="mark">U</span>', '<span class="mark" data-um="mark">U</span>', 3),
        ('<b>Unique Marble<span class="ng"> &amp; Granite</span></b>', '<b data-um="name">Unique Marble &amp; Granite</b>', 1),
        ('</span><b>Unique Marble &amp; Granite</b></div>', '</span><b data-um="name">Unique Marble &amp; Granite</b></div>', 1),
        ('<p>Unique Marble &amp; Granite</p>', '<p data-um="name">Unique Marble &amp; Granite</p>', 1),
        ("g.fillText('Unique Marble', W / 2, H * .44 + rise); g.fillText('& Granite', W / 2, H * .67 + rise);", "g.fillText(UMC.two[0], W / 2, H * .44 + rise, W * .9); g.fillText(UMC.two[1], W / 2, H * .67 + rise, W * .9);", 1),
        ("g.fillText('U', cx, cy + 4);", "g.fillText(UMC.S.shop.mark || 'U', cx, cy + 4, 110);", 1),
        ("g.fillText('Unique Marble & Granite', cx, H * .64 + rise);", "g.fillText(UMC.name, cx, H * .64 + rise, W * .9);", 1),
        ("'https://wa.me/?text=' + encodeURIComponent('Hello Unique Marble & Granite, I", "'https://wa.me/' + UMC.phone + '?text=' + encodeURIComponent('Hello ' + UMC.name + ', I", 1),
        ("function asset(rel) {\n", "function asset(rel) {\n  if (/^(data:|https?:)/.test(rel)) return Promise.resolve(rel);          // the shop's own slab photo\n", 1),
        ("ITEMS.push({ ...s, cat: s.f, img: 'stones/' + s.k + '.jpg', th: 'thumbs/' + s.k + '.jpg' });", "ITEMS.push({ ...s, cat: s.f, img: s.url || 'stones/' + s.k + '.jpg', th: s.url || 'thumbs/' + s.k + '.jpg' });", 1),
        ("const thumb = k => IK[k] ? `url(assets/${IK[k].th})` : 'none';", "const thumb = k => IK[k] ? `url(${IK[k].url || 'assets/' + IK[k].th})` : 'none';", 1),
        ("{ n: v.n, p: B2T(...v.p), t: B2T(...v.t) }]));", "{ n: v.n, p: B2T(...v.p), t: B2T(...v.t) }]));\n  if (RM.room === 'living' && VIEWS.overview) VIEWS.overview.p.z -= 0.25;          // this camera stood inside the bookshelf", 1),
        ("'assets/' + ((IK[state[sf.k].k] || {}).th || '')", "thumb(state[sf.k].k).slice(4, -1)", 1),
    ], 'Design 8')


def shop_designer(s):
    """Shop name, address and WhatsApp number in the design maker."""
    return swap(s, [
        ('<script src="stone-numbers.js"></script>', '<script src="../showroom.js"></script><script src="../config.js"></script><script src="stone-numbers.js"></script>', 1),
        ('<small>Unique Marble &amp; Granite</small>', '<small data-um="name">Unique Marble &amp; Granite</small>', 1),
        ('`Hello Unique Marble & Granite, ', '`Hello ${UMC.name}, ', 2),
        ("waTo('',`Hello", "waTo(UMC.phone,`Hello", 1),
        ('tile design from Unique Marble & Granite', 'tile design from ${UMC.name}', 1),
        ("'My room design from Unique Marble & Granite'", "'My room design from '+UMC.name", 1),
        ("'\\n\\nUnique Marble & Granite'", "'\\n\\n'+UMC.name", 1),
        ("'Unique Marble & Granite, Tajpur Road, Samastipur'", "UMC.name+', '+UMC.address", 1),
        ("i.name||'Unique Marble & Granite'", "i.name||UMC.name", 1),
        ("i.addr||'Tajpur Road, Dudhpura, Samastipur'", "i.addr||UMC.address", 1),
        ("tel:i.tel||''", "tel:i.tel||UMC.S.shop.phone||''", 1),
        ("f('name','Shop name','Unique Marble & Granite')", "f('name','Shop name',UMC.name)", 1),
    ], 'Design 7')


def vendor_addons():
    """Design 8 loads three.js add-ons from the CDN; this site keeps its own copy in vendor/three/jsm.
    When Design 8 starts using a new add-on, fetch that file (and the add-ons it imports) for three 0.170.0."""
    import urllib.request
    base = 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/'
    page = (HERE / 'studio/index.html').read_text(encoding='utf-8')
    todo = re.findall(r"from 'three/addons/([^']+)'", page)
    seen = set()
    while todo:
        rel = todo.pop()
        if rel in seen:
            continue
        seen.add(rel)
        dst = HERE / 'vendor/three/jsm' / rel
        if not dst.exists():
            with urllib.request.urlopen(base + rel, timeout=60) as r:
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_bytes(r.read())
            print('vendor: added three.js add-on', rel)
        src = dst.read_text(encoding='utf-8')
        for dep in re.findall(r"from '(\.{1,2}/[^']+)'", src):
            todo.append(posixpath.normpath(posixpath.join(posixpath.dirname(rel), dep)))


def fix_text(path, fn):
    s = path.read_text(encoding='utf-8')
    path.write_text(fn(s), encoding='utf-8', newline='\n')


def main():
    for d in (D7, D8):
        if not d.exists():
            raise SystemExit('Not found: ' + str(d))
    before = {p: md5(p) for p in (HERE / 'designer/room-360.html', HERE / 'studio/index.html') if p.exists()}
    mirror(D7, HERE / 'designer', keep7, 'designer (Design 7)')
    mirror(D8, HERE / 'studio', keep8, 'studio (Design 8)')
    fix_text(HERE / 'designer/room-360.html', lambda s: shop_designer(strip_gods(s)))
    fix_text(HERE / 'studio/index.html', lambda s: shop_studio(patch_studio(strip_gods(s))))
    vendor_addons()
    off = HERE / 'designer/offline-files.json'
    J = json.loads(off.read_text(encoding='utf-8'))
    J['files'] = [f for f in J['files'] if (HERE / 'designer' / f).exists()]
    off.write_text(json.dumps(J, indent=1), encoding='utf-8', newline='\n')
    for p, h in before.items():
        print(p.relative_to(HERE).as_posix(), 'changed' if md5(p) != h else 'same')
    print('done')


if __name__ == '__main__':
    main()
