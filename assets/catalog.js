/* ==========================================================================
   FoodCatalog — the one list of Swaadbhar dishes. Every food experience on the
   site (Eat Now today; Celebrate, Odia Soul, Sweet Cravings and Something
   Special later) reads from this file. Never copy a dish into another file:
   add a tag or collection to it here instead.

   Only dishes Swaadbhar has named are listed. No prices, ever.

   Fields
     id        stable key, used in links and the enquiry basket
     name      as the customer reads it
     aka       other spellings people search for
     desc      one plain line: what the dish is (not a promise about today)
     diet      'veg' | 'egg' | 'nonveg' | 'both' (veg and non-veg versions)
     meals     meal times it belongs to: see MEALS
     tags      collections for later experiences (e.g. 'odia', 'curry-point')
   ========================================================================== */

export const MEALS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'evening', label: 'Evening Snacks' },
  { id: 'fastfood', label: 'Fast Food' }
];

export const DIETS = {
  veg: { label: 'Veg' },
  egg: { label: 'Egg' },
  nonveg: { label: 'Non-veg' },
  both: { label: 'Veg & non-veg' }
};

export const CATALOG = [
  // Swaadbhar special breakfast
  { id: 'dahibara-aloodam', name: 'Dahibara Aloodam', aka: ['dahi bara', 'dahibara', 'aloo dum', 'aludam', 'alu dum'], desc: 'Lentil bara soaked in spiced curd, with potato aloodam.', diet: 'veg', meals: ['breakfast', 'evening'], tags: ['odia', 'street'] },
  { id: 'upma-ghuguni', name: 'Upma Ghuguni', aka: ['upma', 'ghugni', 'ghuguni'], desc: 'Semolina upma with ghuguni, a spiced dried-pea curry.', diet: 'veg', meals: ['breakfast'], tags: ['odia'] },
  { id: 'chicken-chakuli', name: 'Chicken Chakuli', aka: ['chakuli', 'chakuli pitha', 'chicken'], desc: 'Thin rice-and-lentil chakuli pitha with chicken curry.', diet: 'nonveg', meals: ['breakfast'], tags: ['odia'] },
  { id: 'chole-bhature', name: 'Chole Bhature', aka: ['chole', 'chhole', 'bhatura', 'bhature', 'chana'], desc: 'Spiced chickpea curry with fried bhature.', diet: 'veg', meals: ['breakfast'], tags: [] },
  { id: 'puri', name: 'Puri', aka: ['poori', 'puri bhaji'], desc: 'Puffed, deep-fried wheat bread.', diet: 'veg', meals: ['breakfast'], tags: [] },
  { id: 'bara', name: 'Bara', aka: ['vada', 'bada', 'vadai'], desc: 'Crisp fried lentil bara, the Odia vada.', diet: 'veg', meals: ['breakfast', 'evening'], tags: ['odia', 'street'] },

  // Lunch & dinner: rice, breads and the Curry Point (curries change daily)
  { id: 'rice', name: 'Rice', aka: ['bhata', 'plain rice', 'steamed rice'], desc: 'Steamed rice.', diet: 'veg', meals: ['lunch', 'dinner'], tags: [] },
  { id: 'roti', name: 'Roti', aka: ['chapati', 'chapathi', 'phulka'], desc: 'Wheat flatbread.', diet: 'veg', meals: ['lunch', 'dinner'], tags: [] },
  { id: 'dal', name: 'Dal', aka: ['daal', 'dali', 'lentils'], desc: 'Everyday lentils.', diet: 'veg', meals: ['lunch', 'dinner'], tags: [] },
  { id: 'veg-curry', name: 'Vegetable Curry', aka: ['veg curry', 'sabzi', 'tarkari', 'vegetables'], desc: 'From the Curry Point; the vegetables change daily.', diet: 'veg', meals: ['lunch', 'dinner'], tags: ['curry-point'] },
  { id: 'paneer-curry', name: 'Paneer Curry', aka: ['paneer'], desc: 'From the Curry Point; ask which preparation is on today.', diet: 'veg', meals: ['lunch', 'dinner'], tags: ['curry-point'] },
  { id: 'chicken-curry', name: 'Chicken Curry', aka: ['chicken', 'kukuda'], desc: 'From the Curry Point; ask which preparation is on today.', diet: 'nonveg', meals: ['lunch', 'dinner'], tags: ['curry-point'] },
  { id: 'fish-curry', name: 'Fish Curry', aka: ['fish', 'machha', 'macha'], desc: 'From the Curry Point; ask which preparation is on today.', diet: 'nonveg', meals: ['lunch', 'dinner'], tags: ['curry-point'] },

  // Fast food
  { id: 'fried-rice', name: 'Fried Rice', aka: ['fried rice', 'chinese'], desc: 'Wok-tossed rice; ask which varieties are on today.', diet: 'both', meals: ['fastfood', 'dinner'], tags: [] },
  { id: 'noodles', name: 'Noodles', aka: ['chowmein', 'chow mein', 'hakka', 'chinese'], desc: 'Wok-tossed noodles; ask which varieties are on today.', diet: 'both', meals: ['fastfood', 'dinner'], tags: [] },
  { id: 'rolls', name: 'Rolls', aka: ['roll', 'kathi', 'wrap', 'frankie'], desc: 'Filled, rolled flatbread; ask which fillings are on today.', diet: 'both', meals: ['fastfood', 'evening'], tags: [] },
  { id: 'starters', name: 'Starters', aka: ['starter', 'snacks', 'manchurian', 'chilli'], desc: 'Fried and tossed starters; ask what is on today.', diet: 'both', meals: ['fastfood', 'evening'], tags: [] },
  { id: 'egg-dishes', name: 'Egg Dishes', aka: ['egg', 'anda', 'omelette', 'omelet', 'egg curry'], desc: 'Egg preparations; ask what is on today.', diet: 'egg', meals: ['fastfood', 'evening'], tags: [] }
];

/* --------------------------------------------------------------------------
   TODAY — verified availability. Leave `date` as null until the kitchen
   confirms the day's food; the site then makes no availability claim and
   every enquiry asks the kitchen to confirm.
   When confirmed, set e.g.
     date: '2026-12-15', available: ['puri', 'bara'], notToday: ['fish-curry']
   Anything older than today is ignored automatically.
   -------------------------------------------------------------------------- */
export const TODAY = { date: null, available: [], notToday: [] };

const todayISO = () => {
  const d = new Date(); // kitchen's local day
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** 'available' | 'not-today' | 'unconfirmed' */
export function availability(id) {
  if (!TODAY.date || TODAY.date !== todayISO()) return 'unconfirmed';
  if (TODAY.notToday.includes(id)) return 'not-today';
  if (TODAY.available.includes(id)) return 'available';
  return 'unconfirmed';
}
export const byId = id => CATALOG.find(d => d.id === id);
