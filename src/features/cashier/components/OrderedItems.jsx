import Badge from '../../../shared/ui/Badge';

const STATUS_TONE = { preparing: 'warning', ready: 'success' };

/** Read-only list of items already sent to the kitchen. */
export default function OrderedItems({ items }) {
  const live = items.filter((i) => i.status !== 'cancelled');
  return (
    <div className="border-b border-slate-100 bg-slate-50/60">
      <div className="flex items-center gap-2 px-4 pb-1 pt-3">
        <span className="h-2 w-2 rounded-full bg-amber-400" />
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sent to kitchen</h3>
      </div>
      <div className="space-y-1 px-3 pb-3">
        {live.map((item) => (
          <div key={item.id} className="flex items-start justify-between rounded-lg px-2 py-1.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-700">
                <span className="mr-1 font-semibold text-slate-400">{item.quantity}×</span>
                {item.item_name}
              </p>
              {item.special_instructions && <p className="mt-0.5 text-[11px] italic text-amber-700">📝 {item.special_instructions}</p>}
            </div>
            <div className="ml-2 flex shrink-0 items-center gap-2">
              <Badge tone={STATUS_TONE[item.status] ?? 'neutral'} className={`uppercase ${item.status === 'ready' ? 'animate-pulse' : ''}`}>
                {item.status}
              </Badge>
              <span className="text-sm font-semibold text-slate-600 tabular-nums">₹{parseFloat(item.total_price).toFixed(0)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
