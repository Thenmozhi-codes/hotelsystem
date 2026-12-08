import api from '../../api/axios';

export const fetchInvoices = async () => (await api.get('/billing')).data.data;
export const fetchInvoice = async (id) => (await api.get(`/billing/invoice/${id}`)).data.data;
