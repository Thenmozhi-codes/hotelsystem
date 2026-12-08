import { useRealtimeSync } from './useRealtimeSync';

/** Renders nothing; mounts the socket -> Query cache bridge once. */
export default function RealtimeSync() {
  useRealtimeSync();
  return null;
}
