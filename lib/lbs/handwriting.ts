// Use only pen movement inside the current writing area. Coordinates are percentages.
export function handwriting(path: string, aspect: number) {
  const strokes = path
    .split("M")
    .slice(1)
    .map((segment) =>
      segment
        .replace(" l0.01 0", "")
        .split("L")
        .map((point) => point.trim().split(" ").map(Number)),
    );
  let left = 100,
    right = 0,
    top = 100,
    bottom = 0;
  let totalRise = 0,
    horizontal = 0;
  const points = strokes.flat();
  if (points.length < 4) return;
  for (const stroke of strokes) {
    for (const [i, [x, y]] of stroke.entries()) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (!i) continue;
      const dx = (x - stroke[i - 1][0]) * aspect;
      const dy = stroke[i - 1][1] - y;
      if (Math.abs(dy) > Math.abs(dx)) {
        horizontal += dx * Math.sign(dy);
        totalRise += Math.abs(dy);
      }
    }
  }
  if (bottom - top < 1) return;
  const angle = totalRise
    ? (Math.atan(horizontal / totalRise) * 180) / Math.PI
    : undefined;
  const tilt =
    angle === undefined
      ? ""
      : Math.abs(angle) < 8
        ? "Thẳng"
        : angle < 0
          ? "Nghiêng trái"
          : "Nghiêng phải";
  const size = bottom - top < 12 ? "Nhỏ" : bottom - top < 32 ? "Vừa" : "Lớn";
  // Compare the two ends of the writing, independent of which end was drawn first.
  function meanHeight(start: number, end: number) {
    const group = points.filter(([x]) => x >= start && x <= end);
    return group.reduce((sum, [, y]) => sum + y, 0) / group.length;
  }
  const edge = (right - left) / 4;
  const rise = meanHeight(left, left + edge) - meanHeight(right - edge, right);
  const line =
    right - left < 10
      ? ""
      : Math.abs(rise) < 3
        ? "Đi ngang"
        : rise > 0
          ? "Đi lên"
          : "Đi xuống";
  return { size, tilt, line };
}
