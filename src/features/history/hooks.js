import { useQuery } from '@tanstack/react-query';
import { qk } from '../../shared/lib/queryKeys';
import { fetchInvoice, fetchInvoices } from './api';

/** All invoices, newest first. Refreshed by `bill:generated` / `payment:received` (see useRealtimeSync). */
export const useInvoices = () => useQuery({ queryKey: qk.billing.invoices(), queryFn: fetchInvoices });

/** One invoice with items, payments and the restaurant settings. Disabled until an id is chosen. */
export const useInvoice = (invoiceId) =>
  useQuery({ queryKey: qk.billing.invoice(invoiceId), queryFn: () => fetchInvoice(invoiceId), enabled: !!invoiceId });
