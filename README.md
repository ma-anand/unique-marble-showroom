# Unique Marble & Granite: showroom screens + 3D rooms

This website runs the showroom's LCD screens and lets customers design on their phones.
It is hosted free on GitHub Pages, so no shop PC has to stay on.

| Page | For | What it does |
|---|---|---|
| `index.html` | customers, the shop | Home page with links to every room and tool |
| `tv.html?screen=N` | each showroom screen | Plays the rooms by itself: the stones change, then the evening light comes on. It shows a QR code for the customer's phone. |
| `studio/` | customers | 3D rooms with baked light (from Design 8). Every surface can be changed. |
| `designer/room-360.html` | customers, the shop | Full design maker with every option (from Design 7) |
| `customize.html` | the shop | Change everything with a live preview: shop, look, playlist, stones, own slabs, offers, words, home page |
| `showroom.js` | the shop | The settings that all pages use. `customize.html` makes this file |

## How it fits together

```
 GitHub repo (public) ──auto-publish──►  GitHub Pages (free https website)
   edit showroom.js                         │
   in the browser                           ├──► Screen 1  tv.html?screen=1   (player box + Chrome, full screen)
                                            ├──► Screen 2  tv.html?screen=2
                                            ├──► …  up to 10
                                            │      every file is saved on the box: it keeps playing if the Wi-Fi drops
                                            │
                                            └──► Customer's phone (scans the QR code on a screen)
                                                   studio/#r=room&s=surface.stone  →  the same design, ready to change
```

* No server, no database and no monthly bill. Every screen is a browser showing a web page.
* All screens follow the clock, so they stay in step without talking to each other.
  `mode: 'spread'` shows a different room on each screen. `mode: 'same'` shows the same room on all of them at once, like a wall of screens.
* Each screen looks after itself. It saves files for offline use and checks `showroom.js` for changes every 10 minutes.
  If the 3D view freezes, it restarts it. It also reloads the 3D view every 4 hours and starts fresh at 4 am.

## Setting up a screen

1. **The player.** Any device with an HDMI port and a recent Chrome or Edge browser.
   * Demo (1–2 screens): a laptop with HDMI. Use the laptop screen plus one TV, or extend to 2 TVs.
   * Showroom (6–10 screens): one small mini PC per screen (an Intel N100 class box with 8 GB RAM is plenty for 1080p).
     A box with two HDMI ports can run 2 screens (two Chrome windows).
   * A cheap Android TV stick works too. Test one first: 3D needs a reasonable graphics chip.
2. **Open the link** in Chrome: `https://<your-site>/tv.html?screen=1` (2, 3 … for the other screens). Press **F** or click once for full screen.
3. **Start by itself** (Windows): make a shortcut in `shell:startup` with
   `chrome.exe --kiosk --autoplay-policy=no-user-gesture-required "https://<your-site>/tv.html?screen=1"`.
   Turn off sleep and the screen saver in Windows power settings, and set the PC's BIOS to power on after a power cut.
   For a box with two screens, add `--user-data-dir=C:\kiosk2 --window-position=1920,0` to the second shortcut.

Keys on a connected keyboard: **← →** change the room · **Space** hold · **Enter** design this room by hand · **V** saved designs · **F** full screen · **R** start again · **H** shows the keys.
URL extras: `&pr=0.75` draws fewer pixels on a slow box · `&room=40&card=6` shortens the timings for a quick check.

## Showing rooms with a keyboard (studio/)

**↑ ↓** pick the floor or a wall, **← →** change its stone. **1–9** open the rooms (1 is the whole house), **Space** is the next view,
**T** walks through the whole house by itself, **F** empties the room, **N** is evening. **H** shows every key, in English and Hindi.

**Wall colour follows the floor.** Tick the box under the surfaces (or press **R**): each new floor also puts a paint that suits it on the painted walls.
Three more suitable colours are beside it. Walls with stone or tiles stay as they are. The colours are in `SUIT` in `showcase.js`.

