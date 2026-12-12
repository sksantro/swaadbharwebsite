/* ==========================================================================
   Odisha culinary atlas — one record per district (all 30).
   Keys match the district ids in assets/odisha-districts.json.

   status
     'verified'  a published source ties this food to this district
     'regional'  a documented tradition of the wider region the district belongs to,
                 described as such (no claim that it began here)
     'review'    no reliable district-specific source found yet; the map still responds,
                 but no story is published until one is confirmed

   availableAtRestaurant
     true  = confirmed on Swaadbhar's menu   -> "Ask About This Dish"
     false = not served                      -> story label only
     null  = not confirmed yet               -> "Ask Swaadbhar" (an enquiry, no promise)

   kind: 'dish' | 'sweet' | 'produce' (GI produce such as rice, turmeric, jaggery)
   gi:   year the item received a Geographical Indication tag, if any
   ========================================================================== */

// Wikimedia Commons thumbnail (960px wide)
const WM = (path, file, w = 960) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;
const commons = file => `https://commons.wikimedia.org/wiki/File:${file}`;

// Names as used on the site (common English spellings; LGD names in brackets where they differ)
export const DISPLAY_NAMES = {
  bolangir: 'Balangir',
  sonepur: 'Subarnapur',
  keonjhar: 'Kendujhar',
  balasore: 'Balasore'
};
export const ALT_NAMES = { sonepur: 'Sonepur', keonjhar: 'Keonjhar', bolangir: 'Bolangir', balasore: 'Baleswar' };

