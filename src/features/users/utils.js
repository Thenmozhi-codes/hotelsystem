export const newUserForm = (roles) => ({
  username: '', password: '', full_name: '', email: '', phone: '',
  role_id: roles[0]?.id ?? 1,
  is_active: true,
});

export const userToForm = (user) => ({
  username: user.username,
  password: '', // empty on edit = keep the current password
  full_name: user.full_name,
  email: user.email || '',
  phone: user.phone || '',
  role_id: user.role_id,
  is_active: !!user.is_active,
});

/**
 * Body for POST/PUT /users. Always sends email and is_active: the server's update overwrites
 * the email with NULL when it is missing. The password is only sent when typed.
 */
export function toPayload(form) {
  const payload = {
    username: form.username,
    full_name: form.full_name,
    email: form.email,
    phone: form.phone,
    role_id: form.role_id,
    is_active: form.is_active,
  };
  if (form.password) payload.password = form.password;
  return payload;
}
