import { FOOD_TYPES } from '../utils';

/** The square veg / non-veg / egg mark used on Indian menus. */
export default function FoodTypeMark({ type, size = 16, className = '' }) {
  const meta = FOOD_TYPES[type];
  if (!meta) return null;
  return (
    <span
      title={meta.label}
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] bg-white ${className}`}
      style={{ width: size, height: size, border: `1.5px solid ${meta.color}` }}
    >
      <span className="rounded-full" style={{ width: size * 0.45, height: size * 0.45, backgroundColor: meta.color }} />
    </span>
  );
}
