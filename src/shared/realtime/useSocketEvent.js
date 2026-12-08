import { useEffect, useRef } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { subscribe } from './socketBus';

/**
 * Listen to a socket event for the lifetime of a component.
 * The handler can change every render; the subscription is only re-created
 * when the socket or event name changes.
 */
export function useSocketEvent(event, handler) {
  const { socket } = useSocket();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!socket) return;
    return subscribe(socket, event, (...args) => handlerRef.current?.(...args));
  }, [socket, event]);
}
