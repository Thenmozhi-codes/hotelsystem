/**
 * Subscribe to a socket event WITHOUT using socket.on(event, ...).
 *
 * Why: several legacy pages still call `socket.off('some:event')` with no
 * handler, which removes EVERY listener for that event (including ones other
 * components registered). Listeners added through onAny() are not touched by
 * socket.off(event), so shared subscriptions stay alive.
 *
 * Returns an unsubscribe function.
 */
export function subscribe(socket, event, handler) {
  const listener = (name, ...args) => {
    if (name === event) handler(...args);
  };
  socket.onAny(listener);
  return () => socket.offAny(listener);
}
