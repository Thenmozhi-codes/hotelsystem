import api from '../../api/axios';

export const fetchActiveMenu = async () => (await api.get('/menu-items/active')).data.data;
export const fetchActiveCategories = async () => (await api.get('/categories/active')).data.data;

// Admin lists include inactive rows.
export const fetchAllMenuItems = async () => (await api.get('/menu-items')).data.data;
export const fetchAllCategories = async () => (await api.get('/categories')).data.data;

/** Menu items are sent as multipart because of the optional image (field name: 'image'). */
const toFormData = (payload, imageFile) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== null && value !== undefined) formData.append(key, value);
  });
  if (imageFile) formData.append('image', imageFile);
  return formData;
};
const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

export const createMenuItem = (payload, imageFile) => api.post('/menu-items', toFormData(payload, imageFile), multipart);
export const updateMenuItem = (id, payload, imageFile) => api.put(`/menu-items/${id}`, toFormData(payload, imageFile), multipart);
export const removeMenuItem = (id) => api.delete(`/menu-items/${id}`);

export const createCategory = (payload) => api.post('/categories', payload);
export const updateCategory = (id, payload) => api.put(`/categories/${id}`, payload);
export const removeCategory = (id) => api.delete(`/categories/${id}`);

/** Socket ack wrapped in a Promise (rejects on error or 5s timeout). */
export const emitToggleStockout = (socket, menuItemId) =>
  new Promise((resolve, reject) => {
    if (!socket) return reject(new Error('Socket not connected.'));
    socket.timeout(5000).emit('stockout:toggle', menuItemId, (err, response) => {
      if (err) return reject(new Error('Server did not respond'));
      if (!response?.success) return reject(new Error(response?.error || 'Failed to toggle stock-out'));
      resolve(response);
    });
  });
