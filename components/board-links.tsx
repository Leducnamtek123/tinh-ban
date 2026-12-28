type Cell = [number, number] | number[];
export function BoardLinks({
  index,
  positions,
}: {
  index: number;
  positions: Cell[];
}) {
  if (index < 0) return null;
  // Project each palace onto the inner edge of the grid, clear of its stars.
  const edge = [2, 25, 75, 98];
  const points = [0, 4, 8, 6].map((offset) => {
    const [row, col] = positions[(index + offset) % 12];
    return [edge[col - 1], edge[row - 1]];
  });
  return (
    <svg
      viewBox="0 0 100 100"
      className="board-links"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polygon points={points.slice(0, 3).join(" ")} className="trine-line" />
      <polyline
        points={[points[0], points[3]].join(" ")}
        className="opposite-line"
      />
      {points.map(([x, y]) => (
        <line key={x + "," + y} className="anchor" x1={x} x2={x} y1={y} y2={y} />
      ))}
    </svg>
  );
}
