/* Celebrate — occasions, menu courses and the occasion menu templates.
   Templates follow "Celebrate: Occasion Menu Templates" (7 occasions × 6 menus). No prices.
   Dishes come from the shared catalog (assets/catalog.js); a few event-only dishes the
   kitchen offers for parties (rotis, kheer, drinks…) are listed in EVENT_DISHES below. */
import { CATALOG, byId as catalogById } from './catalog.js';

const UNS = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&h=1300&q=74`;
const slug = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Photos: Swaadbhar's own, or Unsplash (Unsplash License, no credit required).
export const OCCASIONS = [
  { id: 'birthday', label: 'Birthday', icon: 'cake', photo: 'assets/cel-birthday.jpg', alt: 'A birthday table with chicken biryani, starters and a cake', line: 'Good food. Better memories.' },
  { id: 'anniversary', label: 'Anniversary', icon: 'heart', photo: 'assets/cel-anniversary.jpg', alt: 'A candlelit anniversary dinner for two with roses', line: 'Here’s to many more years together.' },
  { id: 'house', label: 'House Party', icon: 'home', photo: 'assets/cel-house.jpg', alt: 'A house party spread of biryani, noodles, fried rice and starters', line: 'Your home. Our kitchen.' },
  { id: 'office', label: 'Office Event', icon: 'briefcase', photo: 'assets/cel-office.jpg', alt: 'Office lunch in kraft meal boxes on a conference table', line: 'Team lunches, done right.' },
  { id: 'family', label: 'Family Get-together', icon: 'users', photo: 'assets/cel-family.jpg', alt: 'An Odia family meal served in brass dishes', line: 'Everyone at one table.', more: true },
  { id: 'festival', label: 'Festival or Puja', icon: 'lamp', photo: UNS('1729603370274-1dc63049e616'), alt: 'Sweets and flowers laid out for a festival', line: 'Festive food, made at home.', more: true },
  { id: 'big', label: 'Something Bigger', icon: 'sparkle', photo: 'assets/cel-big.jpg', alt: 'Buffet trays and meal boxes laid out for a large group', line: 'Hosting a crowd? We’ve got you.', more: true }
];

export const GUEST_STOPS = [10, 20, 30, 40, 50];
export const MIN_GUESTS = 2;      // an anniversary dinner for two is a real order
export const CURATED_MAX = 100;   // above this, the custom builder takes over

export const PREFS = [
  { id: 'mixed', label: 'Mixed' },
  { id: 'veg', label: 'Veg' },
  { id: 'nonveg', label: 'Non-veg' }
];

/* Event-only dishes: offered for parties, not on the everyday Eat Now menu.
   'Name | diet | section | search words'   diet: v veg, e egg, n non-veg, - none (drinks) */
const EV = [
  'Plain Roti | v | breads | chapati phulka', 'Butter Roti | v | breads | chapati',
  'Puri Aloo | v | breakfast | poori aloo', 'Egg Omelette | e | breakfast | omlet anda',
  'Khichudi | v | rice | khichdi khichuri bhoga',
  'Seasonal Veg | v | veg | sabji vegetable', 'Saaga | v | veg | saag sag greens', 'Besara-style Vegetables | v | veg | besara mustard',
  'Kadai Paneer | v | paneer | karahi kadhai',
  'Egg Curry | e | egg | anda',
  'Mini Veg Rolls | v | rolls | kids', 'Mini Chicken Rolls | n | rolls | kids',
  'Cucumber Salad | v | sides | kheera', 'Onion Salad | v | sides | pyaz', 'Roasted Papad | v | sides | papadum', 'Raita | v | sides | dahi curd',
  'Kheer | v | sweets | payesa payas khiri', 'Chhena Khiri | v | sweets | chenna kheer',
  'Chakuli Pitha | v | pitha | chakuli', 'Poda Pitha | v | pitha | podo',
  'Campa | - | drinks | cola soft drink cold drink', 'Water Bottle | - | drinks | mineral water'
];
const DIET = { v: 'veg', e: 'egg', n: 'nonveg', '-': null };
export const EVENT_DISHES = EV.map(row => {
  const [name, d, section, aka = ''] = row.split('|').map(s => s.trim());
  return { id: slug(name), name, desc: '', section, diet: DIET[d], aka: aka.split(/\s+/), meals: [], tags: ['event'] };
});
export const DISHES = [...CATALOG, ...EVENT_DISHES];
export const dishById = id => catalogById(id) || EVENT_DISHES.find(d => d.id === id);

/* Dishes and preparations the kitchen confirms in advance (marked * on the menus). */
export const ADVANCE = new Set(['raita', 'kheer', 'chhena-khiri', 'rasogola', 'chhena-poda', 'seasonal-veg', 'saaga', 'kadai-paneer',
  'mini-veg-rolls', 'mini-chicken-rolls', 'upma-ghuguni', 'puri-aloo', 'bara', 'khichudi', 'besara-style-vegetables',
  'chakuli-pitha', 'poda-pitha', 'matar-ghuguni']);

/* Course groups for the custom builder and "add another course", mapped to dish sections */
export const CATEGORIES = [
  { id: 'starters', label: 'Starters & snacks', sections: ['starters', 'chilli', 'snacks', 'rolls'] },
  { id: 'rice', label: 'Biryani & rice', sections: ['biryani', 'rice', 'friedrice', 'noodles'] },
  { id: 'breads', label: 'Breads & breakfast', sections: ['breads', 'breakfast'] },
  { id: 'veg', label: 'Veg mains', sections: ['veg', 'paneer', 'mushroom', 'aloo'] },
  { id: 'nonveg', label: 'Non-veg mains', sections: ['chicken', 'mutton', 'fish', 'egg'] },
  { id: 'dal', label: 'Dal', sections: ['dal'] },
  { id: 'sides', label: 'Salads, raita & papad', sections: ['sides'] },
  { id: 'sweets', label: 'Desserts & pitha', sections: ['sweets', 'pitha'] },
  { id: 'drinks', label: 'Drinks', sections: ['drinks'] }
];
export const categoryOf = section => (CATEGORIES.find(c => c.sections.includes(section)) || CATEGORIES[0]).id;

/* Names on the template sheets that are a catalog dish under another name,
   or a catalog dish in a special preparation (kept as written, linked to the catalog id). */
const SAME_AS = {
  'Paneer Butter Masala': 'butter-paneer', 'Butter Chicken': 'chicken-butter-masala', 'Papad': 'plain-papad',
  'Chicken Noodles': 'chicken-chowmein', 'Egg Chowmein': 'single-egg-chowmein', 'Ghuguni': 'matar-ghuguni',
  'Satvik Dalma': 'dalma', 'Dalma prepared to agreed restrictions': 'dalma',
  'Aloo Kasa without onion/garlic': 'aloo-kasa', 'Seasonal Veg without onion/garlic': 'seasonal-veg',
  'Jeera Rice prepared as requested': 'jeera-rice', 'Moong Dal without onion/garlic': 'yellow-moong-dal',
  'Matar Paneer without onion/garlic': 'matar-paneer', 'Mixed Veg without onion/garlic': 'mix-veg',
  'Besara-style vegetables': 'besara-style-vegetables'
};
const DIET_TAG = { 'Mixed': 'mixed', 'Veg': 'veg', 'Veg default': 'veg', 'Non-veg default': 'nonveg', 'Non-veg / fish': 'nonveg',
  'Mixed versions': 'mixed', 'Veg, advance request': 'veg', 'Mixed, not for ritual use': 'mixed', 'Mixed starting point': 'mixed' };

export const unresolved = [];   // names that did not match a dish (checked in development)
function item(raw) {
  const confirm = raw.endsWith('*'), name = raw.replace(/\*$/, '').trim();
  const id = SAME_AS[name] || slug(name), d = dishById(id);
  if (!d) unresolved.push(name);
  const it = { id };
  if (d && d.name !== name) it.as = name;
  if (confirm) it.confirm = true;
  return it;
}
const course = ([label, dishes, note]) => ({ key: slug(label), label, note, items: dishes.split(/,\s*/).map(item) });
const T = (occasion, name, tag, courses, extra = {}) => ({
  id: `${occasion}-${slug(name)}`, occasion, name: name.replace(/\*$/, ''), advance: name.endsWith('*'),
  tag, pref: DIET_TAG[tag] || 'mixed', courses: courses.map(course), ...extra
});
const VERSIONS = 'Comes in veg and non-veg versions. Tell us how many of each in your notes at the last step.';

export const TEMPLATES = [
  // Birthday
  T('birthday', 'Biryani Party', 'Mixed', [['Starters', 'Chicken 65, Veg Manchurian'], ['Biryani', 'Chicken Dum Biryani, Veg Biryani'], ['Sides', 'Cucumber Salad, Raita*'], ['Sweet', 'Kheer*']]),
  T('birthday', 'Chinese Feast', 'Mixed', [['Starters', 'Chilli Chicken, Chilli Paneer'], ['Rice & noodles', 'Veg Fried Rice, Chicken Noodles'], ['Gravy', 'Veg Manchurian'], ['Drink', 'Campa']]),
  T('birthday', 'Kids’ Party Bites', 'Veg default', [['Snacks', 'Mini Veg Rolls*, Aloo Chop'], ['Main', 'Veg Hakka Noodles, Veg Fried Rice'], ['Optional non-veg', 'Mini Chicken Rolls*'], ['Sweet', 'Rasogola*']]),
  T('birthday', 'Pure Veg Celebration', 'Veg', [['Starters', 'Paneer Manchurian, Onion Pakoda'], ['Rice & breads', 'Veg Pulao, Plain Roti'], ['Main course', 'Dal Fry, Matar Paneer, Aloo Kasa'], ['Sides & sweet', 'Green Salad, Roasted Papad, Kheer*']]),
  T('birthday', 'Odia Birthday Feast', 'Mixed', [['Starters', 'Fish Tawa Fry, Aloo Chop'], ['Rice', 'Plain Rice'], ['Main course', 'Dalma, Chicken Kasa, Fish Besara, Seasonal Veg*'], ['Sides & sweet', 'Papad, Cucumber Salad, Chhena Khiri*']]),
  T('birthday', 'Grand Birthday Buffet', 'Mixed', [['Starters', 'Chicken Lollipop, Chilli Paneer'], ['Rice & breads', 'Jeera Rice, Plain Roti'], ['Main course', 'Paneer Butter Masala, Handi Chicken, Dal Fry, Mushroom Masala'], ['Sides & sweet', 'Green Salad, Masala Papad, Kheer*, Rasogola*']]),
  // Anniversary
  T('anniversary', 'Dinner for Two', 'Non-veg default', [['Starter', 'Chicken Pepper Fry'], ['Rice & breads', 'Jeera Rice, Butter Roti'], ['Main course', 'Chicken Kasa, Dal Fry'], ['Sweet', 'Chhena Khiri*']]),
  T('anniversary', 'Traditional Odia Feast', 'Mixed', [['Starter', 'Fish Oil Fry'], ['Rice', 'Plain Rice'], ['Main course', 'Dalma, Fish Besara, Aloo Kasa, Seasonal Veg*'], ['Sides & sweet', 'Roasted Papad, Chhena Khiri*']]),
  T('anniversary', 'Royal Vegetarian Dinner', 'Veg', [['Starter', 'Paneer Pepper Fry'], ['Rice & breads', 'Veg Pulao, Butter Roti'], ['Main course', 'Paneer Methi Malai, Mushroom Do Pyaza, Dal Fry'], ['Sweet', 'Kheer*']]),
  T('anniversary', 'Seafood Special', 'Non-veg / fish', [['Starter', 'Fish Tawa Fry'], ['Rice', 'Fish Biryani, Plain Rice'], ['Main course', 'Fish Besara, Dalma'], ['Sides & sweet', 'Cucumber Salad, Rasogola*']]),
  T('anniversary', 'Intimate Family Dinner', 'Mixed', [['Starter', 'Chicken Pakoda'], ['Rice & breads', 'Jeera Rice, Plain Roti'], ['Main course', 'Chicken Curry, Paneer Do Pyaza, Dal Fry, Methi Aloo'], ['Sides & sweet', 'Green Salad, Kheer*']]),
  T('anniversary', 'Grand Anniversary Celebration', 'Mixed', [['Starters', 'Chicken Leg Ghee Roast, Paneer Pepper Fry'], ['Rice & breads', 'Veg Pulao, Butter Roti'], ['Main course', 'Handi Mutton, Butter Chicken, Palak Paneer, Dal Fry'], ['Sides & sweet', 'Masala Papad, Green Salad, Chhena Khiri*, Rasogola*']]),
  // House Party
  T('house', 'Biryani Bash', 'Non-veg default', [['Starters', 'Chicken Pakoda, Chicken 65'], ['Biryani', 'Chicken Fry Piece Biryani, Egg Biryani'], ['Sides', 'Onion Salad, Raita*'], ['Drink', 'Campa']]),
  T('house', 'Rolls & Bites', 'Mixed', [['Rolls', 'Veg Roll, Egg Roll, Chicken Roll'], ['Bites', 'Aloo Chop, Mirchi Bajji, Chicken Lollipop'], ['Drink', 'Campa']]),
  T('house', 'Indo-Chinese Night', 'Mixed', [['Starters', 'Chilli Chicken, Paneer Manchurian'], ['Rice & noodles', 'Chicken Fried Rice, Veg Hakka Noodles'], ['Gravy', 'Chicken Manchurian, Veg Manchurian'], ['Drink', 'Campa']]),
  T('house', 'Chicken Feast', 'Non-veg default', [['Starters', 'Chicken Pepper Fry, Chicken Lollipop'], ['Rice & breads', 'Chicken Pulao, Plain Roti'], ['Main course', 'Bhuna Chicken, Chicken Kasa'], ['Side', 'Onion Salad']]),
  T('house', 'Veg Party Snacks', 'Veg', [['Starters', 'Chilli Paneer, Veg Manchurian, Onion Pakoda'], ['Main', 'Veg Fried Rice, Paneer Roll'], ['Drink', 'Campa']]),
  T('house', 'Weekend Mutton Feast', 'Non-veg default', [['Starter', 'Fish Tawa Fry'], ['Rice & breads', 'Mutton Biryani, Plain Roti'], ['Main course', 'Mutton Kala Bhuna, Dal Fry'], ['Sides & sweet', 'Cucumber Salad, Kheer*']]),
  // Office Event
  T('office', 'Office Breakfast', 'Veg default', [['Breakfast', 'Upma Ghuguni*, Puri Aloo*, Bara*'], ['Optional non-veg', 'Egg Omelette'], ['Drink', 'Water Bottle']]),
  T('office', 'Executive Lunch Box', 'Mixed versions', [['Rice & breads', 'Jeera Rice, Plain Roti'], ['Main course', 'Dal Fry, Aloo Kasa'], ['Veg box', 'Matar Paneer'], ['Non-veg box', 'Chicken Curry'], ['Side', 'Cucumber Salad'], ['Drink', 'Water Bottle']], { note: VERSIONS }),
  T('office', 'Team Biryani Lunch', 'Mixed versions', [['Starter', 'Veg Manchurian, Chicken 65', 'Veg Manchurian or Chicken 65'], ['Biryani', 'Veg Biryani, Chicken Dum Biryani', 'Veg Biryani or Chicken Dum Biryani'], ['Sides', 'Raita*, Onion Salad'], ['Drink', 'Campa']], { note: VERSIONS }),
  T('office', 'Corporate Thali', 'Mixed versions', [['Rice & breads', 'Plain Rice, Plain Roti'], ['Main course', 'Dalma, Seasonal Veg*'], ['Veg thali', 'Paneer Do Pyaza'], ['Non-veg thali', 'Egg Curry, Fish Curry', 'Egg Curry or Fish Curry'], ['Sides', 'Papad, Cucumber Salad']], { note: VERSIONS }),
  T('office', 'Meeting & Evening Snacks', 'Mixed versions', [['Veg snacks', 'Bread Pakoda, Aloo Chop, Veg Roll'], ['Non-veg snacks', 'Egg Chop, Chicken Roll'], ['Drink', 'Campa, Water Bottle']], { note: VERSIONS }),
  T('office', 'Corporate Buffet', 'Mixed', [['Starters', 'Paneer Pepper Fry, Chicken Pepper Fry'], ['Rice & breads', 'Veg Pulao, Plain Roti'], ['Main course', 'Dal Fry, Paneer Khurchan, Chicken Hyderabadi, Aloo Kasa'], ['Sides & sweet', 'Green Salad, Roasted Papad, Kheer*']]),
  // Family Get-together
  T('family', 'Odia Ghar Feast', 'Mixed', [['Rice', 'Plain Rice'], ['Main course', 'Dalma, Aloo Kasa, Chicken Kasa, Fish Besara, Saaga*'], ['Sides', 'Roasted Papad, Cucumber Salad'], ['Sweet', 'Chhena Khiri*']]),
  T('family', 'Sunday Mutton Lunch', 'Non-veg default', [['Starter', 'Fish Oil Fry'], ['Rice & breads', 'Plain Rice, Plain Roti'], ['Main course', 'Mutton Curry, Mutton Kala Bhuna, Dal Fry'], ['Sides & sweet', 'Onion Salad, Kheer*']]),
  T('family', 'Fish Lovers’ Meal', 'Non-veg / fish', [['Starter', 'Fish Tawa Fry'], ['Rice', 'Plain Rice, Lemon Rice'], ['Main course', 'Fish Curry, Fish Besara, Dalma, Aloo Kasa'], ['Sides & sweet', 'Green Salad, Chhena Khiri*']]),
  T('family', 'Homestyle Veg Feast', 'Veg', [['Rice & breads', 'Plain Rice, Plain Roti'], ['Main course', 'Dalma, Matar Paneer, Methi Aloo, Mushroom Masala'], ['Sides & sweet', 'Papad, Cucumber Salad, Kheer*']]),
  T('family', 'Chicken Family Feast', 'Non-veg default', [['Starter', 'Chicken Pakoda'], ['Rice & breads', 'Chicken Pulao, Plain Roti'], ['Main course', 'Chicken Curry, Handi Chicken, Dal Fry'], ['Sides & sweet', 'Onion Salad, Rasogola*']]),
  T('family', 'Grand Family Spread', 'Mixed', [['Starters', 'Chilli Paneer, Fish Tawa Fry'], ['Rice & breads', 'Veg Pulao, Plain Roti'], ['Main course', 'Paneer Butter Masala, Mutton Curry, Chicken Kasa, Dalma, Aloo Kasa'], ['Sides & sweet', 'Green Salad, Papad, Kheer*, Chhena Poda*']]),
  // Festival or Puja
  T('festival', 'Satvik Bhoj*', 'Veg, advance request', [['Rice', 'Plain Rice'], ['Main course', 'Satvik Dalma*, Aloo Kasa without onion/garlic*, Seasonal Veg without onion/garlic*'], ['Sweet', 'Kheer*']]),
  T('festival', 'No Onion No Garlic Feast*', 'Veg, advance request', [['Rice & breads', 'Jeera Rice prepared as requested*, Plain Roti'], ['Main course', 'Moong Dal without onion/garlic*, Matar Paneer without onion/garlic*, Mixed Veg without onion/garlic*'], ['Side & sweet', 'Cucumber Salad, Rasogola*']]),
  T('festival', 'Traditional Odia Bhoga-inspired Menu*', 'Veg, advance request', [['Rice', 'Khichudi*'], ['Main course', 'Dalma prepared to agreed restrictions*, Besara-style vegetables*'], ['Sides & sweet', 'Saaga*, Kheer*']]),
  T('festival', 'Pitha & Sweets', 'Veg, advance request', [['Pitha', 'Chakuli Pitha*, Poda Pitha*'], ['Sweets', 'Chhena Poda*, Rasogola*, Chhena Khiri*'], ['Optional accompaniment', 'Ghuguni*']]),
  T('festival', 'Festival Veg Thali', 'Veg', [['Rice & breads', 'Veg Pulao, Plain Roti'], ['Main course', 'Dalma, Matar Paneer, Aloo Kasa, Seasonal Veg*'], ['Sides & sweet', 'Papad, Cucumber Salad, Kheer*']]),
  T('festival', 'Festive Family Feast', 'Mixed, not for ritual use', [['Starters', 'Fish Tawa Fry, Paneer Pepper Fry'], ['Rice & breads', 'Jeera Rice, Plain Roti'], ['Main course', 'Dal Fry, Chicken Kasa, Fish Besara, Mushroom Do Pyaza'], ['Sides & sweet', 'Green Salad, Chhena Poda*']]),
  // Something Bigger
  T('big', 'Traditional Odia Buffet', 'Mixed', [['Starters', 'Fish Tawa Fry, Chicken Pakoda'], ['Rice & breads', 'Plain Rice, Plain Roti'], ['Main course', 'Dalma, Aloo Kasa, Fish Besara, Chicken Kasa, Seasonal Veg*'], ['Sides & sweets', 'Papad, Green Salad, Chhena Khiri*, Chhena Poda*']]),
  T('big', 'Grand Mixed Buffet', 'Mixed', [['Starters', 'Chicken 65, Chilli Paneer, Veg Manchurian'], ['Rice & breads', 'Veg Pulao, Jeera Rice, Plain Roti'], ['Main course', 'Dal Fry, Paneer Butter Masala, Handi Chicken, Mutton Curry, Mushroom Masala'], ['Sides & sweets', 'Roasted Papad, Cucumber Salad, Kheer*, Rasogola*']]),
  T('big', 'Premium Veg Buffet', 'Veg', [['Starters', 'Paneer Pepper Fry, Veg Manchurian'], ['Rice & breads', 'Paneer Biryani, Jeera Rice, Butter Roti'], ['Main course', 'Paneer Methi Malai, Mushroom Do Pyaza, Dal Fry, Methi Aloo'], ['Sides & sweets', 'Masala Papad, Green Salad, Kheer*, Chhena Poda*']]),
  T('big', 'Biryani Buffet', 'Mixed', [['Starters', 'Chicken Lollipop, Chilli Paneer'], ['Biryani', 'Chicken Dum Biryani, Mutton Biryani, Veg Biryani'], ['Accompaniments', 'Onion Salad, Raita*'], ['Sweets & drink', 'Kheer*, Campa']]),
  T('big', 'Indo-Chinese Buffet', 'Mixed', [['Starters', 'Chicken 65, Paneer Manchurian'], ['Rice & noodles', 'Veg Fried Rice, Chicken Fried Rice, Veg Hakka Noodles, Egg Chowmein'], ['Gravy', 'Chicken Manchurian, Chilli Paneer'], ['Sides & drink', 'Cucumber Salad, Campa']]),
  T('big', 'Custom Grand Feast', 'Mixed starting point', [['Starters', 'Chicken Pepper Fry, Paneer Pepper Fry'], ['Rice & breads', 'Veg Pulao, Plain Roti'], ['Main course', 'Dalma, Kadai Paneer*, Handi Chicken, Fish Besara'], ['Sides & sweet', 'Green Salad, Kheer*']],
    { note: 'Add, remove or replace any item. Dishes that aren’t on our menu need the kitchen’s confirmation.' })
];
export const templatesFor = occasion => TEMPLATES.filter(t => t.occasion === occasion);

/* Course names: the template sheets' own course names, plus the builder's groups */
export const COURSE_LABELS = Object.fromEntries([
  ...CATEGORIES.map(c => [c.id, c.label]),
  ...TEMPLATES.flatMap(t => t.courses.map(c => [c.key, c.label])),
  ['special', 'Special requests']
]);

/* Recommended starting option for each occasion, from the event details.
   ctx: { guests, time ('HH:MM'), pref ('mixed' | 'veg' | 'nonveg') } */
const byName = (occasion, name) => templatesFor(occasion).find(t => t.name === name);
export function recommended(occasion, { guests = 0, time = '', pref = 'mixed' } = {}) {
  const veg = pref === 'veg', h = time ? +time.slice(0, 2) : 12;
  const pick = {
    birthday: veg ? 'Pure Veg Celebration' : 'Biryani Party',
    anniversary: veg ? 'Royal Vegetarian Dinner' : guests <= 2 ? 'Dinner for Two' : guests <= 20 ? 'Intimate Family Dinner' : 'Grand Anniversary Celebration',
    house: veg ? 'Veg Party Snacks' : 'Biryani Bash',
    office: h < 11 ? 'Office Breakfast' : h >= 15 && h < 19 ? 'Meeting & Evening Snacks' : 'Executive Lunch Box',
    family: veg ? 'Homestyle Veg Feast' : 'Odia Ghar Feast',
    festival: 'Festival Veg Thali',
    big: veg ? 'Premium Veg Buffet' : 'Grand Mixed Buffet'
  }[occasion];
  return byName(occasion, pick) || templatesFor(occasion)[0];
}

/* Customer-facing tips under the menus. {Name} becomes a button that picks that menu. */
export const TIPS = {
  birthday: 'Planning a children’s snack party? Try {Kids’ Party Bites}.',
  anniversary: 'We suggest {Dinner for Two} for two, {Intimate Family Dinner} for a small group and {Grand Anniversary Celebration} for a bigger gathering.',
  house: 'Just snacks? Try {Rolls & Bites} or {Veg Party Snacks}.',
  office: 'For a morning event, try {Office Breakfast}. For a short meeting, try {Meeting & Evening Snacks}.',
  family: 'All-vegetarian guests? Try {Homestyle Veg Feast}. Craving mutton? Try {Sunday Mutton Lunch}.',
  festival: 'For a puja, tell us about no onion, no garlic or any other restriction in your notes. Satvik and no onion-garlic food is prepared only after the kitchen confirms it.',
  big: 'These buffets suit up to 100 guests. For more than 100, we’ll build the menu with you, starting from any of these.'
};

/* A template as an editable menu: { courseKey: [{ id, as?, confirm? }] } in the template's order */
export function templateMenu(tpl) {
  const menu = {};
  for (const c of tpl.courses) menu[c.key] = c.items.map(it => ({ ...it }));
  return menu;
}
