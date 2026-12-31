/* ==========================================================================
   FoodCatalog — the one list of Swaadbhar dishes, taken from the kitchen's
   printed menus (names only: the website never shows prices).
   Every food experience on the site reads from this file. A dish appears once;
   to show it somewhere else, add a meal time or tag, never a copy.

   Row format inside each section:  'Name | diet | search words | short line'
     diet: v = veg, e = egg, n = non-veg
   Sections say which meal times (tabs) they belong to.
   ========================================================================== */

/* Marketplace aisles (the category buttons). Each aisle gathers one or more menu
   sections; `tag` gathers dishes by tag instead. `photo` is the round picture,
   `icon` stands in until there is one. */
const D = name => `assets/dishes/${name}.jpg`;
export const AISLES = [
  { id: 'odia', label: 'Odia Specials', line: 'The flavours we grew up with.', tag: 'odia', photo: D('dahibara') },
  { id: 'breakfast', label: 'Breakfast', line: 'Odia mornings and everyday favourites.', sections: ['breakfast'], icon: '🫓' },
  { id: 'biryani', label: 'Biryani', line: 'Fragrant biryanis, made to satisfy.', sections: ['biryani'], photo: D('biryani-kadhai') },
  { id: 'chicken', label: 'Chicken', line: 'Rich, flavourful curries.', sections: ['chicken'], photo: D('chicken-curry') },
  { id: 'mutton-fish', label: 'Mutton & Fish', line: 'Slow-cooked mutton, and fish the way home makes it.', sections: ['mutton', 'fish'], photo: D('fish-fry') },
  { id: 'paneer', label: 'Paneer', line: 'Soft paneer, rich gravies.', sections: ['paneer'], photo: D('paneer-capsicum') },
  { id: 'veg', label: 'Veg Curries', line: 'Everyday veg, aloo and mushroom.', sections: ['veg', 'aloo', 'mushroom'], photo: D('aloo-dry') },
  { id: 'rice-dal', label: 'Rice & Dal', line: 'The bowls that complete the meal.', sections: ['dal', 'rice'], photo: D('dalma') },
  { id: 'chinese', label: 'Fried Rice & Noodles', line: 'Wok-tossed and slurp-worthy.', sections: ['friedrice', 'noodles'], photo: D('noodles') },
  { id: 'starters', label: 'Starters', line: 'Manchurian, chilli and chicken starters.', sections: ['chilli', 'starters'], photo: D('manchurian') },
  { id: 'snacks', label: 'Rolls & Snacks', line: 'Perfect for evening cravings.', sections: ['rolls', 'snacks'], icon: '🌯' },
  { id: 'sweets', label: 'Sweets', line: 'Because there is always room for sweet.', sections: ['sweets'], photo: D('rasogola') },
  { id: 'sides', label: 'Salads & Papad', line: 'Small essentials for every meal.', sections: ['sides'], photo: D('onion-salad') }
];
// older links (/eat/?meal=evening etc.) still land somewhere sensible
export const AISLE_ALIASES = { evening: 'snacks', fastfood: 'chinese', desserts: 'sweets' };

/* Dish photos, cut from Swaadbhar's own banners and party pictures, or Unsplash (Unsplash
   License, no credit needed). A dish without an honest match shows an illustrated plate.
   Add a line here for every new photo: 'dish-id': 'assets/dishes/file.jpg' */
