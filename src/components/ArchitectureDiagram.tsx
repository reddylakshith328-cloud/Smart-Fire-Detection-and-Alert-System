import { useState } from "react";
import { Workflow } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Panel, PanelTitle, Section, SectionHeader, SimNotice, Badge } from "./ui";
import { stateHex, stateLabel } from "@/lib/presentation";
import { cn } from "@/utils/cn";

interface Node {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  dashed?: boolean;
  role: string;
  dynamic?: boolean;
}

const BASE_NODES: Node[] = [
  {
    id: "temp-sensor",
    label: "Temperature Sensor",
    sub: "analog → ADC",
    x: 66, y: 34, w: 200, h: 52,
    color: "#22d3ee",
    role: "Provides an analog temperature signal that the STM32 samples through an ADC input channel.",
  },
  {
    id: "smoke-sensor",
    label: "Smoke / Gas Sensor",
    sub: "analog → ADC",
    x: 294, y: 34, w: 200, h: 52,
    color: "#22d3ee",
    role: "Provides an analog smoke/gas signal sampled by a second ADC input channel.",
  },
  {
    id: "acquisition",
    label: "STM32 Input Acquisition",
    sub: "ADC sampling",
    x: 140, y: 140, w: 280, h: 52,
    color: "#5b9cff",
    role: "The ADC converts each sensor's analog voltage into a digital value the firmware can compare.",
  },
  {
    id: "processing",
    label: "Sensor Data Processing",
    sub: "scaling & conversion",
    x: 140, y: 236, w: 280, h: 52,
    color: "#5b9cff",
    role: "Raw ADC counts are scaled into a temperature (°C) and a normalized smoke/gas (%) value.",
  },
  {
    id: "decision",
    label: "Decision Logic",
    sub: "threshold rules",
    x: 140, y: 332, w: 280, h: 52,
    color: "#5b9cff",
    role: "Deterministic rules compare processed values against warning and critical thresholds to classify NORMAL, WARNING or FIRE.",
  },
  {
    id: "states",
    label: "NORMAL / WARNING / FIRE",
    sub: "classified state",
    x: 120, y: 428, w: 320, h: 58,
    color: "#35d399",
    dynamic: true,
    role: "The classified system state. FIRE takes precedence over WARNING, which takes precedence over NORMAL.",
  },
  {
    id: "local",
    label: "Buzzer + Status LED",
    sub: "mandatory local alert",
    x: 130, y: 540, w: 300, h: 52,
    color: "#ff4d4d",
    role: "Mandatory path: firmware drives the status LEDs and buzzer directly from GPIO. Operates with or without connectivity.",
  },
  {
    id: "iot",
    label: "Optional IoT Alert",
    sub: "remote notification",
    x: 130, y: 636, w: 300, h: 52,
    color: "#a78bfa",
    dashed: true,
    role: "Optional path: when a comms module and connectivity are present, a FIRE event is dispatched as a simulated notification.",
  },
];

