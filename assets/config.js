/* ==========================================================================
   Swaadbhar Kitchen — all business details and page content live here.
   Change a phone number, address, message or story in this one file.
   ========================================================================== */

export const RESTAURANT = {
  name: 'Swaadbhar Kitchen',
  tagline: 'Fresh. Tasty. Everyday.',
  whatsappNumber: '919573315703',          // country code + number, digits only
  phoneDisplay: '+91 95733 15703',
  phoneTel: '+919573315703',
  address: '35, Shivbagh Colony Road, near Bhaskara Physiotherapy Clinic, ShivBagh, Balkampet, Hyderabad, Telangana 500016',
  addressLines: ['35, Shivbagh Colony Road', 'near Bhaskara Physiotherapy Clinic', 'ShivBagh, Balkampet', 'Hyderabad, Telangana 500016'],
  services: [{ label: 'Dine In', icon: 'i-dine' }, { label: 'Takeaway', icon: 'i-bag' }, { label: 'Party & Bulk Orders', icon: 'i-group' }],
  // Add real timings when confirmed, e.g. [{ days: 'Mon – Sun', time: '7:00 am – 11:00 pm' }]
  openingHours: null,
  // Add the correct account URL when available; the link stays hidden until then.
  instagramUrl: null,
  // Google Maps listing id (CID) for "Swaadbhar kitchen" at this address; used for the embedded map pin.
  googleMapsCid: '4099307349789627751',
  logo: 'assets/logo.webp'                  // original logo, resized only
};

export const MESSAGES = {
  general: 'Hi Swaadbhar Kitchen, I would like to enquire about food.',
  order: 'Hi Swaadbhar Kitchen, I would like to place an order.',
  party: 'Hi Swaadbhar Kitchen, I would like to enquire about a party/bulk food order.',
  dish: dish => `Hi Swaadbhar Kitchen, I discovered ${dish} on your Odisha food map. Is it available?`,
  dishAvailable: dish => `Hi Swaadbhar Kitchen, I would like to order ${dish}.`
};

export const waLink = text =>
  `https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(text)}`;
export const telLink = () => `tel:${RESTAURANT.phoneTel}`;
export const directionsLink = () =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(RESTAURANT.name + ', ' + RESTAURANT.address)}`;
export const mapEmbedSrc = () => RESTAURANT.googleMapsCid
  ? `https://maps.google.com/maps?cid=${RESTAURANT.googleMapsCid}&output=embed`
  : `https://www.google.com/maps?q=${encodeURIComponent(RESTAURANT.name + ', ' + RESTAURANT.address)}&output=embed`;

/* Header navigation. `action` keeps unbuilt pages out: nothing links to a page that doesn't exist yet.
   Future pages: add { label, href: '/menu' } here once they are live. */
export const NAV = [
  { label: 'Home', target: '#home' },
  { label: 'Our Food', target: '#ourFood' },
  { label: 'Taste of Odisha', target: '#taste-odisha' },
  { label: 'Visit Us', target: '#visit' }
];

/* Images marked `placeholder: true` are stock photos standing in for Swaadbhar's own photography.
   They illustrate a type of food; they are not presented as dishes from this kitchen. */
const U = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const WM = (path, file, w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;

/* Landing banners. Four are finished artwork with the button drawn into the image:
   `cta.box` is that button's position in the 2048x768 artwork ([x, y, width, height] px),
   and a real link is laid exactly over it. The two festive photos carry live text instead. */
const BN = name => ({ src: `assets/banner-${name}.jpg` });
export const BANNER_SIZE = [2048, 768];
export const HERO_SLIDES = [
  { id: 'sweet', banner: true, image: { ...BN('sweet-cravings'), alt: 'Sweet cravings? Let\u2019s have a Rasogola! Rasagola in a brass bowl with Chhena Poda' },
    cta: { label: 'Discover our desserts', box: [230, 535, 610, 102], menu: 'sweet' } },
  { id: 'odisha', banner: true, image: { ...BN('taste-of-odisha'), alt: 'The taste of Odisha: from street favourites to traditional classics. Dahibara with Chhena Poda and Kheeri' },
    cta: { label: 'Explore Odia specials', box: [170, 558, 608, 100], target: '#taste-odisha' } },
  { id: 'celebration', banner: true, image: { ...BN('celebration'), alt: 'Planning a celebration? Birthdays, anniversaries, family gatherings, office lunch and house parties' },
    cta: { label: 'Enquire for party orders', box: [206, 547, 586, 96], wa: 'party' } },
  { id: 'odia', banner: true, image: { ...BN('odia-flavours'), alt: 'Authentic Odia flavours on your plate: breakfast, lunch, dinner and fast food' },
    cta: { label: 'Explore our food', box: [293, 604, 499, 91], target: '#ourFood' } },
  { id: 'feast', anchor: 'right', title: 'Every occasion,', accent: 'well fed.',
    text: 'Breakfast, lunch, dinner, family meals, office lunches and party orders.',
    image: { ...BN('festive-feast'), alt: 'A festive spread of fish fry, chicken curry, biryani, dal and rasagola' },
    ctas: [{ label: 'Enquire on WhatsApp', wa: 'party', style: 'red' }, { label: 'Visit Us', target: '#visit', style: 'ghost' }] },
  { id: 'season', anchor: 'right', title: 'Food that feels', accent: 'familiar.',
    text: 'Fresh breakfast, comforting meals, evening cravings and food made with care.',
    image: { ...BN('festive-season'), alt: 'Chicken curry, biryani, raita and fish fry on a festive table' },
    ctas: [{ label: 'Explore Our Food', target: '#ourFood', style: 'red', arrow: true }, { label: 'WhatsApp Us', wa: 'general', style: 'ghost' }] }
];

export const FOOD_CATEGORIES = [
  { id: 'breakfast', label: 'Breakfast', line: 'Puri, bara, upma and Odia morning favourites.', image: U('1789990642036-e10c2df4fc81', 320),
    message: "Hi Swaadbhar Kitchen, I would like to know today's breakfast menu." },
  { id: 'meals', label: 'Lunch & Dinner', line: 'Rice, roti, dal and fresh curries.', image: U('1788603092417-a01e665e0ab2', 320),
    message: "Hi Swaadbhar Kitchen, please share today's lunch and dinner menu." },
  { id: 'curry', label: 'Curry Point', line: 'Veg and non-veg curries, made fresh daily.', image: U('1772730064951-89b427965dbc', 320),
    message: "Hi Swaadbhar Kitchen, please share today's Curry Point menu." },
  { id: 'fastfood', label: 'Fast Food', line: 'Fried rice, noodles, rolls and starters.', image: U('1585032226651-759b368d7246', 320),
    message: 'Hi Swaadbhar Kitchen, I would like to know what fast food is available today.' },
  { id: 'family', label: 'Family Meals', line: 'Generous meals for the whole table.', image: U('1625398407796-82650a8c135f', 320),
    message: 'Hi Swaadbhar Kitchen, I would like to enquire about a family meal.' },
  { id: 'party', label: 'Office & Party Orders', line: 'Office lunches, functions and bulk orders.', image: U('1728910156510-77488f19b152', 320),
    message: 'Hi Swaadbhar Kitchen, I would like to enquire about a party/bulk food order.' }
];

/* Odisha district food stories live in assets/odisha-food.js */
export const MAP_DATA_URL = 'assets/odisha-districts.json';
export const MAP_CREDIT = 'District boundaries: geoBoundaries (LGD / Pathways Data, 2021), ODbL 1.0';
