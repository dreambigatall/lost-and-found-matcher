// Text normalization, synonym resolution, color clustering, and landmark extraction

export const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'beside', 'by', 'for', 'from',
  'has', 'he', 'in', 'is', 'it', 'its', 'my', 'near', 'of', 'on', 'or',
  'that', 'the', 'to', 'was', 'were', 'with', 'i', 'me', 'mine', 'lost',
  'found', 'around', 'about', 'some', 'someone', 'item', 'please', 'help',
  'inside', 'outside', 'very', 'just', 'there', 'here', 'this', 'had'
]);

export const COLOR_FAMILIES: Record<string, string> = {
  // Black / Dark
  'black': 'black',
  'pitch black': 'black',
  'matte black': 'black',
  'dark': 'black',
  'jet black': 'black',
  'midnight': 'black',

  // Blue / Navy
  'blue': 'blue',
  'navy': 'blue_dark',
  'navy blue': 'blue_dark',
  'dark blue': 'blue_dark',
  'deep blue': 'blue_dark',
  'midnight blue': 'blue_dark',
  'light blue': 'blue_light',
  'sky blue': 'blue_light',
  'cyan': 'blue_light',
  'teal': 'blue_green',
  'turquoise': 'blue_green',

  // Gray / Silver
  'grey': 'grey',
  'gray': 'grey',
  'silver': 'grey',
  'charcoal': 'grey_dark',
  'dark grey': 'grey_dark',
  'dark gray': 'grey_dark',
  'space grey': 'grey_dark',
  'space gray': 'grey_dark',
  'ash': 'grey',
  'metallic': 'grey',

  // Red / Burgundy
  'red': 'red',
  'dark red': 'red_dark',
  'burgundy': 'red_dark',
  'maroon': 'red_dark',
  'crimson': 'red',
  'scarlet': 'red',
  'wine': 'red_dark',

  // Green
  'green': 'green',
  'dark green': 'green_dark',
  'forest green': 'green_dark',
  'olive': 'green_dark',
  'lime': 'green_light',
  'emerald': 'green',

  // Yellow / Gold
  'yellow': 'yellow',
  'gold': 'yellow_gold',
  'golden': 'yellow_gold',
  'mustard': 'yellow',

  // Orange
  'orange': 'orange',
  'coral': 'orange',
  'peach': 'orange_light',

  // Purple / Violet
  'purple': 'purple',
  'violet': 'purple',
  'lavender': 'purple_light',
  'lilac': 'purple_light',

  // Pink
  'pink': 'pink',
  'rose': 'pink',
  'magenta': 'pink',
  'hot pink': 'pink',

  // Brown / Tan
  'brown': 'brown',
  'tan': 'brown_light',
  'beige': 'brown_light',
  'khaki': 'brown_light',
  'camel': 'brown_light',

  // White / Off-white
  'white': 'white',
  'off white': 'white',
  'off-white': 'white',
  'cream': 'white',
  'ivory': 'white'
};

