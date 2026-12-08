import api from '../../api/axios';

const withDates = (params) => ({ params: { start_date: params.startDate, end_date: params.endDate } });

export async function fetchDailySales(filters) {
  return (await api.get('/reports/daily-sales', withDates(filters))).data.data;
}
export async function fetchCategorySales(filters) {
  return (await api.get('/reports/category-sales', withDates(filters))).data.data;
}
export async function fetchPaymentModes(filters) {
  return (await api.get('/reports/payment-modes', withDates(filters))).data.data;
}
export async function fetchTopSellingItems() {
  return (await api.get('/reports/top-selling-items', { params: { limit: 10 } })).data.data;
}
export async function fetchHourlySales() {
  return (await api.get('/reports/hourly-sales')).data.data;
}
