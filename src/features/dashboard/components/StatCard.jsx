export default function StatCard({ title, value, icon: Icon, tone }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-lg ${tone}`}>
      <Icon className="absolute -bottom-4 -right-3 h-28 w-28 opacity-20" strokeWidth={1.5} />
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
    </div>
  );
}