export const ITEM_ALIASES: Record<string, { group: string; canonicalCategory: string }> = {
  // Earbuds / Audio
  'airpod': { group: 'earbuds', canonicalCategory: 'electronics' },
  'airpods': { group: 'earbuds', canonicalCategory: 'electronics' },
  'airpod pro': { group: 'earbuds', canonicalCategory: 'electronics' },
  'airpods pro': { group: 'earbuds', canonicalCategory: 'electronics' },
  'airpods case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'airpod case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'earbud': { group: 'earbuds', canonicalCategory: 'electronics' },
  'earbuds': { group: 'earbuds', canonicalCategory: 'electronics' },
  'earbud case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'earbuds case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'wireless earbud': { group: 'earbuds', canonicalCategory: 'electronics' },
  'wireless earbuds': { group: 'earbuds', canonicalCategory: 'electronics' },
  'wireless earbud case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'wireless earphone case': { group: 'earbuds_case', canonicalCategory: 'electronics' },
  'earphone': { group: 'earbuds', canonicalCategory: 'electronics' },
  'earphones': { group: 'earbuds', canonicalCategory: 'electronics' },
  'headphone': { group: 'headphones', canonicalCategory: 'electronics' },
  'headphones': { group: 'headphones', canonicalCategory: 'electronics' },

  // Phones
  'phone': { group: 'phone', canonicalCategory: 'electronics' },
  'smartphone': { group: 'phone', canonicalCategory: 'electronics' },
  'mobile phone': { group: 'phone', canonicalCategory: 'electronics' },
  'cell phone': { group: 'phone', canonicalCategory: 'electronics' },
  'cellphone': { group: 'phone', canonicalCategory: 'electronics' },
  'iphone': { group: 'phone', canonicalCategory: 'electronics' },
  'android': { group: 'phone', canonicalCategory: 'electronics' },
  'phone case': { group: 'phone_case', canonicalCategory: 'accessories' },
  'iphone case': { group: 'phone_case', canonicalCategory: 'accessories' },

  // Computers & Tablets
  'laptop': { group: 'laptop', canonicalCategory: 'electronics' },
  'macbook': { group: 'laptop', canonicalCategory: 'electronics' },
  'notebook': { group: 'laptop', canonicalCategory: 'electronics' },
  'computer': { group: 'laptop', canonicalCategory: 'electronics' },
  'chromebook': { group: 'laptop', canonicalCategory: 'electronics' },
  'ipad': { group: 'tablet', canonicalCategory: 'electronics' },
  'tablet': { group: 'tablet', canonicalCategory: 'electronics' },
  'charger': { group: 'charger', canonicalCategory: 'electronics' },
  'laptop charger': { group: 'charger', canonicalCategory: 'electronics' },
  'phone charger': { group: 'charger', canonicalCategory: 'electronics' },

  // Bags
  'backpack': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'backpacks': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'bookbag': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'rucksack': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'knapsack': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'school bag': { group: 'backpack', canonicalCategory: 'backpacks_bags' },
  'bag': { group: 'bag_generic', canonicalCategory: 'backpacks_bags' },
  'laptop bag': { group: 'laptop_bag', canonicalCategory: 'backpacks_bags' },
  'computer bag': { group: 'laptop_bag', canonicalCategory: 'backpacks_bags' },
  'tote bag': { group: 'tote_bag', canonicalCategory: 'backpacks_bags' },
  'tote': { group: 'tote_bag', canonicalCategory: 'backpacks_bags' },
  'handbag': { group: 'handbag', canonicalCategory: 'backpacks_bags' },
  'purse': { group: 'handbag', canonicalCategory: 'backpacks_bags' },
  'duffel': { group: 'duffel_bag', canonicalCategory: 'backpacks_bags' },
  'duffel bag': { group: 'duffel_bag', canonicalCategory: 'backpacks_bags' },
  'gym bag': { group: 'duffel_bag', canonicalCategory: 'backpacks_bags' },

  // Wallets & IDs
  'wallet': { group: 'wallet', canonicalCategory: 'wallets_cards' },
  'billfold': { group: 'wallet', canonicalCategory: 'wallets_cards' },
  'purse wallet': { group: 'wallet', canonicalCategory: 'wallets_cards' },
  'cardholder': { group: 'wallet', canonicalCategory: 'wallets_cards' },
  'card holder': { group: 'wallet', canonicalCategory: 'wallets_cards' },
  'id card': { group: 'id_card', canonicalCategory: 'wallets_cards' },
  'student card': { group: 'id_card', canonicalCategory: 'wallets_cards' },
  'student id': { group: 'id_card', canonicalCategory: 'wallets_cards' },
  'access card': { group: 'id_card', canonicalCategory: 'wallets_cards' },
  'badge': { group: 'id_card', canonicalCategory: 'wallets_cards' },

  // Keys
  'key': { group: 'keys', canonicalCategory: 'keys' },
  'keys': { group: 'keys', canonicalCategory: 'keys' },
  'keychain': { group: 'keys', canonicalCategory: 'keys' },
  'car key': { group: 'car_keys', canonicalCategory: 'keys' },
  'car keys': { group: 'car_keys', canonicalCategory: 'keys' },
  'fob': { group: 'keys', canonicalCategory: 'keys' },
  'key fob': { group: 'keys', canonicalCategory: 'keys' },
  'room key': { group: 'keys', canonicalCategory: 'keys' },

  // Drinkware
  'water bottle': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'bottle': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'hydro flask': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'hydroflask': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'thermos': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'tumbler': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'mug': { group: 'bottle', canonicalCategory: 'bottles_mugs' },
  'coffee mug': { group: 'bottle', canonicalCategory: 'bottles_mugs' },

  // Clothing & Wearables
  'jacket': { group: 'jacket', canonicalCategory: 'clothing_apparel' },
  'coat': { group: 'jacket', canonicalCategory: 'clothing_apparel' },
  'hoodie': { group: 'jacket', canonicalCategory: 'clothing_apparel' },
  'sweater': { group: 'jacket', canonicalCategory: 'clothing_apparel' },
  'sweatshirt': { group: 'jacket', canonicalCategory: 'clothing_apparel' },
  'glasses': { group: 'glasses', canonicalCategory: 'accessories' },
  'sunglasses': { group: 'glasses', canonicalCategory: 'accessories' },
  'watch': { group: 'watch', canonicalCategory: 'accessories' },
  'smartwatch': { group: 'watch', canonicalCategory: 'accessories' },
  'apple watch': { group: 'watch', canonicalCategory: 'accessories' },
  'umbrella': { group: 'umbrella', canonicalCategory: 'accessories' }
};

