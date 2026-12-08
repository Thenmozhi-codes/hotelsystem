import api from '../../api/axios';

export const fetchActiveOrders = async () => (await api.get('/orders/active')).data.data;
export const fetchOrder = async (id) => (await api.get(`/orders/${id}`)).data.data;

export const createOrder = async (payload) => (await api.post('/orders', payload)).data.data;
export const addOrderItems = (orderId, items) => api.post(`/orders/${orderId}/items`, { items });
export const createKot = (orderId, orderItemIds) =>
  api.post('/kots', { order_id: orderId, order_item_ids: orderItemIds });

export const deleteOrderItem = (orderId, itemId) => api.delete(`/orders/${orderId}/items/${itemId}`);
export const patchItemPrice = (orderId, itemId, newPrice) =>
  api.patch(`/orders/${orderId}/items/${itemId}/price`, { new_price: newPrice });