export const DISTRICT_FOOD = {
  angul: {
    status: 'verified', kind: 'sweet',
    dish: 'Arisa Pitha',
    association: "Angul's arisa is the one people seek out",
    story: 'Rice flour cooked with jaggery, patted thin and fried until the edges crisp and the centre stays soft. Arisa is made across Odisha for Lakshmi Puja, but the arisa from Angul is especially sought after.',
    image: { src: WM('6/67', 'Arisa_Pitha.jpg'), alt: 'A stack of golden arisa pitha with sesame', credit: 'Swetapadma07', license: 'CC BY-SA 4.0', page: commons('Arisa_Pitha.jpg') },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/sweets-that-didnt-originate-in-odisha-but-are-now-local-favourites']
  },
  bolangir: {
    status: 'verified', kind: 'sweet',
    dish: 'Dantari Khaja',
    association: 'One of Odisha’s old sweets, from Balangir',
    story: 'Besan, arua rice and jaggery, turned into a crisp, rustic khaja. Counted among Odisha’s ancient sweets, it began in Balangir and now travels well beyond the state.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/10-must-try-sweets-from-odisha']
  },
  balasore: {
    status: 'verified', kind: 'sweet',
    dish: 'Khasta Gaja',
    association: "Balasore's famous flaky gaja",
    story: 'Layered, crisp gaja that shatters at the first bite. Balasore’s khasta gaja is in demand far beyond Odisha, and making it supports more than five hundred local families.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/exploring-odishas-rich-sweet-heritage-from-chhena-poda-to-poda-pitha']
  },
  bargarh: {
    status: 'regional', kind: 'dish',
    dish: 'Chaula Bara',
    association: 'A favourite snack of western Odisha',
    story: 'Rice batter fried into small, airy fritters, crisp outside and soft within. Chaula bara is loved right across western Odisha, and Bargarh is often named as its home.',
    image: { src: WM('5/57', 'Chaula_bara.jpg'), alt: 'Golden chaula bara fritters on a red plate with chutney', credit: 'Saileshpat', license: 'CC BY-SA 4.0', page: commons('Chaula_bara.jpg') },
    availableAtRestaurant: null,
    sources: ['https://kalingatv.com/features/exclusive-mouthwatering-cuisines-of-western-odisha/', commons('Chaula_bara.jpg')]
  },
  bhadrak: {
    status: 'verified', kind: 'sweet',
    dish: 'Palua Ladu',
    association: 'The sweet Bhadrak calls its own',
    story: 'A soft, delicate ladu made by a handful of Bhadrak sweet makers. The district is seeking a GI tag for it and now serves it at its official meetings.',
    image: { src: WM('2/22', 'Bhadrak_Paalua_Ladoo.JPG'), alt: 'Palua ladus from Bhadrak on a steel plate', credit: 'Banojmahala', license: 'CC BY-SA 3.0', page: commons('Bhadrak_Paalua_Ladoo.JPG') },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/bhadrak-eyes-gi-tag-for-famed-odisha-sweetmeat/', 'https://apps.odishatourism.gov.in/blog-detail/a-short-trip-to-a-sweets-wonderland-in-odisha']
  },
  boudh: { status: 'review' },
  cuttack: {
    status: 'verified', kind: 'dish',
    dish: 'Dahibara Aloodum',
    association: "Cuttack's signature street food",
    story: 'Soft baras soaked in tempered curd, crowned with spicy aloo dum, ghuguni and crunchy sev. A breakfast and evening ritual that Cuttack carries with pride.',
    image: { src: WM('b/bd', 'Dahibara_Aludam.jpg'), alt: 'Dahibara topped with aloo dum, onion and sev', credit: 'Saileshpat', license: 'CC BY-SA 4.0', page: commons('Dahibara_Aludam.jpg') },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/gi-tag-eludes-nayagarh-chhenapoda', 'https://www.incredibleindia.gov.in/en/odisha/cuttack/savour-the-flavours-of-authentic-odia-cuisine-in-cuttack']
  },
  deogarh: {
    status: 'verified', kind: 'sweet',
    dish: 'Muga Bara',
    association: 'Still a Deogarh favourite',
    story: 'Moong fritters, fried and then soaked in sugar syrup. Sales have faded in many places, but in Deogarh muga bara is still easy to find and much loved.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/10-must-try-sweets-from-odisha']
  },
  dhenkanal: {
    status: 'verified', kind: 'sweet', gi: 2024,
    dish: 'Magji Laddu',
    association: 'GI-tagged sweet of Dhenkanal',
    story: 'Chhena made from buffalo milk, cooked with sugar and cardamom and rolled into ladus. Dhenkanal Magji received its GI tag in 2024.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/7-state-products-get-gi-tag/', 'https://apeda.gov.in/Odisha']
  },
  gajapati: {
    status: 'verified', kind: 'produce', gi: 2024,
    dish: 'Khajuri Guda',
    association: 'Date palm jaggery with its roots in Gajapati',
    story: 'Jaggery made from the sweet sap of date palms. Odisha Khajuri Guda, which traces its origin to Gajapati district, received a GI tag in 2024.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://theprint.in/india/jaggery-painting-shawl-among-seven-odisha-products-to-get-gi-tag/1910391', 'https://apeda.gov.in/Odisha']
  },
  ganjam: {
    status: 'verified', kind: 'sweet',
    dish: 'Dhanu Muan',
    association: 'A Berhampur winter tradition',
    story: 'Puffed rice bound with caramelised jaggery into crunchy balls, offered to Berhampur’s goddesses on Dhanu Sankranti. Families here have made it for generations, and it fills Ganjam’s sweet shops every winter.',
    image: { src: WM('5/53', 'Muan_02.jpg'), alt: 'Two balls of muan made from puffed rice', credit: 'Prateek Pattanaik', license: 'CC BY-SA 4.0', page: commons('Muan_02.jpg') },
    availableAtRestaurant: null,
    sources: ['https://odishabytes.com/dhanu-muan-of-odishas-berhampur-continues-to-maintain-its-sweet-charm', 'https://odishatv.in/news/odisha/dhanu-sankranti-special-pahili-bhoga-ritual-at-srimandir-muan-bhoga-in-ganjam-222710']
  },
  jagatsinghpur: { status: 'review' },
  jajpur: { status: 'review' },
  jharsuguda: { status: 'review' },
  kalahandi: {
    status: 'regional', kind: 'dish',
    dish: 'Badi',
    association: 'Sun-dried lentil dumplings of western Odisha',
    story: 'Ground lentil paste dropped in small mounds and dried in the winter sun. Badi is a treasured preserved food in western Odisha, and homes in Bhawanipatna still make it by hand.',
    image: { src: WM('7/72', 'Making_of_Badi.jpg'), alt: 'Rows of badi drying in the sun', credit: 'Sangram Keshari Senapati', license: 'CC BY-SA 4.0', page: commons('Making_of_Badi.jpg') },
    availableAtRestaurant: null,
    sources: ['https://orissapost.com/?p=795328', 'https://www.orissapost.com/preparation-of-aakhu-badi-in-final-leg-ahead-of-rush']
  },
  kandhamal: {
    status: 'verified', kind: 'produce', gi: 2019,
    dish: 'Kandhamal Haladi',
    association: 'GI-tagged turmeric from Kandhamal',
    story: 'Golden turmeric grown by tribal farmers in the hills of Kandhamal. It became the first turmeric from Odisha to earn a GI tag, in 2019.',
    image: { src: WM('9/9b', 'Turmeric_Plantation.jpg'), alt: 'A backyard turmeric plantation at Daringibadi, Kandhamal', credit: 'Pranabandhu93', license: 'CC BY-SA 4.0', page: commons('Turmeric_Plantation.jpg') },
    availableAtRestaurant: null,
    sources: ['https://www.business-standard.com/article/pti-stories/kandhamal-haldi-gets-gi-tag-119040101132_1.html', 'https://en.wikipedia.org/wiki/Kandhamal_turmeric']
  },
  kendrapara: {
    status: 'verified', kind: 'sweet', gi: 2023,
    dish: 'Rasabali',
    association: 'Born at the Baladevjew temple, Kendrapara',
    story: 'Flattened discs of fried chhena soaked in thickened, cardamom-scented milk. Rasabali began as an offering at Kendrapara’s Baladevjew temple and received its GI tag in 2023.',
    image: { src: WM('4/44', 'Rasabali.JPG'), alt: 'Rasabali soaking in thickened milk', credit: 'Swetapadma07', license: 'CC BY-SA 4.0', page: commons('Rasabali.JPG') },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/exploring-odishas-rich-sweet-heritage-from-chhena-poda-to-poda-pitha', 'https://www.orissapost.com/7-state-products-get-gi-tag/']
  },
  keonjhar: {
    status: 'verified', kind: 'sweet',
    dish: 'Chhena Muduki',
    association: 'A Kendujhar speciality',
    story: 'Small morsels of chhena cooked in sugar until they dry into a sweet, crumbly crust. Kendujhar is one of the districts best known for it.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.outlookindia.com/traveller/ot-getaway-guides/odiya_cuisine/']
  },
  khordha: {
    status: 'verified', kind: 'sweet',
    dish: 'Pahala Rasagola',
    association: 'The rasagola village outside Bhubaneswar',
    story: 'Along the highway at Pahala, on the edge of Bhubaneswar, rows of sweet shops make rasagolas from fresh chhena every day. Many travellers stop here just for them.',
    image: { src: WM('8/87', 'Pahala_Rasagola.jpg'), alt: 'Two Pahala rasagolas in a steel bowl', credit: 'Subhashish Panigrahi', license: 'CC BY-SA 3.0', page: commons('Pahala_Rasagola.jpg') },
    availableAtRestaurant: null,
    sources: ['https://apps.odishatourism.gov.in/blog-detail/a-short-trip-to-a-sweets-wonderland-in-odisha', 'https://visit.bhubaneswar.me//odia-cuisine']
  },
  koraput: {
    status: 'verified', kind: 'produce', gi: 2024,
    dish: 'Kalajeera Rice',
    association: 'GI-tagged rice of the Koraput hills',
    story: 'A small-grained, fragrant rice grown in Koraput areas such as Tolla, Patraput and Pujariput. Koraput Kalajeera Rice received a GI tag in 2024.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/7-state-products-get-gi-tag/', 'https://odishabytes.com/7-more-products-unique-to-odisha-get-gi-tag-know-more-about-them/']
  },
  malkangiri: { status: 'review' },
  mayurbhanj: {
    status: 'verified', kind: 'dish',
    dish: 'Mudhi Mansa',
    association: 'Iconic in Baripada, Mayurbhanj',
    story: 'Crisp Baripada puffed rice under a fiery mutton curry, finished with onion, green chilli and coriander. A dish the people of Mayurbhanj speak of like family.',
    image: { src: 'https://upload.wikimedia.org/wikipedia/commons/7/79/Mudhi_Mansha_-2.jpg', alt: 'Puffed rice with mutton curry in a steel plate', credit: 'Radhadwibedi', license: 'CC BY-SA 4.0', page: commons('Mudhi_Mansha_-2.jpg') },
    availableAtRestaurant: null,
    sources: ['https://odishabytes.com/mudhi-mansa-iconic-identity-of-odishas-mayurbhanj', 'https://www.incredibleindia.gov.in/en/odisha/puri/15-famous-dishes-of-odisha-to-try-while-visiting-puri']
  },
  nabarangpur: {
    status: 'regional', kind: 'dish',
    dish: 'Mandia Peja',
    association: 'An everyday food of southern Odisha’s hills',
    story: 'A thin, nourishing soup of ragi and rice. It is a staple of Adivasi families across southern Odisha, Nabarangpur among them, and is said to keep the body cool through hard work in the sun.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://en.wikipedia.org/wiki/Mandia_peja', 'https://www.downtoearth.org.in/agriculture/how-odisha-is-revalorising-minor-millets-86581']
  },
  nayagarh: {
    status: 'verified', kind: 'sweet',
    dish: 'Chhena Poda',
    association: 'Born in Daspalla, Nayagarh district',
    story: 'Fresh chhena, sugar and cardamom, baked slowly until the outside caramelises and the inside stays soft. Odisha’s own baked cheese dessert, first made in the 1940s.',
    image: { src: WM('f/fe', 'ChennaPoda.jpg'), alt: 'Squares of caramelised chhena poda on a plate', credit: 'Subhransuphotography', license: 'CC BY-SA 4.0', page: commons('ChennaPoda.jpg') },
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/odisha-observes-chhena-poda-dibasa-know-this-iconic-sweets-history/', 'https://odishatv.in/news/odisha/odisha-celebrates-chhenapoda-dibasa-know-origin-and-significance-260059']
  },
  nuapada: { status: 'review' },
  puri: {
    status: 'verified', kind: 'sweet',
    dish: 'Khaja',
    association: 'Closely tied to the Jagannath Temple, Puri',
    story: 'Flaky, layered and lightly sweet. Khaja is part of the temple’s dry offering, and the lanes leading to Srimandir are lined with shops making it fresh.',
    image: { src: WM('8/86', 'Khaja_Sweet_from_Puri%2C_Odisha.jpg'), alt: 'Stacks of khaja at a sweet shop in Puri', credit: 'Jit.roy.chowdhury', license: 'CC BY-SA 4.0', page: commons('Khaja_Sweet_from_Puri,_Odisha.jpg') },
    availableAtRestaurant: null,
    sources: ['https://odishatv.in/news/odisha/puri-s-famous-khaja-faces-quality-challenges-amid-gi-tag-efforts-251202', 'https://www.orissapost.com/?p=570714']
  },
  rayagada: {
    status: 'regional', kind: 'dish',
    dish: 'Mandia Jau',
    association: 'Ragi gruel of the southern hills',
    story: 'Ragi cooked into a simple, filling gruel. At the indigenous food gatherings held in Muniguda, Rayagada, it is served by the glass alongside millet dishes and forest foods.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.outlooktraveller.com/experiences/heritage/odisha-hills-alive']
  },
  sambalpur: {
    status: 'verified', kind: 'sweet',
    dish: 'Sarsatia',
    association: 'A rare Sambalpur speciality',
    story: 'Fine, crisp strands of rice flour and ganjer tree resin, fried into a delicate sweet. So particular to Sambalpur that the district is seeking a GI tag for it.',
    image: null,
    availableAtRestaurant: null,
    sources: ['https://www.orissapost.com/sambalpurs-legacy-shop-wants-gi-tag-for-sarsatia/', 'https://odishabytes.com/sambalpurs-sarsatia-edges-closer-to-gi-tag-as-admin-kicks-off-process/']
  },
  sonepur: { status: 'review' },
  sundargarh: {
    status: 'regional', kind: 'dish',
    dish: 'Ambil',
    association: 'The tangy soup of western Odisha',
    story: 'A sour, soupy preparation of vegetables, best with plain rice. Known as kanji in coastal Odisha, it is called ambil across the western districts, Sundargarh among them.',
    image: { src: WM('1/13', 'Ambila_Balangir_Style.jpg'), alt: 'A bowl of western Odisha style ambil with vegetables and dried chilli', credit: 'PaletteOfZaaiqa', license: 'CC BY-SA 4.0', page: commons('Ambila_Balangir_Style.jpg') },
    availableAtRestaurant: null,
    sources: ['https://odishabytes.com/kanji-try-the-tantalising-soup-from-odisha/']
  }
};

// Intro composition for the default state (all verified photos used above)
export const INTRO_IMAGES = ['kendrapara', 'cuttack', 'nayagarh'];