export const LANDMARK_ZONES: Record<string, { zone: string; keywords: string[] }> = {
  'library': {
    zone: 'library_complex',
    keywords: ['library', 'main library', 'science library', 'library entrance', 'outside library', 'library 2nd floor', 'library study room', 'stacks']
  },
  'dining_area': {
    zone: 'dining_zone',
    keywords: ['cafeteria', 'coffee shop', 'cafe', 'canteen', 'dining hall', 'food court', 'coffee shop beside cafeteria', 'starbucks', 'campus cafe']
  },
  'sports_area': {
    zone: 'sports_zone',
    keywords: ['football field', 'stadium', 'sports complex', 'gym', 'gymnasium', 'soccer field', 'track', 'fitness center', 'bleachers', 'court']
  },
  'student_center': {
    zone: 'student_hub',
    keywords: ['student center', 'student union', 'campus center', 'quad', 'main quad', 'plaza', 'lounge']
  },
  'science_hall': {
    zone: 'science_zone',
    keywords: ['science building', 'stem hall', 'engineering building', 'chemistry lab', 'physics lab', 'tech center', 'lab 204']
  },
  'lecture_halls': {
    zone: 'academic_zone',
    keywords: ['lecture hall', 'hall a', 'hall b', 'hall c', 'auditorium', 'classroom', 'room 101', 'room 202']
  },
  'parking_transit': {
    zone: 'transit_zone',
    keywords: ['parking lot', 'parking garage', 'lot a', 'lot b', 'lot c', 'bike rack', 'bus stop', 'shuttle stop']
  },
  'dormitories': {
    zone: 'residential_zone',
    keywords: ['dorm', 'dormitory', 'residence hall', 'north hall', 'south hall', 'hostel']
  }
};

/**
 * Normalizes plain text by trimming, lowercasing, stripping punctuation
 */
export function cleanText(input?: string | null): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes text into unique stemmed words, stripping common stop words
 */
export function tokenizeText(input?: string | null): string[] {
  const cleaned = cleanText(input);
  if (!cleaned) return [];

  const tokens = cleaned.split(/[\s-]+/);
  const meaningful: string[] = [];

  for (const rawToken of tokens) {
    if (rawToken.length <= 1) continue;
    if (STOP_WORDS.has(rawToken)) continue;

    // Simple suffix strip (plurals)
    let stemmed = rawToken;
    if (stemmed.endsWith('ies') && stemmed.length > 4) {
      stemmed = stemmed.slice(0, -3) + 'y';
    } else if (stemmed.endsWith('s') && !stemmed.endsWith('ss') && stemmed.length > 3) {
      stemmed = stemmed.slice(0, -1);
    }

    if (!STOP_WORDS.has(stemmed) && !meaningful.includes(stemmed)) {
      meaningful.push(stemmed);
    }
  }

  return meaningful;
}

/**
 * Normalizes a color string into its canonical color family code
 */
export function normalizeColor(color?: string | null): { raw: string; family: string | null } {
  const cleaned = cleanText(color);
  if (!cleaned) {
    return { raw: '', family: null };
  }

  // Direct lookup
  if (COLOR_FAMILIES[cleaned]) {
    return { raw: cleaned, family: COLOR_FAMILIES[cleaned] };
  }

  // Substring match
  for (const [name, family] of Object.entries(COLOR_FAMILIES)) {
    if (cleaned.includes(name) || name.includes(cleaned)) {
      return { raw: cleaned, family };
    }
  }

  return { raw: cleaned, family: cleaned };
}

/**
 * Resolves item name and category to canonical group and category
 */
export function resolveItemAndCategory(itemName: string, category: string): {
  normalizedItem: string;
  normalizedCategory: string;
  itemGroup: string | null;
  canonicalCategory: string;
} {
  const cleanItem = cleanText(itemName);
  const cleanCat = cleanText(category);

  // Check alias for exact item name
  let alias = ITEM_ALIASES[cleanItem];

  // If not found, check individual tokens or substrings
  if (!alias) {
    for (const [key, val] of Object.entries(ITEM_ALIASES)) {
      if (cleanItem.includes(key) || key.includes(cleanItem)) {
        alias = val;
        break;
      }
    }
  }

  // If still not found, check category
  if (!alias && ITEM_ALIASES[cleanCat]) {
    alias = ITEM_ALIASES[cleanCat];
  }

  const normalizedCategory = alias ? alias.canonicalCategory : (cleanCat || 'other');
  const itemGroup = alias ? alias.group : null;

  return {
    normalizedItem: cleanItem,
    normalizedCategory,
    itemGroup,
    canonicalCategory: normalizedCategory
  };
}

/**
 * Extracts normalized landmark / campus zone from a location string
 */
export function normalizeLocation(location?: string | null): {
  raw: string;
  landmark: string | null;
  zone: string | null;
  tokens: string[];
} {
  const cleanLoc = cleanText(location);
  if (!cleanLoc) {
    return { raw: '', landmark: null, zone: null, tokens: [] };
  }

  for (const [landmarkKey, info] of Object.entries(LANDMARK_ZONES)) {
    for (const keyword of info.keywords) {
      if (cleanLoc.includes(keyword)) {
        return {
          raw: cleanLoc,
          landmark: landmarkKey,
          zone: info.zone,
          tokens: tokenizeText(cleanLoc)
        };
      }
    }
  }

  return {
    raw: cleanLoc,
    landmark: null,
    zone: null,
    tokens: tokenizeText(cleanLoc)
  };
}
