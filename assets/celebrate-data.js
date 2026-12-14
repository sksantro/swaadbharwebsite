/* Celebrate — occasions, menu categories and curated templates.
   Every dish comes from the shared catalog (assets/catalog.js). No prices. */

const UNS = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&h=1300&q=74`;

// Photos: Unsplash (Unsplash License, no credit required). Replace with Swaadbhar's own when available.
export const OCCASIONS = [
  { id: 'birthday', label: 'Birthday', icon: 'cake', photo: 'assets/cel-birthday.jpg', alt: 'A birthday table with chicken biryani, starters and a cake', line: 'Good food. Better memories.', tpl: 'biryani' },
  { id: 'anniversary', label: 'Anniversary', icon: 'heart', photo: 'assets/cel-anniversary.jpg', alt: 'A candlelit anniversary dinner for two with roses', line: 'Here’s to many more years together.', tpl: 'odia' },
  { id: 'house', label: 'House Party', icon: 'home', photo: 'assets/cel-house.jpg', alt: 'A house party spread of biryani, noodles, fried rice and starters', line: 'Your home. Our kitchen.', tpl: 'biryani' },
  { id: 'office', label: 'Office Event', icon: 'briefcase', photo: 'assets/cel-office.jpg', alt: 'Office lunch in kraft meal boxes on a conference table', line: 'Team lunches, done right.', tpl: 'biryani' },
  { id: 'family', label: 'Family Get-together', icon: 'users', photo: 'assets/cel-family.jpg', alt: 'An Odia family meal served in brass dishes', line: 'Everyone at one table.', tpl: 'odia', more: true },
  { id: 'festival', label: 'Festival or Puja', icon: 'lamp', photo: UNS('1729603370274-1dc63049e616'), alt: 'Sweets and flowers laid out for a festival', line: 'Festive food, made at home.', tpl: 'veg', more: true },
  { id: 'big', label: 'Something Bigger', icon: 'sparkle', photo: 'assets/cel-big.jpg', alt: 'Buffet trays and meal boxes laid out for a large group', line: 'Hosting a crowd? We’ve got you.', tpl: 'odia', more: true }
];

export const GUEST_STOPS = [10, 20, 30, 40, 50];
export const CURATED_MAX = 100;   // above this, the custom builder takes over

// Menu categories, mapped to catalog sections
export const CATEGORIES = [
  { id: 'starters', label: 'Starters', sections: ['starters', 'chilli', 'snacks'] },
  { id: 'rice', label: 'Biryani & rice', sections: ['biryani', 'rice', 'friedrice', 'noodles'] },
  { id: 'veg', label: 'Veg mains', sections: ['veg', 'paneer', 'mushroom', 'aloo'] },
  { id: 'nonveg', label: 'Non-veg mains', sections: ['chicken', 'mutton', 'fish'] },
  { id: 'dal', label: 'Dal', sections: ['dal'] },
  { id: 'breads', label: 'Breads & breakfast', sections: ['breakfast'] },
  { id: 'sides', label: 'Salads & papad', sections: ['sides'] },
  { id: 'sweets', label: 'Desserts', sections: ['sweets'] }
];
export const categoryOf = section => (CATEGORIES.find(c => c.sections.includes(section)) || CATEGORIES[0]).id;

/* Curated templates. [dish id, from guests]: the dish is included from that guest count up,
   so a 10-guest menu is compact and a 50-guest menu has more variety. */
export const TEMPLATES = [
  { id: 'biryani', name: 'Biryani Party', line: 'Biryani at the centre, crispy starters and a sweet finish.',
    dishes: {
      starters: [['chicken-65', 10], ['chilli-paneer', 20], ['chicken-lollipop', 40]],
      rice: [['chicken-dum-biryani', 10], ['veg-biryani', 20], ['mutton-biryani', 50]],
      veg: [['butter-paneer', 30]],
      nonveg: [['chicken-butter-masala', 40]],
      sides: [['dahi-salad', 10], ['green-salad', 30]],
      sweets: [['rasogola', 10], ['chhena-poda', 40]]
    } },
  { id: 'odia', name: 'Odia Ghar Feast', line: 'Homestyle Odia food, the way family celebrations taste.',
    dishes: {
      rice: [['plain-rice', 10], ['jeera-rice', 40]],
      dal: [['dalma', 10]],
      breads: [['puri', 20]],
      veg: [['veg-ghanta', 10], ['aloo-kasa', 20], ['matar-ghuguni', 40]],
      nonveg: [['chicken-kasa', 10], ['fish-besara', 20], ['mutton-kasa', 30], ['fish-teljhal', 50]],
      sides: [['plain-papad', 10], ['achari-onion-salad', 30]],
      sweets: [['rasogola', 10], ['chhena-poda', 20]]
    } },
  { id: 'veg', name: 'Pure Veg Celebration', line: 'A generous vegetarian spread with paneer, biryani and sweets.',
    dishes: {
      starters: [['veg-manchurian', 10], ['chilli-paneer', 30], ['paneer-manchurian', 50]],
      rice: [['veg-biryani', 10], ['jeera-rice', 20], ['veg-pulao', 40]],
      veg: [['butter-paneer', 10], ['mix-veg', 10], ['matar-paneer', 30], ['mushroom-masala', 40]],
      dal: [['dal-fry', 10]],
      breads: [['puri', 20]],
      sides: [['green-salad', 10], ['masala-papad', 30]],
      sweets: [['rasogola', 10], ['chhena-poda', 30]]
    } }
];

export const tierFor = guests => GUEST_STOPS.reduce((t, s) => (guests >= s ? s : t), GUEST_STOPS[0]);
export function templateMenu(tpl, guests) {
  const tier = tierFor(guests), menu = {};
  for (const [cat, list] of Object.entries(tpl.dishes)) {
    const ids = list.filter(([, from]) => from <= tier).map(([id]) => ({ id }));
    if (ids.length) menu[cat] = ids;
  }
  return menu;
}
