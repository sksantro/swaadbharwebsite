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
  services: ['Dine-in', 'Takeaway', 'Party & bulk orders'],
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
  { label: 'Our Food', action: 'open-food' },
  { label: 'Taste Odisha', target: '#taste-odisha' },
  { label: 'Visit Us', target: '#visit' }
];

/* Images marked `placeholder: true` are stock photos standing in for Swaadbhar's own photography.
   They illustrate a type of food; they are not presented as dishes from this kitchen. */
const U = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const WM = (path, file, w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;

export const HERO_SLIDES = [
  {
    id: 'everyday',
    eyebrow: 'Everyday Swaadbhar',
    title: 'Food that feels familiar.',
    text: 'Fresh breakfast, comforting meals, evening cravings and food made with care.',
    image: { src: U('1585937421612-70a008356fbe', 1920), mobile: U('1585937421612-70a008356fbe', 900), alt: 'Bowls of freshly cooked Indian curries with rice', placeholder: true },
    ctas: [{ label: 'Explore Our Food', action: 'open-food', style: 'light' }, { label: 'WhatsApp Us', wa: 'general', style: 'ghost' }]
  },
  {
    id: 'odisha',
    eyebrow: 'The Odisha Connection',
    title: 'From Odisha, with memories.',
    text: 'Every flavour has a story. Discover the tastes and traditions that feel like home.',
    image: { src: WM('d/d1', 'Authentic_Oriya_Food.jpg', 1920), mobile: WM('d/d1', 'Authentic_Oriya_Food.jpg', 960), alt: 'A traditional Odia meal with rice, dal and several side dishes', placeholder: true, credit: 'Sampanna.pani, CC BY-SA 4.0' },
    ctas: [{ label: 'Explore Odisha Flavours', target: '#taste-odisha', style: 'light' }]
  },
  {
    id: 'occasions',
    eyebrow: 'Food for Every Occasion',
    title: 'From everyday hunger to special gatherings.',
    text: 'Breakfast, lunch, dinner, family meals, office lunches and party orders.',
    image: { src: U('1728910156510-77488f19b152', 1920), mobile: U('1728910156510-77488f19b152', 900), alt: 'A table filled with dishes for a family gathering', placeholder: true },
    ctas: [{ label: 'Enquire on WhatsApp', wa: 'party', style: 'light' }]
  }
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

/* Odisha food stories, keyed by district id (see assets/odisha-districts.json).
   `association` states how the dish is linked to the district: origin only where sources say so.
   `availableAtRestaurant`: true = confirmed on Swaadbhar's menu, false = not served, null = not confirmed yet.
   Districts without an entry stay selectable and show a neutral "story coming soon" state. */
export const FOOD_STORIES = {
  cuttack: {
    dish: 'Dahibara Aloodam',
    association: "Cuttack's signature street food",
    story: 'Soft baras soaked in tempered curd, crowned with spicy aloo dum, ghuguni and crunchy sev. A breakfast and evening ritual that Cuttack carries with pride.',
    image: { src: WM('b/bd', 'Dahibara_Aludam.jpg', 960), alt: 'Dahibara topped with aloo dum, onion and sev', credit: 'Saileshpat', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Dahibara_Aludam.jpg' },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/gi-tag-eludes-nayagarh-chhenapoda', 'https://www.incredibleindia.gov.in/en/odisha/cuttack/savour-the-flavours-of-authentic-odia-cuisine-in-cuttack']
  },
  mayurbhanj: {
    dish: 'Mudhi Mansa',
    association: 'Iconic in Baripada, Mayurbhanj',
    story: 'Crisp Baripada puffed rice under a fiery mutton curry, finished with onion, green chilli and coriander. A dish the people of Mayurbhanj speak of like family.',
    image: { src: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Mudhi_Mansha_-2.jpg', alt: 'Puffed rice with mutton curry in a steel plate', credit: 'Radhadwibedi', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Mudhi_Mansha_-2.jpg' },
    availableAtRestaurant: null,
    sources: ['https://odishabytes.com/mudhi-mansa-iconic-identity-of-odishas-mayurbhanj', 'https://www.incredibleindia.gov.in/en/odisha/puri/15-famous-dishes-of-odisha-to-try-while-visiting-puri']
  },
  nayagarh: {
    dish: 'Chhena Poda',
    association: 'Born in Daspalla, Nayagarh district',
    story: 'Fresh chhena, sugar and cardamom, baked slowly until the outside caramelises and the inside stays soft. Odisha’s own baked cheese dessert, first made in the 1940s.',
    image: { src: WM('f/fe', 'ChennaPoda.jpg', 960), alt: 'Squares of caramelised chhena poda on a plate', credit: 'Subhransuphotography', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:ChennaPoda.jpg' },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/odisha-observes-chhena-poda-dibasa-know-this-iconic-sweets-history/', 'https://odishatv.in/news/odisha/odisha-celebrates-chhenapoda-dibasa-know-origin-and-significance-260059']
  },
  sambalpur: {
    dish: 'Sarsatia',
    association: 'A rare Sambalpur speciality',
    story: 'Fine, crisp strands of rice flour and ganjer tree resin, fried into a delicate sweet. So particular to Sambalpur that the district is seeking a GI tag for it.',
    image: null, // no openly licensed photo found yet
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/sambalpurs-legacy-shop-wants-gi-tag-for-sarsatia/', 'https://odishabytes.com/sambalpurs-sarsatia-edges-closer-to-gi-tag-as-admin-kicks-off-process/']
  },
  puri: {
    dish: 'Khaja',
    association: 'Closely tied to the Jagannath Temple, Puri',
    story: 'Flaky, layered and lightly sweet. Khaja is part of the temple’s dry offering, and the lanes leading to Srimandir are lined with shops making it fresh.',
    image: { src: WM('8/86', 'Khaja_Sweet_from_Puri%2C_Odisha.jpg', 960), alt: 'Stacks of khaja at a sweet shop in Puri', credit: 'Jit.roy.chowdhury', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Khaja_Sweet_from_Puri,_Odisha.jpg' },
    availableAtRestaurant: null,
    sources: ['https://odishatv.in/news/odisha/puri-s-famous-khaja-faces-quality-challenges-amid-gi-tag-efforts-251202']
  }
};

export const MAP_DATA_URL = 'assets/odisha-districts.json';
export const MAP_CREDIT = 'District boundaries: geoBoundaries (LGD / Pathways Data, 2021), ODbL 1.0';
