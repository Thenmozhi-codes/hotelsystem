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

/** Where each role lands after signing in, and what to call that screen. */
const ROLE_HOME = {
  admin: { path: '/admin', label: 'the dashboard' },
  server: { path: '/server', label: 'Server POS' },
  kitchen: { path: '/kitchen', label: 'the kitchen display' },
  cashier: { path: '/cashier', label: 'cashier billing' },
};

export const roleHome = (roleName) => ROLE_HOME[roleName] || null;

export const firstName = (user) => {
  const full = user?.fullName || user?.username || '';
  return full.trim().split(/\s+/)[0] || 'there';
};