const UNS = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=520&h=390&q=72`;
export const PHOTOS = {
  'dahibara-aloodam': D('dahibara'),
  'chicken-dum-biryani': D('biryani-kadhai'), 'chicken-fry-piece-biryani': D('biryani-leg'), 'chicken-65-biryani': D('biryani-handi'),
  'veg-pulao': D('veg-pulao'), 'chicken-pulao': D('biryani-copper'), 'plain-rice': D('plain-rice'), 'jeera-rice': D('jeera-rice'), 'curd-rice': D('curd-rice'),
  'dalma': D('dalma'), 'dal-fry': D('dal-bowl'), 'veg-tadka': D('dal-tadka'),
  'aloo-kasa': D('aloo-dry'), 'aloo-matar': D('aloo-matar'),
  'paneer-do-pyaza': D('paneer-capsicum'), 'butter-paneer': D('butter-paneer'), 'palak-paneer': D('palak-paneer'), 'paneer-khurchan': D('paneer-tomato'),
  'chicken-curry': D('chicken-curry'), 'chicken-kasa': D('chicken-kasa'), 'bhuna-chicken': D('chicken-masala'),
  'handi-chicken': D('chicken-copper'), 'chicken-hyderabadi': D('chicken-brass'), 'guntur-chicken': D('chicken-gravy'),
  'fish-besara': D('fish-mustard'), 'fish-oil-fry': D('fish-fry'), 'fish-tawa-fry': D('fish-tawa'),
  'plain-papad': D('papad'), 'green-salad': D('salad'), 'achari-onion-salad': D('onion-salad'), 'dahi-salad': D('raita'),
  'veg-fried-rice': D('veg-fried-rice'), 'veg-hakka-noodles': D('noodles'), 'chicken-chowmein': UNS('1772729219168-af0f0e57bb9c'),
  'veg-manchurian': D('manchurian'), 'chilli-chicken': D('chilli-chicken'), 'chicken-manchurian': D('chilli-chicken-dry'),
  'chicken-pakoda': UNS('1765360024331-25b63e85272e'),
  'rasogola': D('rasogola'), 'chhena-poda': D('chhena-poda')
};

/* The dishes shown on the home page, ready to add. Any dish ids from the menu. */
export const HOME_PICKS = ['chicken-dum-biryani', 'dahibara-aloodam', 'chicken-kasa', 'fish-besara', 'dalma',
  'paneer-do-pyaza', 'veg-hakka-noodles', 'chilli-chicken', 'rasogola', 'chhena-poda'];

export const DIETS = {
  veg: { label: 'Veg' },
  egg: { label: 'Egg' },
  nonveg: { label: 'Non-veg' }
};

const LD = ['lunch', 'dinner'];
const FF = ['fastfood'];

export const SECTIONS = [
  { id: 'breakfast', title: 'Morning favourites', line: 'Odia mornings and everyday favourites.', icon: '🌅', tint: 'sun', meals: ['breakfast'], items: [
    'Dahibara Aloodam | v | dahi bara, dahibara, aloo dum, aludam | Lentil bara soaked in spiced curd, with potato aloodam.',
    'Upma Ghuguni | v | upma, ghugni | Semolina upma with ghuguni, a spiced dried-pea curry.',
    'Chicken Chakuli | n | chakuli, chakuli pitha | Thin rice-and-lentil chakuli pitha with chicken curry.',
    'Chole Bhature | v | chole, chhole, bhatura, chana | Spiced chickpea curry with fried bhature.',
    'Puri | v | poori | Puffed, deep-fried wheat bread.',
    'Bara | v | vada, bada | Crisp fried lentil bara, the Odia vada.'
  ] },
  { id: 'biryani', title: 'Biryani Specials', line: 'Fragrant biryanis, made to satisfy.', icon: '🍛', tint: 'saffron', meals: ['meals'], items: [
    'Veg Biryani | v | biriyani', 'Paneer Biryani | v | biriyani', 'Mushroom Biryani | v | biriyani', 'Egg Biryani | e | anda biriyani',
    'Chicken Dum Biryani | n | biriyani', 'Chicken Fry Piece Biryani | n | biriyani', 'Chicken 65 Biryani | n | biriyani',
    'Mutton Biryani | n | biriyani goat', 'Prawn Biryani | n | biriyani prawns shrimp jhinga', 'Fish Biryani | n | biriyani'
  ] },
  { id: 'rice', title: 'Rice Favourites', line: 'Pulao, plain rice and comfort rice bowls.', icon: '🍚', tint: 'cream', meals: ['meals'], items: [
    'Veg Pulao | v | pulav', 'Egg Pulao | e | pulav', 'Chicken Pulao | n | pulav',
    'Plain Rice | v | steamed rice bhata', 'Jeera Rice | v | cumin rice',
    'Lemon Rice | v | nimbu', 'Curd Rice | v | dahi rice'
  ] },
  { id: 'dal', title: 'Dal Corner', line: 'The everyday bowl that completes the meal.', icon: '🥣', tint: 'sun', meals: ['meals'], items: [
    'Dal Fry | v | daal dali', 'Dalma | v | dalma dal | Dal cooked with vegetables, the Odia way.', 'Veg Tadka | v | tadka dal', 'Yellow Moong Dal | v | moong daal'
  ] },
  { id: 'veg', title: 'Veg Curry', line: 'Comforting veg favourites for everyday cravings.', icon: '🥦', tint: 'leaf', meals: ['meals'], items: [
    'Veg Fry | v | sabji bhaja', 'Veg Chips | v | aloo chips', 'Veg Ghanta | v | ghanta tarkari | Mixed vegetables cooked together, Odia style.',
    'Mix Veg | v | mixed vegetable', 'Besan Curry | v | besara | Vegetables in a gram-flour gravy.', 'Kudi Curry | v | kundru tindora',
    'Soya Chunk Curry | v | soyabean soya', 'Matar Ghuguni | v | ghugni matar | Spiced dried-pea curry.', 'Choley (Chana Masala) | v | chole chana chhole', 'Gobi Aloo | v | aloo gobi cauliflower'
  ] },
  { id: 'aloo', title: 'Aloo Specials', line: 'Because potatoes make everything better.', icon: '🥔', tint: 'sun', meals: ['meals'], items: [
    'Aloo Kasa | v | alu kasha', 'Methi Aloo | v | alu methi', 'Dahi Aloo | v | alu dahi', 'Aloo Matar | v | alu mutter', 'Aloo Bhujia | v | alu bhujia', 'French Fries | v | fries chips'
  ] },
  { id: 'paneer', title: 'Paneer Delights', line: 'Soft paneer, rich gravies.', icon: '🧀', tint: 'cream', meals: ['meals'], items: [
    'Matar Paneer | v | mutter paneer', 'Paneer Do Pyaza | v | dopyaza', 'Palak Paneer | v | spinach', 'Paneer Methi Malai | v | methi',
    'Paneer Bhurji | v | bhurji', 'Butter Paneer | v | paneer butter masala', 'Paneer Pepper Fry | v | pepper', 'Paneer Khurchan | v | khurchan'
  ] },
  { id: 'mushroom', title: 'Mushroom Specials', line: 'For the mushroom lovers.', icon: '🍄', tint: 'earth', meals: ['meals'], items: [
    'Mushroom Masala | v | mashroom', 'Mushroom Do Pyaza | v | mashroom dopyaza', 'Mushroom Chilly | v | mashroom chilli'
  ] },
  { id: 'chicken', title: 'Chicken Specials', line: 'Rich and flavourful chicken for every appetite.', icon: '🍗', tint: 'chilli', meals: ['meals'], items: [
    'Chicken Curry | n | kukuda', 'Chicken Kasa | n | kasha', 'Bhuna Chicken | n | bhuna', 'Chicken Butter Masala | n | butter chicken',
    'Chicken Methi Malai | n | methi', 'Guntur Chicken | n | andhra', 'Palak Chicken | n | spinach', 'Chicken Afgani | n | afghani',
    'Dahi Chicken | n | curd chicken', 'Chicken Hyderabadi | n | hydrabadi', 'Chicken Patta Poda | n | patra poda | Chicken cooked wrapped in leaves, Odia style.', 'Handi Chicken | n | handi'
  ] },
  { id: 'mutton', title: 'Mutton Specials', line: 'Hearty mutton, slow-cooked.', icon: '🍖', tint: 'chilli', meals: ['meals'], items: [
    'Mutton Curry | n | goat mansa', 'Mutton Kasa | n | kasha mansa', 'Mutton Kala Bhuna | n | kala bhuna', 'Handi Mutton | n | handi'
  ] },
  { id: 'fish', title: 'Fish Specials', line: 'Fresh fish, the way home makes it.', icon: '🐟', tint: 'sea', meals: ['meals'], items: [
    'Fish Curry | n | machha macha', 'Fish Ghanta | n | machha ghanta', 'Fish Besara | n | besara mustard | Fish in a mustard gravy, Odia style.',
    'Fish Teljhal | n | tel jhal | Fish in a fiery oil-and-chilli gravy.', 'Bhala Fish Sorse | n | sorse mustard bhala', 'Fish Oil Fry | n | machha bhaja fry', 'Fish Tawa Fry | n | tawa fry'
  ] },
  { id: 'sides', title: 'Salads & Papad', line: 'Small essentials that complete every meal.', icon: '🥗', tint: 'leaf', meals: ['meals'], items: [
    'Plain Papad | v | papadum', 'Masala Papad | v | papadum', 'Achari Onion Salad | v | onion pickle', 'Green Salad | v | salad', 'Dahi Salad | v | raita curd'
  ] },
  { id: 'snacks', title: 'Evening snacks', line: 'Perfect for evening cravings.', icon: '☕', tint: 'sun', meals: ['snacks'], items: [
    'Aloo Chop | v | alu chop', 'Mirchi Bajji | v | mirchi bhajji bajji chilli', 'Bread Pakoda | v | bread pakora', 'Onion Pakoda | v | pyaz pakora bhajia', 'Egg Chop | e | anda chop'
  ] },
  { id: 'friedrice', title: 'Fried Rice', line: 'Ask for veg, egg, double egg, paneer and chicken options.', icon: '🥡', tint: 'saffron', meals: ['snacks'], items: [
    'Veg Fried Rice | v | chinese', 'Single Egg Fried Rice | e | chinese', 'Double Egg Fried Rice | e | chinese', 'Paneer Fried Rice | v | chinese',
    'Chicken Fried Rice | n | chinese', 'Single Egg Chicken Fried Rice | n | chinese', 'Double Egg Chicken Fried Rice | n | chinese'
  ] },
  { id: 'noodles', title: 'Noodles & Chowmein', line: 'Wok-tossed and slurp-worthy.', icon: '🍜', tint: 'saffron', meals: ['snacks'], items: [
    'Veg Hakka Noodles | v | chowmein chinese', 'Single Egg Chowmein | e | noodles chinese', 'Double Egg Chowmein | e | noodles chinese', 'Paneer Chowmein | v | noodles chinese',
    'Chicken Chowmein | n | noodles chinese', 'Single Egg Chicken Chowmein | n | noodles chinese', 'Double Egg Chicken Chowmein | n | noodles chinese'
  ] },
  { id: 'rolls', title: 'Rolls', line: 'Rolled, wrapped, ready to go.', icon: '🌯', tint: 'sun', meals: ['snacks'], items: [
    'Veg Roll | v | kathi wrap frankie', 'Egg Roll | e | kathi wrap anda', 'Double Egg Roll | e | kathi wrap', 'Paneer Roll | v | kathi wrap',
    'Chicken Roll | n | kathi wrap', 'Egg Chicken Roll | n | kathi wrap', 'Double Egg Chicken Roll | n | kathi wrap', 'Mix Roll | n | kathi wrap mixed'
  ] },
  { id: 'chilli', title: 'Manchurian & Chilli', line: 'Indo-Chinese, hot and saucy.', icon: '🌶️', tint: 'chilli', meals: ['snacks'], items: [
    'Veg Manchurian | v | gobi manchurian chinese', 'Egg Manchurian | e | chinese', 'Paneer Manchurian | v | chinese', 'Chicken Manchurian | n | chinese',
    'Chilli Paneer | v | paneer chilly chinese', 'Chilli Chicken | n | chilly chicken chinese'
  ] },
  { id: 'starters', title: 'Chicken Starters', line: 'Crispy, spicy, impossible to share.', icon: '🍗', tint: 'chilli', meals: ['snacks'], items: [
    'Chicken 65 | n | sixty five starter', 'Chicken Lollipop | n | lolipop starter', 'Chicken Pakoda | n | pakora starter | Full or half plate.',
    'Chicken Pepper Fry | n | papper fry starter', 'Chicken Leg Ghee Roast | n | ghee roast leg'
  ] },
  { id: 'sweets', title: 'Odia sweets', line: 'Because there is always room for sweet.', icon: '🍮', tint: 'cream', meals: ['sweets'], items: [
    'Rasogola | v | rasagola rasgulla rosogolla rasgola | Soft chhena balls in light sugar syrup.',
    'Chhena Poda | v | chenna poda chena | Baked chhena dessert from Odisha.'
  ] }
];

/* dish icons: the first matching rule wins, then the section's icon */
const ICON_RULES = [
  [/roll/i, '🌯'], [/biryani/i, '🍛'], [/fried rice/i, '🥡'], [/noodle|chowmein/i, '🍜'], [/pulao/i, '🍚'],
  [/prawn/i, '🦐'], [/fish/i, '🐟'], [/mutton/i, '🍖'], [/lollipop|65|pakoda.*chicken|chicken pakoda|leg|pepper fry/i, '🍗'],
  [/manchurian/i, '🥟'], [/chilli|chilly|mirchi/i, '🌶️'], [/chicken|chakuli/i, '🍗'],
  [/egg chop|egg/i, '🥚'], [/mushroom/i, '🍄'], [/palak/i, '🥬'], [/paneer/i, '🧀'],
  [/french fries/i, '🍟'], [/onion/i, '🧅'], [/bread/i, '🍞'], [/aloo|chop/i, '🥔'], [/gobi|mix veg/i, '🥦'],
  [/lemon/i, '🍋'], [/curd|dahi salad/i, '🥛'], [/rice/i, '🍚'], [/salad/i, '🥗'], [/papad|puri|bhature/i, '🫓'],
  [/dahibara/i, '🥣'], [/bara/i, '🍩'], [/dal|dalma|tadka/i, '🥣'], [/ghuguni|choley|chana|soya/i, '🥘'],
  [/veg fry|veg chips|ghanta|kudi|besan/i, '🥕']
];
const ICON_FOR = { 'dahibara-aloodam': '🥣', 'upma-ghuguni': '🍲', 'chicken-chakuli': '🥞', 'paneer-pepper-fry': '🧀', 'gobi-aloo': '🥦', 'mushroom-chilly': '🍄' };
const ODIA = new Set(['dahibara-aloodam', 'upma-ghuguni', 'chicken-chakuli', 'bara', 'dalma', 'veg-ghanta', 'matar-ghuguni', 'besan-curry',
  'aloo-kasa', 'chicken-kasa', 'chicken-patta-poda', 'mutton-kasa', 'fish-ghanta', 'fish-besara', 'fish-teljhal', 'bhala-fish-sorse', 'rasogola', 'chhena-poda']);
// a few dishes also belong to another meal time (no duplicate records)
const EXTRA_MEALS = {};

const slug = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const DIET = { v: 'veg', e: 'egg', n: 'nonveg' };

export const CATALOG = SECTIONS.flatMap(sec => sec.items.map(row => {
  const [name, d, aka = '', desc = ''] = row.split('|').map(s => s.trim());
  const id = slug(name);
  const icon = ICON_FOR[id] || (ICON_RULES.find(([re]) => re.test(name)) || [, sec.icon])[1];
  return {
    id, name, desc, icon, section: sec.id, diet: DIET[d],
    aka: aka ? aka.split(/[\s,]+/) : [],
    meals: [...new Set([...sec.meals, ...(EXTRA_MEALS[id] || [])])],
    tags: ODIA.has(id) ? ['odia'] : []
  };
}));

/* --------------------------------------------------------------------------
   TODAY — verified availability. Leave `date` null until the kitchen confirms
   the day's food; the site then makes no availability claim and every
   enquiry asks the kitchen to confirm. When confirmed, set e.g.
     date: '2026-12-15', available: ['puri', 'bara'], notToday: ['fish-curry']
   Anything older than today is ignored automatically.
   -------------------------------------------------------------------------- */
export const TODAY = { date: null, available: [], notToday: [] };

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** 'available' | 'not-today' | 'unconfirmed' */
export function availability(id) {
  if (!TODAY.date || TODAY.date !== todayISO()) return 'unconfirmed';
  if (TODAY.notToday.includes(id)) return 'not-today';
  if (TODAY.available.includes(id)) return 'available';
  return 'unconfirmed';
}
/** Dishes of one aisle, the ones with a photo first. */
export function aisleDishes(id) {
  const a = AISLES.find(x => x.id === id);
  if (!a) return [];
  const list = a.tag ? CATALOG.filter(d => d.tags.includes(a.tag)) : a.sections.flatMap(s => CATALOG.filter(d => d.section === s));
  return [...list.filter(d => PHOTOS[d.id]), ...list.filter(d => !PHOTOS[d.id])];
}
export const byId = id => CATALOG.find(d => d.id === id);
export const sectionOf = id => SECTIONS.find(s => s.id === id);
