import type { LevelStatus } from "@/simulation/types";
import { levelHex } from "@/lib/presentation";

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const START = 135;
const SWEEP = 270;

export interface SensorGaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  warn: number;
  crit: number;
  unit: string;
  status: LevelStatus;
  trend: "up" | "down" | "flat";
}

/** Instrument-style 270° gauge with normal / warning / critical zones. */
export function SensorGauge({
  label,
  value,
  min,
  max,
  warn,
  crit,
  unit,
  status,
  trend,
}: SensorGaugeProps) {
  const cx = 90;
  const cy = 102;
  const r = 66;
  const frac = (v: number) => (v - min) / (max - min);
  const aWarn = START + frac(warn) * SWEEP;
  const aCrit = START + frac(crit) * SWEEP;
  const aVal = START + Math.min(1, Math.max(0, frac(value))) * SWEEP;

  const [nx, ny] = polar(cx, cy, r - 12, aVal);
  const color = levelHex(status);

  return (
    <svg viewBox="0 0 180 132" className="h-auto w-full" role="img" aria-label={`${label} gauge`}>
      {/* zone arcs */}
      <path d={arcPath(cx, cy, r, START, aWarn)} fill="none" stroke="#22354f" strokeWidth="9" strokeLinecap="round" />
      <path d={arcPath(cx, cy, r, aWarn, aCrit)} fill="none" stroke="#7a5a1c" strokeWidth="9" />
      <path d={arcPath(cx, cy, r, aCrit, START + SWEEP)} fill="none" stroke="#7a2626" strokeWidth="9" strokeLinecap="round" />
      {/* active fill up to value */}
      <path
        d={arcPath(cx, cy, r, START, Math.max(aVal, START + 0.01))}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.95"
        style={{ transition: "all 120ms linear" }}
      />
      {/* threshold ticks */}
      {[
        { a: aWarn, c: "#f5a524" },
        { a: aCrit, c: "#ff4d4d" },
      ].map((t) => {
        const [x0, y0] = polar(cx, cy, r - 8, t.a);
        const [x1, y1] = polar(cx, cy, r + 8, t.a);
        return <line key={t.a} x1={x0} y1={y0} x2={x1} y2={y1} stroke={t.c} strokeWidth="1.5" />;
      })}
      {/* needle */}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="2.4" strokeLinecap="round" style={{ transition: "all 140ms linear" }} />
      <circle cx={cx} cy={cy} r="6" fill="#0b1424" stroke={color} strokeWidth="2" />

      {/* readout */}
      <text x={cx} y={cy - 16} fill="#d3dced" fontSize="24" fontWeight="700" textAnchor="middle" className="mono">
        {value.toFixed(1)}
      </text>
      <text x={cx} y={cy - 3} fill="#8ea0bd" fontSize="9" textAnchor="middle" letterSpacing="1">
        {unit} · {label.toUpperCase()}
      </text>
      <text x={cx} y={cy + 30} fill={color} fontSize="10" textAnchor="middle" letterSpacing="1" fontWeight="600">
        {status.toUpperCase()} {trend === "up" ? "▲" : trend === "down" ? "▼" : "—"}
      </text>
    </svg>
  );
}
