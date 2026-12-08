import api from '../../api/axios';

export const fetchSettings = async () => (await api.get('/settings')).data.data;
export const putSettings = (settings) => api.put('/settings', { settings });
export const fetchPrinters = async () => (await api.get('/printers')).data.data;
export const createPrinter = (payload) => api.post('/printers', payload);
export const updatePrinter = (id, payload) => api.put(`/printers/${id}`, payload);
export const deletePrinter = (id) => api.delete(`/printers/${id}`);
export const postTestPrint = (printerId) => api.post('/printers/test', { printer_id: printerId });
