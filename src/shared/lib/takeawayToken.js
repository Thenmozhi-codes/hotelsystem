/** Takeaway counter token ("T1", "T2"...). null when the order has none (dine-in, or old data). */
export const tokenOf = (order) => (order?.token_no ? `T${order.token_no}` : null);
