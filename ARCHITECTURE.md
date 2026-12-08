# Client architecture (Tier 1)

```
src/
  features/<name>/      one folder per feature
    <Name>Page.jsx      thin page: wires hooks + components
    api.js              axios / socket calls only (no React)
    hooks.js            useQuery / useMutation wrappers
    store.js            zustand store for CLIENT-ONLY UI state
    utils.js            pure helpers (easy to unit test)
    components/         small presentational pieces
  shared/
    lib/queryClient.js  the single QueryClient
    lib/queryKeys.js    ALL query keys (qk.*): features + socket sync share them
    realtime/           socket bus, useSocketEvent, useRealtimeSync
    hooks/              generic hooks (useNow, ...)
```

## Rules
1. **Server data → React Query.** Never `useState` + `useEffect` + `api.get`.
2. **Client-only UI state → zustand** (modals, filters, cart). Use selectors: `useStore(s => s.x)`.
3. **Socket → cache happens in one place:** `shared/realtime/useRealtimeSync.js`.
   Pages do not register cache-sync listeners.
4. **UI side effects (toast, sound)** use `useSocketEvent(event, handler)`.
5. **Never call `socket.off('event')` without a handler.** It removes everyone's listeners.
   Prefer `useSocketEvent`, which is immune to it.
6. New query = add its key to `queryKeys.js`; if a socket event should refresh it, add one line in `useRealtimeSync`.

## Reusable domain modules (use these in the next pages, don't re-fetch by hand)
| Module | Gives you |
|---|---|
| `features/menu` | `useActiveMenu`, `useActiveCategories`, `useToggleStockout`, `getUnitPrice`, `filterMenu` |
| `features/tables` | `useTables` (sorted), `useTableLock(selectedTableId)` (auto-unlock) |
| `features/orders` | `useActiveOrders`, `useOrder(id)`, `usePlaceOrder`, `useDeleteOrderItem`, `useUpdateItemPrice` |
| `features/billing` | `BillingScreen` (load + bill an order by id), `BillingWorkspace`, `useCompleteBilling`, `computeTotals`, `isLockedByOther` |
| `features/cart` | `useCartStore` (+ selectors), `toggleNoteChip` |
| `features/orders/components` | presentational `PriceEditModal`, `ConfirmDeleteModal` (state owned by the caller) |
| `shared/ui` | `Spinner` |
| `shared/realtime` | `useSocketEvent`, `useStockoutToast`, `useRealtimeSync` |

## Gotchas
- Opening an existing order: always pass its id to `usePlaceOrder` (`orderId`), otherwise a duplicate order is created.
- New-KOT / KOT-status bell + toast is owned by `POSLayout`; pages must not duplicate it.
- Form state that belongs to ONE component and starts from server data (billing form) is plain `useState`, mounted with `key={order.id}`. Not everything needs a store.
- `mutation.isPending` updates a tick late. For money / order creation also keep a `useRef` in-flight guard (see `BillingWorkspace`, `CashierOrderPage`).
- A zustand store outlives the page. Reset it on unmount if leaving mid-flow would be wrong (see `ServerPage`).

## Billing API (matches server/src/routes/billingRoutes.js)
- `POST /billing/generate` creates the invoice (discount goes in this body; re-callable until a payment exists), then `POST /billing/payment` pays it.
- The payment amount is the invoice's `grand_total` from the generate response, never a client-side total.
- Payment modes the server accepts: cash, card, upi. `computeTotals` mirrors the server (tax only on GST, not reduced by discount, rounded).

## Migration status
- [x] kitchen
- [x] server (ServerPage)
- [x] cashier take-order (features/cashier, was pages/cashier/TakeOrders.jsx)
- [x] cashier billing console (features/billing/CashierBillingPage, was pages/cashier/CashierBilling.jsx)
- [x] cashier history (features/history/HistoryPage, was pages/cashier/CashierHistory.jsx)
- [x] admin dashboard (features/dashboard), users (features/users)
- [ ] admin: Menu, Tables, Settings
