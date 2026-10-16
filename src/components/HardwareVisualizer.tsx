import { useCallback } from "react";
import type { OutputState, SystemState } from "@/simulation/types";
import { cn } from "@/utils/cn";

const C = {
  signal: "#22d3ee",
  controller: "#5b9cff",
  warn: "#f5a524",
  alert: "#ff4d4d",
  ok: "#35d399",
  cloud: "#a78bfa",
  line: "#24344f",
  line2: "#1a2740",
  steel: "#8ea0bd",
  silver: "#d3dced",
  panel: "#0c1424",
  panel2: "#101a2e",
  ink: "#070c16",
};

export interface HardwareActivity {
  tempActive: boolean;
  smokeActive: boolean;
  fireActive: boolean;
  commsActive: boolean;
}

interface Props {
  state: SystemState;
  outputs: OutputState;
  activity: HardwareActivity;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
}

interface Hotspot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

const HOTSPOTS: Hotspot[] = [
  { id: "temp-sensor", x: 52, y: 112, w: 160, h: 100, label: "Temperature sensor module" },
  { id: "smoke-sensor", x: 52, y: 292, w: 160, h: 100, label: "Smoke / gas sensor module" },
  { id: "stm32", x: 332, y: 172, w: 236, h: 196, label: "STM32 development board" },
  { id: "buzzer", x: 682, y: 100, w: 166, h: 92, label: "Buzzer output" },
  { id: "leds", x: 682, y: 198, w: 166, h: 92, label: "Status LEDs" },
  { id: "iot-module", x: 682, y: 314, w: 166, h: 92, label: "Optional IoT / communication module" },
  { id: "power", x: 356, y: 410, w: 190, h: 58, label: "Power supply" },
  { id: "breadboard", x: 40, y: 476, w: 820, h: 34, label: "Breadboard and connecting wires" },
];

