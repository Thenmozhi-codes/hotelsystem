import KotCard from './KotCard';

export default function KotColumn({ column, kots, now, onItemStatus, onKotStatus }) {
  return (
    <div className="bg-slate-200/50 rounded-2xl p-4 flex flex-col border border-slate-300/50 min-h-[400px] md:min-h-0 shrink-0">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${column.dot}`} /> {column.title}
        </h2>
        <span className="bg-white text-slate-700 font-bold px-3 py-1 rounded-full shadow-sm">{kots.length}</span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
        {kots.map((kot) => (
          <KotCard
            key={kot.id}
            kot={kot}
            columnStatus={column.status}
            now={now}
            onItemStatus={onItemStatus}
            onKotStatus={onKotStatus}
          />
        ))}
        {kots.length === 0 && (
          <div className="h-full flex items-center justify-center text-slate-400 font-medium">{column.empty}</div>
        )}
      </div>
    </div>
  );
}
