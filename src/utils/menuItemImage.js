import { getImageUrl } from './imageUrl';

// Real food-photo fallbacks. Uploaded raster photos are kept; SVG illustrations
// are replaced with a dish photo so every menu tile shows food photography.
const FOOD_PHOTOS = {
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
  biryani: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85',
  rice: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85',
  noodles: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85',
  pasta: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85',
  chicken: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85',
  curry: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=85',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85',
  snack: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
  vada: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85',
  dessert: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85',
  drink: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85',
  bread: 'https://images.unsplash.com/photo-1608198093002-ad4e005484a0?auto=format&fit=crop&w=900&q=85',
  default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85',
};

const isSvgImage = (value) => {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized.startsWith('data:image/svg') || /\.svg(?:$|[?#])/i.test(normalized);
};

export function getMenuItemFallbackImage(item) {
  const text = `${item?.item_name || ''} ${item?.category_name || ''}`.toLowerCase();

  const rules = [
    [['burger', 'hamburger'], 'burger'],
    [['pizza'], 'pizza'],
    [['biryani', 'biriyani', 'pulao', 'pulav'], 'biryani'],
    [['fried rice', 'lemon rice', 'curd rice', 'rice'], 'rice'],
    [['dosa', 'uttapam', 'uthappam'], 'dosa'],
    [['idli', 'pongal'], 'idli'],
    [['medu vada', 'vada'], 'vada'],
    [['noodle', 'hakka'], 'noodles'],
    [['pasta', 'macaroni', 'spaghetti'], 'pasta'],
    [['paneer', 'tikka'], 'paneer'],
    [['curry', 'masala', 'dal tadka', 'veg curry'], 'curry'],
    [['chicken', 'mutton', 'fish', 'kebab', 'grill', 'tandoori'], 'chicken'],
    [['parotta', 'naan', 'chapati', 'roti'], 'bread'],
    [['juice', 'coffee', 'tea', 'milkshake', 'shake', 'drink', 'beverage'], 'drink'],
    [['cake', 'ice cream', 'gulab', 'sweet', 'dessert'], 'dessert'],
    [['samosa', 'pakoda', 'puff', 'fries', 'snack', 'gobi', 'manchurian'], 'snack'],
  ];

  for (const [keywords, key] of rules) {
    if (keywords.some((word) => text.includes(word))) return FOOD_PHOTOS[key];
  }
  return FOOD_PHOTOS.default;
};

export function getMenuItemImage(item) {
  if (!item) return FOOD_PHOTOS.default;

  const customImage = item.demoImage || item.image;
  // Keep valid uploaded photos, but never display an SVG illustration as food.
  if (customImage && !isSvgImage(customImage)) {
    return item.demoImage ? item.demoImage : getImageUrl(item.image);
  }

  return getMenuItemFallbackImage(item);
}
