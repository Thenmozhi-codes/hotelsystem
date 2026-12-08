export default function TotalsCard({ totals }) {
  const { subtotal, tax, discount, roundOff, grandTotal } = totals;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium">₹{subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="font-medium">₹{tax.toFixed(2)}</span></div>
        {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{discount.toFixed(2)}</span></div>}
        {Math.abs(roundOff) >= 0.005 && (
          <div className="flex justify-between text-xs text-slate-400"><span>Round Off</span><span>{roundOff > 0 ? '+' : '-'}₹{Math.abs(roundOff).toFixed(2)}</span></div>
        )}
        <div className="flex justify-between border-t border-slate-200 pt-3 text-xl font-bold text-slate-800">
          <span>Grand Total</span><span className="text-primary">₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
