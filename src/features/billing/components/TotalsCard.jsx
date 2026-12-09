export default function TotalsCard({ totals }) {
  const { subtotal, tax, discount, roundOff, grandTotal } = totals;
  return (
    <div className="border-t border-dashed border-slate-300 pt-3">
      <div className="space-y-2 text-[15px] tabular-nums">
        <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium text-slate-800">₹{subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="font-medium text-slate-800">₹{tax.toFixed(2)}</span></div>
        {discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span className="font-medium">-₹{discount.toFixed(2)}</span></div>}
        {Math.abs(roundOff) >= 0.005 && (
          <div className="flex justify-between text-[13px] text-slate-400"><span>Round off</span><span>{roundOff > 0 ? '+' : '-'}₹{Math.abs(roundOff).toFixed(2)}</span></div>
        )}
        <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-semibold text-slate-900">
          <span>Total</span><span>₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
