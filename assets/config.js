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

/* Header navigation: two places only. Everything a customer can order lives in the Marketplace. */
export const NAV = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'market', label: 'Marketplace', href: '/marketplace/' }
];


/* Landing banners. Four are finished artwork with the button drawn into the image:
   `cta.box` is that button's position in the 2048x768 artwork ([x, y, width, height] px),
   and a real link is laid exactly over it. The two festive photos carry live text instead. */
const BN = name => ({ src: `assets/banner-${name}.jpg` });
export const BANNER_SIZE = [2048, 768];
export const HERO_SLIDES = [
  { id: 'sweet', banner: true, image: { ...BN('sweet-cravings'), alt: 'Sweet cravings? Let\u2019s have a Rasogola! Rasagola in a brass bowl with Chhena Poda' },
    cta: { label: 'Discover our desserts', box: [230, 535, 610, 102], cover: true, target: '/marketplace/?cat=sweets' } },
  { id: 'odisha', banner: true, image: { ...BN('taste-of-odisha'), alt: 'The taste of Odisha: from street favourites to traditional classics. Dahibara with Chhena Poda and Kheeri' },
    cta: { label: 'Explore Odia specials', box: [170, 558, 608, 100], target: '/marketplace/?cat=odia' } },
  { id: 'celebration', banner: true, image: { ...BN('celebration'), alt: 'Planning a celebration? Birthdays, anniversaries, family gatherings, office lunch and house parties' },
    cta: { label: 'Enquire for party orders', box: [206, 547, 586, 96], target: '/celebrate/' } },
  { id: 'odia', banner: true, image: { ...BN('odia-flavours'), alt: 'Authentic Odia flavours on your plate: breakfast, lunch, dinner and fast food' },
    cta: { label: 'Explore our food', box: [293, 604, 499, 91], target: '/marketplace/' } },
  { id: 'feast', anchor: 'right', title: 'Every occasion,', accent: 'well fed.',
    text: 'Breakfast, lunch, dinner, family meals, office lunches and party orders.',
    image: { ...BN('festive-feast'), alt: 'A festive spread of fish fry, chicken curry, biryani, dal and rasagola' },
    ctas: [{ label: 'Plan a party order', target: '/celebrate/', style: 'red', arrow: true }, { label: 'Visit Us', target: '#visit', style: 'ghost' }] },
  { id: 'season', anchor: 'right', title: 'Food that feels', accent: 'familiar.',
    text: 'Fresh breakfast, comforting meals, evening cravings and food made with care.',
    image: { ...BN('festive-season'), alt: 'Chicken curry, biryani, raita and fish fry on a festive table' },
    ctas: [{ label: 'Open the marketplace', target: '/marketplace/', style: 'red', arrow: true }, { label: 'WhatsApp Us', wa: 'general', style: 'ghost' }] }
];

/* Meal plans: each one starts a WhatsApp enquiry (Marketplace, bottom of the page) */
export const MEAL_PLANS = [
  { title: 'Daily lunch box', desc: 'A fresh, homestyle lunch every working day.', message: 'Hi Swaadbhar Kitchen, I would like to know about a daily lunch box plan.' },
  { title: 'Office meal plan', desc: 'Regular lunches for your team, set up once.', message: 'Hi Swaadbhar Kitchen, I would like to set up a regular meal plan for our office.' },
  { title: 'Weekly plan', desc: 'Breakfast, lunch or dinner, planned for the week.', message: 'Hi Swaadbhar Kitchen, I would like to know about a weekly meal plan.' },
  { title: 'Monthly plan', desc: 'Everyday meals for the month, closer to home cooking.', message: 'Hi Swaadbhar Kitchen, I would like to know about a monthly meal plan.' }
];

/* Odisha district food stories live in assets/odisha-food.js */
export const MAP_DATA_URL = 'assets/odisha-districts.json';
export const MAP_CREDIT = 'District boundaries: geoBoundaries (LGD / Pathways Data, 2021), ODbL 1.0';
