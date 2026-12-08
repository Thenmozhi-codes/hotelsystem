import { useQuery } from '@tanstack/react-query';
import { qk } from '../../shared/lib/queryKeys';
import { fetchDashboardStats, fetchHourlySales } from './api';

/** Today's numbers. Kept live by order / KOT / payment socket events (see useRealtimeSync). */
export const useDashboardStats = () => useQuery({ queryKey: qk.dashboard.stats(), queryFn: fetchDashboardStats });
export const useHourlySales = () => useQuery({ queryKey: ['dashboard', 'hourly-sales'], queryFn: fetchHourlySales });
