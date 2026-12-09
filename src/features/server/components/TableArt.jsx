import { useId } from 'react';

/**
 * Top-down restaurant table with separate chairs (seat + backrest), a thick glossy tabletop
 * and a soft floor shadow. Square for halls, wide for 5+ seats, round for the garden.
 * `art` comes from STATUS[key].art. Children (table no. / seats) are overlaid on the tabletop.
 */
export default function TableArt({ seats, round, art, height = 84, children }) {
  const uid = useId().replace(/:/g, '');
  const n = Math.max(1, Math.min(seats, 8));
  const wide = !round && n > 4;
  const gTop = `top${uid}`;
  const gChair = `chair${uid}`;

  const box = round ? { w: 120, h: 110 } : wide ? { w: 170, h: 110 } : { w: 120, h: 100 };
  const cx = box.w / 2;
  const cy = box.h / 2;

  const chairShape = (key, x, y, w, h, side) => {
    // seat + a darker backrest on the outer edge
    const t = 5;
    const back = {
      left: { x, y: y + 1, w: t, h: h - 2 }, right: { x: x + w - t, y: y + 1, w: t, h: h - 2 },
      top: { x: x + 1, y, w: w - 2, h: t }, bottom: { x: x + 1, y: y + h - t, w: w - 2, h: t },
    }[side];
    return (
      <g key={key} filter={`url(#sh${uid})`}>
        <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) / 2.4} fill={`url(#${gChair})`} />
        <rect x={back.x} y={back.y} width={back.w} height={back.h} rx={2.5} fill={art.back} opacity=".85" />
      </g>
    );
  };

  let chairs = [];
  let tableTop;
  let tableEdge;
  let gloss;

  if (round) {
    const R = 46;
    chairs = Array.from({ length: n }, (_, i) => {
      const deg = (i / n) * 360;
      const a = (deg * Math.PI) / 180;
      const x = cx + R * Math.sin(a);
      const y = cy - R * Math.cos(a);
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`} filter={`url(#sh${uid})`}>
          <rect x={-12} y={-7} width={24} height={14} rx={6} fill={`url(#${gChair})`} />
          <rect x={-11} y={-7} width={22} height={4.5} rx={2.2} fill={art.back} opacity=".85" />
        </g>
      );
    });
    tableEdge = <circle cx={cx} cy={cy + 5} r={31} fill={art.edge} />;
    tableTop = <circle cx={cx} cy={cy} r={31} fill={`url(#${gTop})`} />;
    gloss = <ellipse cx={cx} cy={cy - 14} rx={20} ry={8} fill="#fff" opacity=".5" />;
  } else if (wide) {
    const per = [Math.ceil(n / 2), Math.floor(n / 2)];
    [[per[0], 3], [per[1], 93]].forEach(([count, y], row) => {
      for (let i = 0; i < count; i++) {
        const x = 25 + ((i + 0.5) * 120) / count - 13;
        chairs.push(chairShape(`${row}-${i}`, x, y, 26, 15, row === 0 ? 'top' : 'bottom'));
      }
    });
    tableEdge = <rect x={25} y={30} width={120} height={60} rx={18} fill={art.edge} />;
    tableTop = <rect x={25} y={25} width={120} height={60} rx={18} fill={`url(#${gTop})`} />;
    gloss = <rect x={31} y={29} width={108} height={20} rx={10} fill="#fff" opacity=".5" />;
  } else {
    const per = [Math.ceil(n / 2), Math.floor(n / 2)];
    [[per[0], 8, 'left'], [per[1], 90, 'right']].forEach(([count, x, side]) => {
      for (let i = 0; i < count; i++) {
        const h = count > 1 ? 22 : 28;
        const y = 20 + ((i + 0.5) * 60) / count - h / 2;
        chairs.push(chairShape(`${side}-${i}`, x, y, 22, h, side));
      }
    });
    tableEdge = <rect x={31} y={25} width={58} height={60} rx={17} fill={art.edge} />;
    tableTop = <rect x={31} y={20} width={58} height={60} rx={17} fill={`url(#${gTop})`} />;
    gloss = <rect x={36} y={24} width={48} height={20} rx={10} fill="#fff" opacity=".5" />;
  }

  return (
    <div className="relative mx-auto w-full" style={{ height }}>
      <svg viewBox={`0 0 ${box.w} ${box.h}`} className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={gTop} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={art.top[0]} />
            <stop offset="1" stopColor={art.top[1]} />
          </linearGradient>
          <linearGradient id={gChair} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={art.chair[0]} />
            <stop offset="1" stopColor={art.chair[1]} />
          </linearGradient>
          <filter id={`sh${uid}`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#000" floodOpacity=".18" />
          </filter>
          <filter id={`big${uid}`} x="-30%" y="-30%" width="160%" height="190%">
            <feDropShadow dx="0" dy="6" stdDeviation="4.5" floodColor="#000" floodOpacity=".18" />
          </filter>
        </defs>
        {chairs}
        <g filter={`url(#big${uid})`}>{tableEdge}</g>
        {tableTop}
        {gloss}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-800">
        {children}
      </div>
    </div>
  );
}
