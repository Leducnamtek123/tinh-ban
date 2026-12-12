type Cell = [number, number] | number[];
export function BoardLinks({
  index,
  positions,
}: {
  index: number;
  positions: Cell[];
}) {
  if (index < 0) return null;
  const edge = (n: number) => Math.min(99, Math.max(1, (n - 1.5) * 50));
  const point = (i: number) => {
    const [row, col] = positions[(index + i) % 12];
    return edge(col) + "," + edge(row);
  };
  return (
    <svg
      key={index}
      viewBox="0 0 100 100"
      className="board-links"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon
        points={[0, 4, 8].map(point).join(" ")}
        pathLength="1"
        className="trine-line"
      />
      <polyline
        points={[0, 6].map(point).join(" ")}
        pathLength="1"
        className="opposite-line"
      />
    </svg>
  );
}