export function HardwareVisualizer({
  state,
  outputs,
  activity,
  selectedId,
  onSelect,
  className,
}: Props) {
  const handleKey = useCallback(
    (id: string) => (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelect?.(id);
      }
    },
    [onSelect],
  );

  const outColor =
    state === "FIRE" ? C.alert : state === "WARNING" ? C.warn : C.ok;

  return (
    <svg
      viewBox="0 0 900 520"
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Illustrative hardware visualization of the STM32 fire detection system"
    >
      <defs>
        <filter id="hw-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="hw-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M18 0H0V18" fill="none" stroke={C.line2} strokeWidth="0.5" />
        </pattern>
        <linearGradient id="hw-board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#122336" />
          <stop offset="1" stopColor="#0a1524" />
        </linearGradient>
        <marker id="ar-signal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={C.signal} />
        </marker>
        <marker id="ar-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={outColor} />
        </marker>
        <marker id="ar-cloud" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={C.cloud} />
        </marker>
      </defs>

      {/* faint PCB grid backdrop */}
      <rect x="0" y="0" width="900" height="520" fill="url(#hw-grid)" opacity="0.5" />

      {/* ---------------- Signal paths (behind modules) ---------------- */}
      {/* Temperature sensor → ADC input */}
      <path
        d="M212 162 C 270 162, 288 214, 338 218"
        fill="none"
        stroke={C.signal}
        strokeWidth={activity.tempActive ? 2.4 : 1.4}
        opacity={activity.tempActive ? 1 : 0.5}
        markerEnd="url(#ar-signal)"
        className={activity.tempActive ? "flow-line-fast" : "flow-line-slow"}
      />
      {/* Smoke sensor → ADC input */}
      <path
        d="M212 342 C 272 342, 288 322, 338 320"
        fill="none"
        stroke={C.signal}
        strokeWidth={activity.smokeActive ? 2.4 : 1.4}
        opacity={activity.smokeActive ? 1 : 0.5}
        markerEnd="url(#ar-signal)"
        className={activity.smokeActive ? "flow-line-fast" : "flow-line-slow"}
      />
      {/* Board → buzzer */}
      <path
        d="M562 214 C 620 210, 640 150, 682 146"
        fill="none"
        stroke={outColor}
        strokeWidth={activity.fireActive ? 2.6 : 1.4}
        opacity={activity.fireActive ? 1 : 0.45}
        markerEnd="url(#ar-out)"
        className={activity.fireActive ? "flow-line-fast" : "flow-line-slow"}
      />
      {/* Board → status LEDs */}
      <path
        d="M562 252 C 620 252, 648 246, 682 244"
        fill="none"
        stroke={outColor}
        strokeWidth={state === "FIRE" ? 2.6 : 1.6}
        opacity={state === "FIRE" ? 1 : 0.55}
        markerEnd="url(#ar-out)"
        className={state === "FIRE" ? "flow-line-fast" : "flow-line"}
      />
      {/* Board → IoT module (optional, dashed) */}
      <path
        d="M562 322 C 618 330, 646 360, 682 360"
        fill="none"
        stroke={C.cloud}
        strokeWidth={activity.commsActive ? 2.2 : 1.2}
        strokeDasharray="7 7"
        opacity={activity.commsActive ? 1 : 0.35}
        markerEnd="url(#ar-cloud)"
        className={activity.commsActive ? "flow-line-fast" : "flow-line-slow"}
      />
      {/* Power → board */}
      <path
        d="M451 410 L 451 362"
        fill="none"
        stroke={C.ok}
        strokeWidth="1.4"
        opacity="0.55"
        markerEnd="url(#ar-signal)"
        className="flow-line-slow"
      />

      {/* ---------------- Temperature sensor module ---------------- */}
      <ModuleBox x={52} y={112} w={160} h={100} accent={C.signal} selected={selectedId === "temp-sensor"}>
        <ThermoGlyph x={78} y={138} />
        <text x={120} y={148} fill={C.silver ?? C.steel} fontSize="12" fontWeight="600">
          TEMPERATURE
        </text>
        <text x={120} y={164} fill={C.steel} fontSize="9.5" letterSpacing="0.5">
          SENSOR
        </text>
        <text x={72} y={196} fill={C.signal} fontSize="9" className="mono">
          ANALOG → ADC
        </text>
      </ModuleBox>

      {/* ---------------- Smoke / gas sensor module ---------------- */}
      <ModuleBox x={52} y={292} w={160} h={100} accent={C.signal} selected={selectedId === "smoke-sensor"}>
        <SmokeGlyph x={80} y={316} />
        <text x={120} y={330} fill={C.silver} fontSize="12" fontWeight="600">
          SMOKE / GAS
        </text>
        <text x={120} y={346} fill={C.steel} fontSize="9.5" letterSpacing="0.5">
          SENSOR
        </text>
        <text x={72} y={378} fill={C.signal} fontSize="9" className="mono">
          ANALOG → ADC
        </text>
      </ModuleBox>

      {/* ---------------- STM32 board ---------------- */}
      <ModuleBox x={332} y={172} w={236} h={196} accent={C.controller} selected={selectedId === "stm32"} radius={14}>
        <rect x="332" y="172" width="236" height="196" rx="14" fill="url(#hw-board)" />
        <rect x="332" y="172" width="236" height="196" rx="14" fill="none" stroke={C.controller} strokeWidth="1.2" opacity="0.5" />
        <text x={450} y={196} fill={C.controller} fontSize="11" fontWeight="700" textAnchor="middle" letterSpacing="1.5">
          STM32 DEV BOARD
        </text>
        {/* MCU chip */}
        <rect x="398" y="228" width="104" height="86" rx="6" fill="#0b1a2b" stroke={C.controller} strokeWidth="1" opacity="0.9" />
        <text x="450" y="266" fill={C.controller} fontSize="13" fontWeight="700" textAnchor="middle">
          STM32
        </text>
        <text x="450" y="282" fill={C.steel} fontSize="8.5" textAnchor="middle" letterSpacing="1">
          MCU · HAL
        </text>
        {/* pin ticks */}
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={`pl-${i}`} x={336} y={206 + i * 20} width="8" height="6" rx="1" fill={C.line} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={`pr-${i}`} x={556} y={206 + i * 20} width="8" height="6" rx="1" fill={C.line} />
        ))}
        <text x={352} y={344} fill={C.signal} fontSize="9" letterSpacing="1">
          ADC IN
        </text>
        <text x={498} y={344} fill={outColor} fontSize="9" letterSpacing="1" textAnchor="end">
          GPIO OUT
        </text>
      </ModuleBox>

      {/* ---------------- Buzzer ---------------- */}
      <ModuleBox x={682} y={100} w={166} h={92} accent={state === "FIRE" ? C.alert : C.warn} selected={selectedId === "buzzer"}>
        <BuzzerGlyph x={706} y={122} active={outputs.buzzer} />
        <text x={748} y={132} fill={C.silver} fontSize="12" fontWeight="600">
          BUZZER
        </text>
        <text x={748} y={148} fill={outputs.buzzer === "CONTINUOUS" ? C.alert : outputs.buzzer === "INTERMITTENT" ? C.warn : C.steel} fontSize="9.5" letterSpacing="0.5">
          {outputs.buzzer}
        </text>
        <text x={694} y={178} fill={C.steel} fontSize="9" className="mono">
          GPIO
        </text>
      </ModuleBox>

      {/* ---------------- Status LEDs ---------------- */}
      <ModuleBox x={682} y={198} w={166} h={92} accent={outColor} selected={selectedId === "leds"}>
        <Led cx={712} cy={228} r={9} lit={outputs.led.green} color={C.ok} />
        <Led cx={712} cy={252} r={9} lit={outputs.led.amber} color={C.warn} />
        <Led cx={712} cy={276} r={9} lit={outputs.led.red} color={C.alert} />
        <text x={736} y={232} fill={C.steel} fontSize="9.5">
          NORMAL
        </text>
        <text x={736} y={256} fill={C.steel} fontSize="9.5">
          WARNING
        </text>
        <text x={736} y={280} fill={C.steel} fontSize="9.5">
          FIRE
        </text>
        <text x={694} y={352} fill={C.steel} fontSize="9" className="mono" opacity="0">
          GPIO
        </text>
      </ModuleBox>

      {/* ---------------- IoT module (optional) ---------------- */}
      <ModuleBox x={682} y={314} w={166} h={92} accent={C.cloud} selected={selectedId === "iot-module"} dashed>
        <RadioGlyph x={708} y={336} active={activity.commsActive} />
        <text x={748} y={348} fill={C.silver} fontSize="12" fontWeight="600">
          IoT / COMMS
        </text>
        <text x={748} y={364} fill={C.cloud} fontSize="9" letterSpacing="0.5">
          OPTIONAL
        </text>
        <text x={694} y={392} fill={activity.commsActive ? C.cloud : C.steel} fontSize="9" className="mono">
          {activity.commsActive ? "LINK ACTIVE" : "NOT CONNECTED"}
        </text>
      </ModuleBox>

      {/* ---------------- Power supply ---------------- */}
      <ModuleBox x={356} y={410} w={190} h={58} accent={C.ok} selected={selectedId === "power"}>
        <PowerGlyph x={378} y={428} />
        <text x={412} y={438} fill={C.silver} fontSize="11" fontWeight="600">
          POWER SUPPLY
        </text>
        <text x={412} y={454} fill={C.steel} fontSize="9" className="mono">
          regulated rail
        </text>
      </ModuleBox>

      {/* ---------------- Breadboard bar ---------------- */}
      <ModuleBox x={40} y={476} w={820} h={34} accent={C.steel} selected={selectedId === "breadboard"} radius={8}>
        <rect x="40" y="476" width="820" height="34" rx="8" fill={C.ink} opacity="0.6" />
        <text x={450} y={497} fill={C.steel} fontSize="9.5" textAnchor="middle" letterSpacing="1">
          BREADBOARD &amp; CONNECTING WIRES · illustrative schematic, not measured signals
        </text>
      </ModuleBox>

      {/* ---------------- Interactive hotspots (top layer) ---------------- */}
      {HOTSPOTS.map((h) => (
        <rect
          key={h.id}
          x={h.x}
          y={h.y}
          width={h.w}
          height={h.h}
          rx="10"
          fill="transparent"
          style={{ cursor: onSelect ? "pointer" : "default" }}
          role="button"
          tabIndex={onSelect ? 0 : -1}
          aria-label={h.label}
          onClick={() => onSelect?.(h.id)}
          onKeyDown={handleKey(h.id)}
          className={selectedId === h.id ? "hw-hotspot selected" : "hw-hotspot"}
        />
      ))}

      <style>{`
        .hw-hotspot { outline: none; }
        .hw-hotspot:hover { fill: rgba(34,211,238,0.04); }
        .hw-hotspot.selected { fill: rgba(34,211,238,0.05); }
        .hw-hotspot:focus-visible { fill: rgba(34,211,238,0.07); stroke: ${C.signal}; stroke-width: 1.5; stroke-dasharray: 4 4; }
      `}</style>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Module frame + glyphs                                               */
