const regions = [
  [50, 9, "Quan Lộc"],
  [25, 17, "Thiên Di"],
  [74, 17, "Phúc Đức"],
  [50, 23, "Phụ Mẫu"],
  [27, 33, "Huynh Đệ"],
  [50, 33, "Mệnh"],
  [74, 33, "Điền Trạch"],
  [17, 43, "Phu Thê"],
  [37, 48, "Tử Tức"],
  [52, 55, "Tật Ách"],
  [50, 64, "Tài Bạch"],
  [50, 88, "Nô Bộc"],
] as const;
export function TraitGuide({
  index,
  shape,
  active,
  photo,
}: {
  index: number;
  shape: string;
  active: string;
  photo: boolean;
}) {
  if (index === 3) return null;
  if (index === 2)
    return (
      <g fill="none" stroke="#63786b" opacity={photo ? 0.3 : 0.75}>
        <rect
          x="15"
          y="5"
          width="70"
          height="90"
          rx="35"
          strokeDasharray="2 2"
        />
        <path d="M44 50H56M50 44V56" strokeWidth=".3" />
      </g>
    );
  if (index === 1)
    return (
      <g
        transform={
          active === "Tay trái" ? "translate(100 0) scale(-1 1)" : undefined
        }
        stroke="#476452"
        fill="none"
        opacity={photo ? 0.4 : 0.8}
        strokeWidth=".55"
      >
        <path d="M32 96C32 80 18 77 9 51Q9 44 16 48L29 60L22 20Q24 13 30 18L39 44L36 9Q39 3 44 7L50 43L52 12Q57 6 60 13L60 44L69 23Q76 18 77 27L74 63Q73 78 62 85L62 96Z" />
        <path
          d="M32 48 Q50 56 69 46M31 57Q49 56 64 67M32 56Q50 64 41 82"
          strokeDasharray="2 1"
        />
      </g>
    );
  return (
    <g stroke="#516952" strokeWidth=".45" opacity={photo ? 0.65 : 1}>
      <rect
        x={shape === "Dài" ? 16 : 10}
        y="3"
        width={shape === "Dài" ? 68 : 80}
        height="94"
        rx={shape === "Vuông" ? 17 : 40}
        ry={shape === "Tròn" ? 47 : 34}
        fill="none"
      />
      <path
        d="M22 40Q31 37 40 40M60 40Q69 37 78 40M50 43L46 59H54M38 74Q50 78 62 74"
        fill="none"
      />
      {active === "Mặt thẳng" &&
        regions.map(([x, y, label]) => (
          <text
            key={label}
            x={x}
            y={y}
            textAnchor="middle"
            fontSize="3.3"
            stroke="none"
            fill="#244d42"
            style={{ paintOrder: "stroke", stroke: "#fcf4df", strokeWidth: 1 }}
          >
            {label}
          </text>
        ))}
    </g>
  );
}