**Designs from the Design Maker.** Under *Designs* in the side panel, for walls, the kitchen tiles, bathroom walls and the floor:
picture tiles (the shop's tile sets, highlighters, gold strips, drawn designs), a floor border with corners, and a design in the middle
of the floor. **G** shows the next one. *Tile height* sets 2, 3, 4 or 5 ft or the full wall, measured from the slab in the kitchen, with an empty part between if wanted (**D** steps through them). *Edit this design* opens the design on the wall as a copy: change, swap, turn or take away single tiles, or put in other shop tiles.
*Make your own design* opens the Tile Design Maker: a picture for each tile box can come from
the stock, the camera, a photo or a page of a PDF, and is cut to shape first. Own pictures stay in that browser; a saved design takes
them along in *Copy to a file* and through `customize.html`. The drawings and the maker are in `studio/designs.js`, the PDF reader in `studio/assets/pdf/`.

**Saved designs.** Make a design before the customer comes, press **Enter** and give it a name. When the customer is there press **V**:
the designs fill the screen one by one with **← →**, with the names of the stones. `studio/index.html?saved` opens them directly.
They stay in that browser. *Copy to a file* takes them to another PC; `customize.html` → *Saved designs* puts them on the website for every device.
The code is in `showcase.js`.

## Customising (customize.html)

Open `customize.html` in Chrome or Edge. Every change shows in the preview. When it looks right, open **Save**:

* **Use on this PC** keeps the settings in this browser. Screens open in the same browser change at once. Good for a demo.
* **Download website files** gives a zip with `showroom.js` and the photos (`shop/`). Unzip it, drop everything on the repository's
  upload page and press **Commit changes**. All screens and customers' phones follow within about 20 minutes.
* **Save a backup** keeps all settings and photos in one file.

What can be changed: shop name, logo, WhatsApp number, address, hours · colours, heading letters, text size and side, English/Hindi,
camera movement, what is shown, a moving line · playlist, a list for one screen, timings, black screen when closed · stones for each
surface, names, rates, hidden stones · up to 12 own slab photos · offer cards with photo, dates and WhatsApp QR · all words · the home page.
Screens turned upright (portrait) are laid out by themselves.

`config.js` reads the settings for every page. A PC with its own settings does not follow the website until
"Go back to the website's settings on this PC" is pressed.

## Changing the file by hand


Open `showroom.js` on github.com, click the pencil icon, edit, then click **Commit changes**. The site updates in about a minute, and the screens pick it up within 10 minutes.

* `screens`: how many screens are in use (rooms are spread over them)
* `playlist`: the order of rooms, stone close-ups (`'spot'`) and cards (`'card:rate'`)
* `perScreen`: give a screen its own list
* `cards`: the offer cards (English + Hindi)
* `names` / `hide`: rename or hide a stone on the screens
* `stones`: which stones are tried on floors, feature walls, counters, steps, outside walls…

Stone keys: marbles `statuario carrara ivory botticino rosebeige taupe bardiglio emperador marquina blacksilk midnight verde`, onyx `onyxrosso`,
travertine `travclassic travwalnut`, the shop's own (from Design 7) `s7-calacatta s7-statuario s7-makrana s7-botticino s7-onyx s7-emperador s7-noirGold s7-nero s7-verde s7-galaxy s7-absBlack s7-tanBrown s7-steelGrey s7-kota s7-sandstone`,
and the shop's granite photos `g-…` (see `studio/assets/catalog.js` and `studio/assets/meta.js`).

## Taking in new work from Design 7 and Design 8

Designs 7 and 8 keep changing in their own folders. To bring the latest into this site:

```
python tools/sync_designs.py
git add -A && git commit -m "Sync Design 7 and 8" && git push
```

The script copies `../design-7-photoreal-3d` into `designer/` and `../design-8-real-room` into `studio/`.
It takes the god picture tiles out and adds the showroom hooks again. It prints what changed.
If Design 8's code has moved so much that a hook no longer fits, it stops and says which one.

The claude.ai copy holds the home page, the screen player and the 3D rooms. Its "Full design maker" button opens the website.

## Notes

* The marble names of the ambientCG textures are sample names. Rename them in `showroom.js` (`names`) to the shop's real slab names.
* No prices are shown. The screens say "Ask for today's rate at the counter".
* God picture tiles are not in this public copy. The pooja room uses the mandala, the swans and the borders.
* Test on your own computer: run `python -m http.server 8000` in this folder, then open `http://localhost:8000/tv.html`.
  Double-clicking the files does not work: the 3D page needs a web address.

Sources: three.js 0.170 (MIT, in `vendor/`), qrcode-generator (MIT, in `vendor/`), pdf.js 4.10 (Apache 2.0, in `studio/assets/pdf/`), ambientCG and Poly Haven (CC0) textures and models, and the shop's own slab photos.
