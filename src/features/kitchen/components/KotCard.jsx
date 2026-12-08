import { memo } from 'react';
import { AlertCircle, ChefHat, ChevronRight, Clock, Link2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getItemStatusConfig, getNextItemStatus, getUrgencyClass } from '../utils';

const NEXT_BUTTON = {
  preparing: { cls: 'bg-amber-500 hover:bg-amber-600', label: '🔥 Start' },
  ready: { cls: 'bg-emerald-500 hover:bg-emerald-600', label: '✅ Done' },
  served: { cls: 'bg-blue-500 hover:bg-blue-600', label: '📤 Serve' },
};

const BULK_BTN = 'px-4 py-2 rounded-lg font-bold text-white shadow-md transition-transform active:scale-95 flex items-center gap-2 text-sm';

function ItemRow({ kotId, item, onItemStatus }) {
  const cfg = getItemStatusConfig(item.status);
  const next = getNextItemStatus(item.status);
  return (
    <li className={`flex items-start gap-2 p-2 rounded-lg border ${cfg.border} ${cfg.bg} transition-all`}>
      <div className="mt-1.5 shrink-0">
        <span className={`block w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm bg-white/80 text-slate-700 px-1.5 rounded">{item.quantity}×</span>
              <p className={`font-semibold text-sm ${cfg.text} truncate`}>{item.item_name}</p>
            </div>
            {item.special_instructions && (
              <p className="text-xs text-danger font-medium flex items-center gap-1 mt-1 ml-7">
                <AlertCircle size={11} /> {item.special_instructions}
              </p>
            )}
            <span className={`inline-block text-[9px] font-bold uppercase mt-1 ml-7 px-1.5 py-0.5 rounded ${cfg.text} ${cfg.bg}`}>
              {item.status}
            </span>
          </div>
          {next && (
            <button
              onClick={() => onItemStatus({ kotId, itemId: item.id, status: next })}
              className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm transition-transform active:scale-90 ${NEXT_BUTTON[next].cls}`}
              title={`Mark as ${next}`}
            >
              {NEXT_BUTTON[next].label}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function BulkAction({ kot, columnStatus, onKotStatus }) {
  const allSame = kot.items.every((i) => i.status === kot.items[0]?.status);
  if (columnStatus === 'pending') {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'preparing' })} className={`${BULK_BTN} bg-amber-500 hover:bg-amber-600`}>
        <ChefHat size={16} /> Start All <ChevronRight size={16} />
      </button>
    );
  }
  if (columnStatus === 'preparing' && allSame) {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'ready' })} className={`${BULK_BTN} bg-success hover:bg-green-600`}>
        All Ready <ChevronRight size={16} />
      </button>
    );
  }
  if (columnStatus === 'ready') {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'served' })} className={`${BULK_BTN} bg-slate-800 hover:bg-slate-900`}>
        Pick Up
      </button>
    );
  }
  return null;
}

function KotCard({ kot, columnStatus, now, onItemStatus, onKotStatus }) {
  return (
    <div className={`p-4 rounded-xl border-2 shadow-sm flex flex-col transition-all ${getUrgencyClass(kot.created_at, now)}`}>
      <div className="flex justify-between items-start mb-4 border-b border-slate-200/50 pb-3">
        <div>
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
            {kot.table_no ? `Table ${kot.table_no}` : 'Takeaway'}
            {kot.group_table_nos && (
              <span className="flex items-center gap-1 text-xs font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">
                <Link2 size={10} /> {kot.group_table_nos}
              </span>
            )}
          </h3>
          <p className="text-sm font-mono text-slate-500">{kot.kot_number}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-sm font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
            <Clock size={14} />
            {formatDistanceToNow(new Date(kot.created_at), { addSuffix: true })}
          </div>
          <p className="text-xs text-slate-500 mt-1">{new Date(kot.created_at).toLocaleTimeString()}</p>
        </div>
      </div>

      <ul className="space-y-2 mb-4">
        {kot.items.map((item) => (
          <ItemRow key={item.id} kotId={kot.id} item={item} onItemStatus={onItemStatus} />
        ))}
      </ul>

      <div className="mt-auto pt-3 border-t border-slate-200/50 flex justify-between items-center">
        <span className="text-xs font-medium text-slate-500 truncate max-w-[120px]">Server: {kot.waiter_name}</span>
        <BulkAction kot={kot} columnStatus={columnStatus} onKotStatus={onKotStatus} />
      </div>
    </div>
  );
}

// Cards only re-render when their KOT, the clock tick or the (stable) handlers change.
export default memo(KotCard);
