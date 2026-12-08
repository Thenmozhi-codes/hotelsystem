import api from '../../api/axios';
export const fetchCustomers = async (search = '') => (await api.get('/customers', { params: search ? { search } : {} })).data.data;
export const createCustomer = (payload) => api.post('/customers', payload);
export const updateCustomer = (id, payload) => api.put(`/customers/${id}`, payload);
