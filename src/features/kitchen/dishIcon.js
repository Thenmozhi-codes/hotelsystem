// A picture for every dish, so a cook who does not read English well can still tell what to make.
// Emoji work offline and need no image upload; the order is "most specific word first".
const RULES = [
  [['biryani', 'biriyani', 'pulao', 'pulav'], '🍛'],
  [['fried rice', 'lemon rice', 'curd rice', 'meals', 'rice'], '🍚'],
  [['dosa', 'uttapam', 'uthappam'], '🥞'],
  [['idli', 'pongal'], '🍚'],
  [['vada', 'pakoda', 'pakora'], '🍩'],
  [['samosa', 'puff', 'roll'], '🥟'],
  [['noodle', 'hakka'], '🍜'],
  [['pasta', 'macaroni', 'spaghetti'], '🍝'],
  [['burger'], '🍔'],
  [['pizza'], '🍕'],
  [['fries', 'gobi', 'manchurian'], '🍟'],
  [['kebab', 'tikka', 'tandoori', 'grill'], '🍢'],
  [['paneer'], '🧀'],
  [['fish', 'prawn'], '🐟'],
  [['egg', 'omelette'], '🥚'],
  [['chicken', 'mutton', '65'], '🍗'],
  [['curry', 'masala', 'dal', 'gravy', 'kurma'], '🥘'],
  [['soup'], '🍲'],
  [['salad'], '🥗'],
  [['parotta', 'naan', 'chapati', 'roti', 'bread'], '🍞'],
  [['tea', 'coffee'], '☕'],
  [['lassi', 'juice', 'soda', 'shake', 'drink'], '🥤'],
  [['ice cream', 'icecream', 'gulab', 'sweet', 'cake', 'dessert'], '🍨'],
];

export function dishEmoji(name = '') {
  const text = String(name).toLowerCase();
  const hit = RULES.find(([words]) => words.some((w) => text.includes(w)));
  return hit ? hit[1] : '🍽️';
}
