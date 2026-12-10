import api from '../../api/axios';

// One small REST wrapper for every admin list (suppliers, purchases, add-ons...).
// The routes are plain `/<resource>` guesses; change them here when the real backend differs.
export const listRows = async (resource, params) => (await api.get(`/${resource}`, { params })).data.data;
export const createRow = async (resource, payload) => (await api.post(`/${resource}`, payload)).data.data;
export const updateRow = async (resource, id, payload) => (await api.put(`/${resource}/${id}`, payload)).data.data;
export const removeRow = async (resource, id) => (await api.delete(`/${resource}/${id}`)).data.data;

export const fetchItemSales = async ({ startDate, endDate }) =>
  (await api.get('/reports/item-sales', { params: { start_date: startDate, end_date: endDate } })).data.data;
