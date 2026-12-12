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

export const patchItemQuantity = (orderId, itemId, quantity) =>
  api.patch(`/orders/${orderId}/items/${itemId}/quantity`, { quantity });

/** Moves every item of `sourceOrderId` onto `orderId` and closes the source order (its table becomes free). */
export const mergeOrders = async (orderId, sourceOrderId) =>
  (await api.post(`/orders/${orderId}/merge`, { source_order_id: sourceOrderId })).data.data;

/** Moves the chosen items onto a new order for the same table (or takeaway) so they can be billed and paid separately. */
export const splitOrder = async (orderId, items) =>
  (await api.post(`/orders/${orderId}/split`, { items })).data.data; // items: [{ order_item_id, quantity }]
