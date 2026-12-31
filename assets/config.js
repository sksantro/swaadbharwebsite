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


/* The moving banner. Each scene is one dish: `cut` is its cut-out in assets/cut/, `title` breaks at |,
   `hot` adds steam, `garnish` is what falls when it arrives (leaf, coriander, petal, pista). */
export const SCENES = [
  { dish: 'chicken-curry', cut: 'chicken', title: 'Slow spice.|Big flavour.', text: 'Chicken curry in a deep, red gravy.', word: 'chicken curry?', hot: true, garnish: ['coriander'] },
  { dish: 'dahibara-aloodam', cut: 'dahibara', title: 'Odisha,|on your plate.', text: 'Lentil bara soaked in spiced curd, with potato aloodam.', word: 'dahibara?', garnish: ['coriander'] },
  { dish: 'chicken-dum-biryani', cut: 'biryani', title: 'Lift the lid.|It\u2019s biryani.', text: 'Fragrant rice and spiced chicken, made to satisfy.', word: 'biryani?', hot: true, garnish: ['coriander', 'leaf'] },
  { dish: 'rasogola', cut: 'rasogola', title: 'Save room|for rasogola.', text: 'Soft chhena balls in light sugar syrup.', word: 'rasogola?', garnish: ['petal', 'pista'] },
  { dish: 'palak-paneer', cut: 'palak', title: 'Go green.|Go creamy.', text: 'Soft paneer in a rich palak gravy.', word: 'palak paneer?', hot: true, garnish: ['coriander', 'leaf'] }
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