/* ------------------------------------------------------------------ */

function ModuleBox({
  x,
  y,
  w,
  h,
  accent,
  selected,
  dashed,
  radius = 12,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
  selected?: boolean;
  dashed?: boolean;
  radius?: number;
  children: React.ReactNode;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={radius}
        fill={C.panel}
        stroke={selected ? accent : C.line}
        strokeWidth={selected ? 2 : 1}
        strokeDasharray={dashed ? "6 5" : undefined}
        filter={selected ? "url(#hw-glow)" : undefined}
      />
      {children}
    </g>
  );
}

function ThermoGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="4" y="0" width="7" height="26" rx="3.5" fill="none" stroke={C.signal} strokeWidth="1.4" />
      <circle cx="7.5" cy="30" r="6" fill="none" stroke={C.signal} strokeWidth="1.4" />
      <circle cx="7.5" cy="30" r="2.6" fill={C.signal} />
      <rect x="5.6" y="10" width="3.8" height="18" rx="1.9" fill={C.signal} opacity="0.7" />
    </g>
  );
}

function SmokeGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={C.signal} strokeWidth="1.5" strokeLinecap="round">
      <path d="M2 30 q6 -8 12 0 t12 0" />
      <path d="M2 22 q6 -8 12 0 t12 0" opacity="0.7" />
      <path d="M2 14 q6 -8 12 0 t12 0" opacity="0.45" />
      <circle cx="26" cy="8" r="2.4" opacity="0.6" />
    </g>
  );
}

