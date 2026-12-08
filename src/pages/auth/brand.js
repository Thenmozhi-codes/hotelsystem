/** Name and tagline shown on the sign-in screens. Set VITE_BRAND_NAME / VITE_BRAND_TAGLINE in client/.env to rebrand. */
export const BRAND = {
  name: import.meta.env.VITE_BRAND_NAME || 'Restaurant POS',
  tagline: import.meta.env.VITE_BRAND_TAGLINE || 'Where every order is served with care.',
};

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