export function ArchitectureDiagram() {
  const { state } = useSimulation();
  const [selectedId, setSelectedId] = useState("decision");
  const reduced =
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const stateHexNow = stateHex(state.decision.state);
  const nodes = BASE_NODES.map((n) =>
    n.dynamic ? { ...n, color: stateHexNow, sub: `now: ${stateLabel(state.decision.state)}` } : n,
  );
  const selected = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const VERTICALS: { x: number; y0: number; y1: number; color: string; dashed?: boolean; fast?: boolean }[] = [
    { x: 280, y0: 192, y1: 236, color: "#5b9cff" },
    { x: 280, y0: 288, y1: 332, color: "#5b9cff", fast: state.decision.state !== "NORMAL" },
    { x: 280, y0: 384, y1: 428, color: stateHexNow, fast: state.decision.state === "FIRE" },
    { x: 280, y0: 486, y1: 540, color: "#ff4d4d", fast: state.decision.state === "FIRE" },
    { x: 280, y0: 592, y1: 636, color: "#a78bfa", dashed: true, fast: state.iot.connected && state.decision.state === "FIRE" },
  ];

  return (
    <Section id="architecture">
      <SectionHeader
        index="04"
        eyebrow="System Architecture"
        title="From sensor to alert, end to end"
        description="The mandatory local alert path (solid) runs independently of the optional communication layer (dashed). Click any block to inspect its role. The state block reflects the live simulation."
      />

      <div className="mb-6">
        <SimNotice>
          Signal packets are an <strong className="text-signal">illustrative animation</strong> of
          data flow, not measured electrical activity.
        </SimNotice>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel>
            <PanelTitle icon={<Workflow className="h-4 w-4" />} title="Data-flow pipeline" />
            <svg viewBox="0 0 560 700" className="h-auto w-full" role="img" aria-label="System architecture diagram">
              <defs>
                {["#22d3ee", "#5b9cff", "#35d399", "#f5a524", "#ff4d4d", "#a78bfa"].map((c) => (
                  <marker key={c} id={`arch-${c.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M0,0 L10,5 L0,10 z" fill={c} />
                  </marker>
                ))}
              </defs>

              {/* merge connectors (sensors → acquisition) */}
              <path d="M166 86 C 166 116, 200 118, 206 140" fill="none" stroke="#22d3ee" strokeWidth="1.6" markerEnd="url(#arch-22d3ee)" className="flow-line" opacity={state.decision.tempStatus !== "normal" ? 1 : 0.6} />
              <path d="M394 86 C 394 116, 360 118, 354 140" fill="none" stroke="#22d3ee" strokeWidth="1.6" markerEnd="url(#arch-22d3ee)" className="flow-line" opacity={state.decision.smokeStatus !== "normal" ? 1 : 0.6} />

              {/* vertical spine */}
              {VERTICALS.map((v, i) => (
                <g key={i}>
                  <line
                    x1={v.x} y1={v.y0} x2={v.x} y2={v.y1}
                    stroke={v.color}
                    strokeWidth={v.fast ? 2.2 : 1.5}
                    strokeDasharray={v.dashed ? "7 6" : undefined}
                    markerEnd={`url(#arch-${v.color.slice(1)})`}
                    className={cn(v.fast ? "flow-line-fast" : "flow-line-slow")}
                    opacity={v.dashed && !state.iot.connected ? 0.35 : v.fast ? 1 : 0.7}
                  />
                  {!reduced && (
                    <circle r="3" fill={v.color} opacity="0.9">
                      <animate attributeName="cy" from={v.y0 + 4} to={v.y1 - 4} dur={v.fast ? "1s" : "2s"} repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              ))}

              {/* nodes */}
              {nodes.map((n) => (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  aria-label={n.label}
                  onClick={() => setSelectedId(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(n.id);
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={n.x} y={n.y} width={n.w} height={n.h} rx="12"
                    fill="#0c1424"
                    stroke={selectedId === n.id ? n.color : "#24344f"}
                    strokeWidth={selectedId === n.id ? 2 : 1}
                    strokeDasharray={n.dashed ? "6 5" : undefined}
                  />
                  <text x={n.x + n.w / 2} y={n.y + 22} fill="#d3dced" fontSize="12.5" fontWeight="700" textAnchor="middle">
                    {n.label}
                  </text>
                  <text x={n.x + n.w / 2} y={n.y + 39} fill={n.color} fontSize="9.5" textAnchor="middle" letterSpacing="0.5">
                    {n.sub}
                  </text>
                </g>
              ))}
            </svg>
          </Panel>
        </div>

        <div className="lg:col-span-2">
          <Panel className="sticky top-20">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-silver">{selected.label}</h3>
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: selected.color }} />
            </div>
            <p className="text-sm leading-relaxed text-silver/90">{selected.role}</p>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between rounded-lg border border-line bg-navy/40 px-3 py-2 text-xs">
                <span className="text-steel">Current classification</span>
                <Badge tone={state.decision.state === "FIRE" ? "alert" : state.decision.state === "WARNING" ? "warn" : "ok"}>
                  {stateLabel(state.decision.state)}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line bg-navy/40 px-3 py-2 text-xs">
                <span className="text-steel">Local alert path</span>
                <span className="font-semibold text-alert">Always active</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-line bg-navy/40 px-3 py-2 text-xs">
                <span className="text-steel">Optional comms path</span>
                <span className={cn("font-semibold", state.iot.connected ? "text-cloud" : "text-steel")}>
                  {state.iot.connected ? "Connected (simulated)" : "Not connected"}
                </span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </Section>
  );
}