function BuzzerGlyph({ x, y, active }: { x: number; y: number; active: string }) {
  const color = active === "CONTINUOUS" ? C.alert : active === "INTERMITTENT" ? C.warn : C.steel;
  return (
    <g transform={`translate(${x} ${y})`} filter={active !== "OFF" ? "url(#hw-glow)" : undefined}>
      <circle cx="14" cy="16" r="10" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="14" cy="16" r="3" fill={color} />
      <path d="M14 6 L14 2 M6 10 L3 7 M22 10 L25 7" stroke={color} strokeWidth="1.3" strokeLinecap="round" opacity={active === "OFF" ? 0.3 : 1} />
      {active !== "OFF" && (
        <path d="M26 8 q6 8 0 16" fill="none" stroke={color} strokeWidth="1.2" opacity="0.7" className="flow-line-slow" />
      )}
    </g>
  );
}

function Led({ cx, cy, r, lit, color }: { cx: number; cy: number; r: number; lit: boolean; color: string }) {
  return (
    <g filter={lit ? "url(#hw-glow)" : undefined}>
      <circle cx={cx} cy={cy} r={r} fill={lit ? color : "#132033"} stroke={lit ? color : C.line} strokeWidth="1.2" />
      {lit && <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke={color} strokeWidth="1" opacity="0.4" className="pulse-ring" />}
    </g>
  );
}

function RadioGlyph({ x, y, active }: { x: number; y: number; active: boolean }) {
  const color = active ? C.cloud : C.steel;
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity={active ? 1 : 0.5}>
      <circle cx="12" cy="26" r="2.6" fill={color} stroke="none" />
      <path d="M7 20 a7 7 0 0 1 10 0" className={active ? "flow-line-fast" : ""} />
      <path d="M3 15 a12 12 0 0 1 18 0" opacity="0.7" className={active ? "flow-line-slow" : ""} />
    </g>
  );
}

function PowerGlyph({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={C.ok} strokeWidth="1.4" strokeLinecap="round">
      <path d="M8 2 L8 12" />
      <path d="M3.5 6.5 a7 7 0 1 0 9 0" />
    </g>
  );
}
