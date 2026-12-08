import api from '../../api/axios';

export const fetchDashboardStats = async () => (await api.get('/reports/dashboard-stats')).data.data;
export const fetchHourlySales = async () => (await api.get('/reports/hourly-sales')).data.data;
