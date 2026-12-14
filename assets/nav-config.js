/* ==========================================================================
   NavigationConfig — every label, description, photo and destination in the
   header and mobile menu lives here. Edit this file to change the menus.

   Item destinations point at DESTINATIONS by key, so many menu items can share
   one destination. Destination kinds:
     section   scroll to a section of this page            { target: '#id' }
     district  open a district story on the Odisha map      { district: 'id' }
     whatsapp  start a WhatsApp chat with a ready message    { message }
     soon      a page that isn't built yet: shows a short,
               honest "coming soon" note with a WhatsApp ask { title, note, message }
   When a collection page goes live, change its destination to
     { kind: 'page', href: '/breakfast' } and nothing else needs to change.
   ========================================================================== */

const U = (id, w = 720) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const WM = (path, file, w = 960) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;

// Featured photographs (Commons ones are credited in the footer; Unsplash ones are representative)
export const NAV_PHOTOS = {
  breakfast: { src: U('1789990642036-e10c2df4fc81'), alt: 'An Indian breakfast spread' },
  meals:     { src: U('1788603092417-a01e665e0ab2'), alt: 'Rice, dal and curries for lunch' },
  curry:     { src: U('1772730064951-89b427965dbc'), alt: 'A bowl of fresh curry' },
  fastfood:  { src: U('1585032226651-759b368d7246'), alt: 'Fried rice and noodles' },
  family:    { src: U('1625398407796-82650a8c135f'), alt: 'A family meal on the table' },
  party:     { src: U('1728910156510-77488f19b152'), alt: 'A table laid with dishes for a gathering' },
  dahibara:  { src: WM('b/bd', 'Dahibara_Aludam.jpg'), alt: 'Dahibara with aloo dum and sev', credit: 'Saileshpat, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Dahibara_Aludam.jpg' },
  thali:     { src: WM('2/24', 'Odia_Vegetarian_Thali.jpg'), alt: 'An Odia vegetarian thali with rice, dal and curries', credit: 'Swetapadma07, CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Odia_Vegetarian_Thali.jpg' },
  odialunch: { src: WM('b/b6', 'Complete_traditional_Odia_vegetarian_lunch.jpg'), alt: 'A traditional Odia vegetarian lunch with dalma and saag', credit: 'foodLover-A, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Complete_traditional_Odia_vegetarian_lunch.jpg' },
  pakhala:   { src: WM('a/a4', 'Pakhala_01.jpg'), alt: 'A bowl of pakhala with green chilli', credit: 'Subhashish Panigrahi, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Pakhala_01.jpg' },
  mudhi:     { src: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Mudhi_Mansha_-2.jpg', alt: 'Mudhi mansa from Baripada', credit: 'Radhadwibedi, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Mudhi_Mansha_-2.jpg' },
  arisa:     { src: WM('6/67', 'Arisa_Pitha.jpg'), alt: 'A stack of arisa pitha', credit: 'Swetapadma07, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Arisa_Pitha.jpg' },
  rasagola:  { src: WM('8/87', 'Pahala_Rasagola.jpg'), alt: 'Pahala rasagolas in a steel bowl', credit: 'Subhashish Panigrahi, CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Pahala_Rasagola.jpg' },
  chhenapoda:{ src: WM('f/fe', 'ChennaPoda.jpg'), alt: 'Squares of chhena poda', credit: 'Subhransuphotography, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:ChennaPoda.jpg' },
  jhili:     { src: WM('2/25', 'Chhena_Jhili.JPG'), alt: 'Chhena jhili in reduced milk', credit: 'Jit.roy.chowdhury, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Chhena_Jhili.JPG' },
  khaja:     { src: WM('8/86', 'Khaja_Sweet_from_Puri%2C_Odisha.jpg'), alt: 'Stacks of khaja in Puri', credit: 'Jit.roy.chowdhury, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Khaja_Sweet_from_Puri,_Odisha.jpg' }
};

const ASK = "Our menu changes with the day, so the quickest way to know what's cooking is to ask us on WhatsApp.";
const soon = (title, message) => ({ kind: 'soon', title, note: `Our ${title.toLowerCase()} page is being prepared. ${ASK}`, message });

export const DESTINATIONS = {
  // food collections (pages not built yet)
  // Eat Now: one food-discovery page, opened with a meal-time filter
  breakfast:   { kind: 'page', href: '/eat/?meal=breakfast' },
  lunch:       { kind: 'page', href: '/eat/?meal=lunch' },
  dinner:      { kind: 'page', href: '/eat/?meal=dinner' },
  snacks:      { kind: 'page', href: '/eat/?meal=evening' },
  quickBites:  { kind: 'page', href: '/eat/?meal=fastfood' },
  odiaBreakfast: soon('Odia breakfast', "Hi Swaadbhar Kitchen, which Odia breakfast items are available today?"),
  homestyle:   soon('Homestyle food', "Hi Swaadbhar Kitchen, what homestyle Odia food is cooking today?"),
  pakhala:     soon('Pakhala', 'Hi Swaadbhar Kitchen, are you serving pakhala today?'),
  festivals:   soon('Festival specials', 'Hi Swaadbhar Kitchen, are you making any festival specials?'),
  desserts:    soon('Dessert collection', 'Hi Swaadbhar Kitchen, which sweets are available today?'),
  weekend:     soon('Weekend specials', "Hi Swaadbhar Kitchen, what's special this weekend?"),
  chefs:       soon("Chef's favourites", "Hi Swaadbhar Kitchen, what would the chef recommend today?"),

  // things that work today
  todayMenu:   { kind: 'whatsapp', message: "Hi Swaadbhar Kitchen, what's cooking today?" },
  familyMeal:  { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to enquire about a family meal.' },
  birthday:    { kind: 'page', href: '/celebrate/?occasion=birthday' },
  anniversary: { kind: 'page', href: '/celebrate/?occasion=anniversary' },
  houseParty:  { kind: 'page', href: '/celebrate/?occasion=house' },
  office:      { kind: 'page', href: '/celebrate/?occasion=office' },
  gathering:   { kind: 'page', href: '/celebrate/?occasion=family' },
  bigEvent:    { kind: 'page', href: '/celebrate/?occasion=big&guests=150' },
  sweetOrder:  { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to enquire about sweets for a celebration.' },
  odishaMap:   { kind: 'section', target: '#taste-odisha' },
  chhenaPoda:  { kind: 'district', district: 'nayagarh' },
  visit:       { kind: 'section', target: '#visit' },

  // Meal Plans: no plans page yet, so each one starts a WhatsApp enquiry
  planLunch:   { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to know about a daily lunch box plan.' },
  planOffice:  { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to set up a regular meal plan for our office.' },
  planWeekly:  { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to know about a weekly meal plan.' },
  planMonthly: { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I would like to know about a monthly meal plan.' },
  planHome:    { kind: 'whatsapp', message: 'Hi Swaadbhar Kitchen, I am looking for regular homestyle meals. What plans do you have?' },
  home:        { kind: 'section', target: '#home' }
};

export const NAVIGATION = [
  { id: 'home', label: 'Home', dest: 'home', section: 'home' },
  {
    id: 'eat', label: 'Eat Now', section: 'ourFood',
    intro: 'Everyday food, made fresh.',
    items: [
      { title: 'Breakfast on the Table', desc: 'Puri, bara, upma and Odia morning favourites.', dest: 'breakfast', photo: 'breakfast' },
      { title: 'Lunch Sorted', desc: 'Biryani, rice, dal and fresh curries for the middle of the day.', dest: 'lunch', photo: 'meals' },
      { title: 'No Swiggy Tonight?', desc: 'Comforting dinners, closer to home cooking.', dest: 'dinner', photo: 'curry' },
      { title: 'Evening Cravings', desc: 'Aloo chop, mirchi bajji, pakoda and rolls.', dest: 'snacks', photo: 'fastfood' },
      { title: 'Just One More Bite', desc: 'Fried rice, chowmein, rolls and chilli starters.', dest: 'quickBites', photo: 'dahibara' }
    ]
  },
  {
    id: 'celebrate', label: 'Celebrate', section: 'celebrate',
    intro: 'Food for the days you remember.',
    items: [
      { title: 'Birthday Tomorrow?', desc: 'Tell us the headcount; we will help plan the food.', dest: 'birthday', photo: 'party' },
      { title: 'An Anniversary to Remember', desc: 'A meal for two or for the whole family.', dest: 'anniversary', photo: 'family' },
      { title: 'Weekend House Party?', desc: 'Starters, mains and something sweet, sorted.', dest: 'houseParty', photo: 'fastfood' },
      { title: 'The Office Lunch Plan', desc: 'Team lunches and regular office meals.', dest: 'office', photo: 'meals' },
      { title: 'Family Get-Together', desc: 'Generous food for a full table.', dest: 'gathering', photo: 'family' },
      { title: 'Hosting Something Bigger?', desc: 'Functions, events and bulk orders.', dest: 'bigEvent', photo: 'party' }
    ]
  },
  {
    id: 'plans', label: 'Meal Plans', section: null,
    intro: 'Good food every day, without the planning.',
    items: [
      { title: 'The Daily Lunch Box', desc: 'A fresh, homestyle lunch every working day.', dest: 'planLunch', photo: 'meals' },
      { title: 'Office Meal Plan', desc: 'Regular lunches for your team, set up once.', dest: 'planOffice', photo: 'odialunch' },
      { title: 'Your Week, Sorted', desc: 'Breakfast, lunch or dinner, planned for the week.', dest: 'planWeekly', photo: 'breakfast' },
      { title: 'Monthly Meal Plan', desc: 'Everyday meals for the month, closer to home cooking.', dest: 'planMonthly', photo: 'thali' },
      { title: 'Away From Home?', desc: 'Simple homestyle meals for students and working professionals.', dest: 'planHome', photo: 'curry' }
    ]
  },
  {
    id: 'sweet', label: 'Sweet Cravings', section: null,
    intro: 'Because there is always room for sweet.',
    items: [
      { title: "Let's Have a Rasogola", desc: 'Soft, syrupy and very Odia.', dest: 'desserts', photo: 'rasagola' },
      { title: 'Chhena Poda Love', desc: 'The story of the baked chhena dessert from Nayagarh.', dest: 'chhenaPoda', photo: 'chhenapoda' },
      { title: 'Something Sweet After Lunch?', desc: 'A small sweet to finish the meal.', dest: 'desserts', photo: 'jhili' },
      { title: 'Sweeten the Celebration', desc: 'Sweets for functions and festive orders.', dest: 'sweetOrder', photo: 'khaja' }
    ]
  },
  {
    id: 'special', label: 'Something Special', section: null,
    intro: 'What is new at Swaadbhar.',
    items: [
      { title: "What's Cooking Today?", desc: "Ask us for today's menu on WhatsApp.", dest: 'todayMenu', photo: 'curry' },
      { title: '30 Districts, Countless Flavours', desc: "Explore Odisha's food, district by district.", dest: 'odishaMap', photo: 'mudhi' },
      { title: 'Pakhala & Nostalgia', desc: 'Cool fermented rice with all the sides.', dest: 'pakhala', photo: 'pakhala' },
      { title: 'Festival on Your Plate', desc: 'Festival food through the year.', dest: 'festivals', photo: 'arisa' },
      { title: "Chef's Favourites", desc: 'The dishes our kitchen is proudest of.', dest: 'chefs', photo: 'odialunch' },
      { title: 'A Meal for Everyone', desc: 'Family meals with something for every plate.', dest: 'familyMeal', photo: 'family' }
    ]
  },
  { id: 'visit', label: 'Visit Us', dest: 'visit', section: 'visit' }
];
