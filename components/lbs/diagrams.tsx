"use client";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { useState } from "react";
import type { Result } from "@/lib/lbs/compute";
import { sky } from "@/lib/lbs/sky";
import { pillars, divination } from "@/lib/lbs/readings";
export function Diagram({ id, result }: { id: string; result: Result }) {
  const [selected, select] = useState(0);
  if (id === "than-so") {
    const { day, month, year } = result.dates.solar;
    const digits = String(day) + month + year;
    return (
      <div className="lbs-grid" aria-label="Lưới ngày sinh">
        {[3, 6, 9, 2, 5, 8, 1, 4, 7].map((n) => (
          <span key={n}>
            {[...digits].filter((d) => +d === n).join("") || "–"}
          </span>
        ))}
      </div>
    );
  }
  if (id === "kinh-dich") {
    const { bits, line } = divination(result);
    return (
      <svg
        className="lbs-diagram"
        role="img"
        aria-label="Quẻ chính và quẻ biến, hào động tô đỏ"
        viewBox="0 0 300 148"
      >
        {[bits, bits ^ (1 << line)].map((value, col) => (
          <g key={col} transform={"translate(" + (col * 150 + 15) + " 6)"}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                stroke={line === i ? "#9e3c26" : "#164c3c"}
                strokeWidth="10"
                transform={"translate(0 " + (110 - i * 21) + ")"}
                d={value & (1 << i) ? "M0 0H120" : "M0 0H52 M68 0H120"}
              />
            ))}
            <text x="60" y="139" textAnchor="middle">
              {col ? "Quẻ biến" : "Quẻ chính"}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === "bat-tu" || id === "ngu-hanh") {
    const { counts } = pillars(result, sky(result).longitude);
    return (
      <svg
        className="lbs-diagram"
        role="img"
        aria-label="Vòng ngũ hành"
        viewBox="-150 -132 300 350"
      >
        <circle r="90" fill="none" stroke="#9eaa92" />
        {counts.map((n, i) => (
          <g key={i} transform={"translate(" + (i * 56 - 112) + " 190)"}>
            <rect
              y={-n * 8}
              height={n * 8}
              width="30"
              x="-15"
              fill={["#235b43", "#9d412e", "#835734", "#515957", "#28546b"][i]}
            />
            <text y="16" fontSize="12" textAnchor="middle">
              {["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"][i]}
            </text>
          </g>
        ))}
        {counts.map((value, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              90 * Math.sin((i * 2 * Math.PI) / 5) +
              " " +
              -90 * Math.cos((i * 2 * Math.PI) / 5) +
              ")"
            }
          >
            <circle
              r={23 + value * 1.5}
              fill={["#235b43", "#9d412e", "#835734", "#515957", "#28546b"][i]}
            />
            <text textAnchor="middle" fill="white">
              <tspan x="0" y="-2">
                {["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"][i]}
              </tspan>
              <tspan x="0" y="14">
                {value}
              </tspan>
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (id !== "chiem-tinh") return null;
  const { positions, western } = sky(result);
  return (
    <>
      <svg
        className="lbs-diagram"
        viewBox="-150 -150 300 300"
        aria-label="Vòng hoàng đạo"
      >
        <circle r="148" fill="#f7f8f3" stroke="#839985" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 30 + ")"}>
            <path d="M0 -148V-35" stroke="#c4d2c0" />
            <text
              textAnchor="middle"
              x="0"
              y="-127"
              transform="rotate(15)"
              fontSize="18"
            >
              {String.fromCodePoint(9800 + i)}
            </text>
          </g>
        ))}
        {positions.map((n, i) => (
          <g
            key={i}
            transform={"rotate(" + n + ")"}
            onClick={() => select(i)}
            style={{ cursor: "pointer" }}
          >
            <path
              d="M0 -120V-34"
              stroke={selected === i ? "#9d412e" : "#638a71"}
            />
            <g
              transform={
                "translate(0 " + (-110 + (i % 4) * 20) + ") rotate(" + -n + ")"
              }
            >
              <circle r="10" fill={selected === i ? "#9d412e" : "#164c3c"} />
              <text textAnchor="middle" fill="white" y="4" fontSize="11">
                {i + 1}
              </text>
            </g>
          </g>
        ))}
      </svg>
      <FormSelect
        aria-label="Vị trí thiên thể"
        value={selected}
        onValueChange={(value) => select(+value)}
      >
        {positions.map((_, i) => (
          <SelectItem value={String(i)} key={i}>
            {i + 1}. {western[i + 1]}
          </SelectItem>
        ))}
      </FormSelect>
      <p>
        {western
          .slice(11, -1)
          .filter((line) =>
            line.includes(western[selected + 1].split(" · ")[0]),
          )
          .join(" • ") || "Chưa tìm thấy góc chính trong phạm vi 4°."}
      </p>
    </>
  );
}
