// components/Admin/Sparkline.jsx — mini-graphique SVG maison (IDEA-046) :
// courbe lissée + aire dégradée, zéro dépendance.
const Sparkline = ({ data = [], color = "#a24bff", width = 160, height = 44 }) => {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const stepX = width / Math.max(1, data.length - 1);
  const points = data.map((value, index) => [
    index * stepX,
    height - 4 - (value / max) * (height - 10),
  ]);
  const path = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const area = `${path} L${width},${height} L0,${height} Z`;
  const gradId = `spark-${color.replace("#", "")}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r="3"
        fill={color}
      />
    </svg>
  );
};

export default Sparkline;
