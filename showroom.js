/* =====================================================================
   SHOWROOM SCREENS — settings
   Change this file on GitHub (pencil icon → Commit). Every screen picks
   up the change by itself within about 10 minutes. No PC is needed.
   Easier: open customize.html, change things with a live preview, and
   download a new copy of this file from there.
   ===================================================================== */
window.SHOWROOM = {
  shop: {
    name: 'Unique Marble & Granite',
    line: 'Italian marble · Indian granite · Designer tiles',
    lineHi: 'इटैलियन मार्बल · ग्रेनाइट · डिज़ाइनर टाइल्स',
    mark: 'U',            // the letter in the round mark, used when there is no logo
    logo: '',             // e.g. 'shop/logo.png'
    phone: '',            // WhatsApp number, e.g. '98765 43210'. Fills the WhatsApp buttons and QR codes
    address: 'Tajpur Road, Dudhpura, Samastipur',
    map: '',              // Google Maps link
    open: '',             // e.g. 'Open 10 am to 8 pm, Sunday closed'
  },

  // How many screens are in the showroom (1–10). Used to spread the rooms over them.
  screens: 2,

  // 'spread' = each screen shows a different room at the same time
  // 'same'   = every screen shows the same thing at the same moment (a wall of screens)
  mode: 'spread',

  // Seconds for one room, and for one card (an offer card or a stone close-up)
  roomSeconds: 72,
  cardSeconds: 12,

  // What plays, in order, then it repeats.
  //   'living-M'   a room (living, bedroom, kitchen, bathroom, stairs, parking, balcony, pooja, poojat, house; size -S -M -L)
  //   'spot'       a full-screen close-up of the next stone
  //   'card:NAME'  one of the cards below
  playlist: [
    'living-L', 'spot', 'kitchen-M', 'card:rate', 'bathroom-M', 'spot',
    'bedroom-L', 'card:design', 'stairs-M', 'spot', 'house-M', 'card:welcome',
    'parking-M', 'spot', 'balcony-M', 'card:visit',
  ],

  // Give one screen its own list, e.g. the screen near the kitchen counter section:
  // perScreen: { 3: ['kitchen-M', 'spot', 'kitchen-L', 'card:rate'] },
  perScreen: {},

  cards: {
    welcome: { title: 'Welcome', hi: 'स्वागत है', sub: 'See every stone in a real, lit room before you buy', bg: 's7-calacatta' },
    rate:    { title: 'Ask for today’s rate', hi: 'आज का रेट काउंटर पर पूछें', sub: 'Every stone you see on these screens is in our showroom', bg: 's7-galaxy' },
    design:  { title: 'Free 3D design of your home', hi: 'अपने घर का 3D डिज़ाइन — फ़्री', sub: 'Tell us your room size. We show it with your stone, day and evening', bg: 'blacksilk' },
    visit:   { title: 'Touch the real slab', hi: 'असली स्लैब देखें और छुएँ', sub: 'Our team will take you to the slab you liked', bg: 'emperador' },
  },

  // Rename a stone on the screens (key: new name), or hide it.
  // Keys are listed in README.md. Example: names: { statuario: 'Statuario Extra' }
  names: {},
  hide: [],

  // Which stones are tried on each kind of surface (first ones come first). Leave as it is, or change.
  stones: {
    floor:   ['statuario', 's7-calacatta', 'botticino', 's7-makrana', 'rosebeige', 'carrara', 'ivory', 'travclassic', 's7-statuario'],
    feature: ['blacksilk', 's7-onyx', 'onyxrosso', 'emperador', 's7-noirGold', 'midnight', 'verde', 's7-emperador', 'marquina'],
    counter: ['s7-galaxy', 'g-black-pearl-granite', 's7-absBlack', 'g-silver-wave-granite', 's7-tanBrown', 'g-ruby-red-granite', 's7-steelGrey', 'g-coffee-brown-granite'],
    steps:   ['bardiglio', 's7-galaxy', 'botticino', 'g-black-pearl-granite', 's7-makrana', 'g-silver-wave-granite'],
    outside: ['s7-sandstone', 'travwalnut', 'g-rosy-grey-granite', 'g-copper-pink-granite', 'travclassic', 'g-salt-pepper-grey-granite'],
    parking: ['s7-kota', 'g-salt-pepper-grey-granite', 'g-rosy-grey-granite', 's7-steelGrey', 'g-charcoal-grey-granite'],
    temple:  ['s7-makrana', 'statuario', 's7-calacatta', 'ivory', 'botticino'],
  },

  // The live website. QR codes on the screens always open this address, so they also work
  // when the screens run from a copy (the claude.ai page or a PC).
  publicURL: 'https://ma-anand.github.io/unique-marble-showroom/',

  // Change this number after replacing room or stone files, so screens download them again.
  assetVersion: 1,
};
