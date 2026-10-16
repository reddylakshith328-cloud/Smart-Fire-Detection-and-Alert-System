import { Activity, Pause, Trash2 } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Panel, PanelTitle } from "./ui";
import { cn } from "@/utils/cn";

const W = 720;
const PADL = 46;
const PADR = 16;
const T_TOP = 18;
const T_BOT = 132;
const S_TOP = 172;
const S_BOT = 286;

const TEMP_COLOR = "#22d3ee";
const SMOKE_COLOR = "#7c9cff";

export function TelemetryChart() {
  const { state, api } = useSimulation();
  const data = state.history;
  const n = data.length;
  const th = state.thresholds;

  const plotW = W - PADL - PADR;
  const xFor = (i: number) => (n <= 1 ? PADL + plotW / 2 : PADL + (i / (n - 1)) * plotW);
  const tempY = (v: number) => T_BOT - (v / 120) * (T_BOT - T_TOP);
  const smokeY = (v: number) => S_BOT - (v / 100) * (S_BOT - S_TOP);

  const tempLine = data.map((d, i) => `${xFor(i).toFixed(1)},${tempY(d.temperature).toFixed(1)}`).join(" ");
  const smokeLine = data.map((d, i) => `${xFor(i).toFixed(1)},${smokeY(d.smoke).toFixed(1)}`).join(" ");

  const last = data[n - 1];

  return (
    <Panel>
      <PanelTitle
        icon={<Activity className="h-4 w-4" />}
        title="Live telemetry"
        hint="Time-series of the simulated sensor inputs against the configured thresholds. Illustrative scales, not sensor specifications."
        right={
          <div className="flex items-center gap-2">
            {!state.running && (
              <span className="mono inline-flex items-center gap-1 rounded-md border border-warn/40 bg-warn/10 px-2 py-0.5 text-[0.65rem] text-warn">
                <Pause className="h-3 w-3" /> PAUSED
              </span>
            )}
            <button
              type="button"
              onClick={() => api.clearHistory()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line2 px-2.5 py-1 text-xs text-steel transition-colors hover:border-signal/50 hover:text-signal"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        }
      />

      {/* Legend */}
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-steel">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5" style={{ background: TEMP_COLOR }} />
          Temperature (°C)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5" style={{ background: SMOKE_COLOR }} />
          Smoke / gas (%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-sm bg-warn/30" /> warning
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-3 rounded-sm bg-alert/30" /> critical
        </span>
      </div>

      {n === 0 ? (
        <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-line2 text-sm text-steel">
          <Activity className="mb-2 h-6 w-6 text-line2" />
          No telemetry yet — press <span className="mx-1 font-semibold text-signal">Start</span> or{" "}
          <span className="mx-1 font-semibold text-signal">Step</span> to record samples.
        </div>
      ) : (
        <svg viewBox={`0 0 ${W} 300`} className="h-auto w-full" role="img" aria-label="Telemetry chart">
          {/* Temperature chart */}
          <Band top={T_TOP} bottom={T_BOT} warnY={tempY(th.tempWarning)} critY={tempY(th.tempCritical)} />
          <text x={PADL - 8} y={T_TOP + 4} fill="#8ea0bd" fontSize="9" textAnchor="end">
            120
          </text>
          <text x={PADL - 8} y={tempY(th.tempWarning) + 3} fill="#f5a524" fontSize="9" textAnchor="end">
            {th.tempWarning}
          </text>
          <text x={PADL - 8} y={tempY(th.tempCritical) + 3} fill="#ff4d4d" fontSize="9" textAnchor="end">
            {th.tempCritical}
          </text>
          <text x={PADL - 8} y={T_BOT + 3} fill="#8ea0bd" fontSize="9" textAnchor="end">
            0
          </text>
          <text x={PADL} y={T_TOP - 6} fill={TEMP_COLOR} fontSize="9.5" fontWeight="600">
            TEMPERATURE (°C)
          </text>
          <polyline points={tempLine} fill="none" stroke={TEMP_COLOR} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
          {last && <circle cx={xFor(n - 1)} cy={tempY(last.temperature)} r="3" fill={TEMP_COLOR} />}

          {/* Smoke chart */}
          <Band top={S_TOP} bottom={S_BOT} warnY={smokeY(th.smokeWarning)} critY={smokeY(th.smokeCritical)} />
          <text x={PADL - 8} y={S_TOP + 4} fill="#8ea0bd" fontSize="9" textAnchor="end">
            100
          </text>
          <text x={PADL - 8} y={smokeY(th.smokeWarning) + 3} fill="#f5a524" fontSize="9" textAnchor="end">
            {th.smokeWarning}
          </text>
          <text x={PADL - 8} y={smokeY(th.smokeCritical) + 3} fill="#ff4d4d" fontSize="9" textAnchor="end">
            {th.smokeCritical}
          </text>
          <text x={PADL - 8} y={S_BOT + 3} fill="#8ea0bd" fontSize="9" textAnchor="end">
            0
          </text>
          <text x={PADL} y={S_TOP - 6} fill={SMOKE_COLOR} fontSize="9.5" fontWeight="600">
            SMOKE / GAS (%)
          </text>
          <polyline points={smokeLine} fill="none" stroke={SMOKE_COLOR} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
          {last && <circle cx={xFor(n - 1)} cy={smokeY(last.smoke)} r="3" fill={SMOKE_COLOR} />}

          {/* x-axis baseline + time labels */}
          <line x1={PADL} y1={S_BOT + 14} x2={W - PADR} y2={S_BOT + 14} stroke="var(--color-line)" strokeWidth="1" />
          <text x={PADL} y={S_BOT + 27} fill="#8ea0bd" fontSize="9">
            t {data[0]?.t ?? 0}s
          </text>
          <text x={W - PADR} y={S_BOT + 27} fill="#8ea0bd" fontSize="9" textAnchor="end">
            t {last?.t ?? 0}s
          </text>
        </svg>
      )}

      <p className={cn("mt-1 text-[0.7rem] leading-relaxed text-steel")}>
        History is bounded to the most recent samples. Scales are illustrative and differ from
        any physical sensor specification.
      </p>
    </Panel>
  );
}

function Band({
  top,
  bottom,
  warnY,
  critY,
}: {
  top: number;
  bottom: number;
  warnY: number;
  critY: number;
}) {
  return (
    <g>
      <rect x={PADL} y={warnY} width={W - PADL - PADR} height={bottom - warnY} fill="rgba(53,211,153,0.05)" />
      <rect x={PADL} y={critY} width={W - PADL - PADR} height={warnY - critY} fill="rgba(245,165,36,0.07)" />
      <rect x={PADL} y={top} width={W - PADL - PADR} height={critY - top} fill="rgba(255,77,77,0.08)" />
      <line x1={PADL} y1={warnY} x2={W - PADR} y2={warnY} stroke="#f5a524" strokeWidth="1" strokeDasharray="5 5" opacity="0.6" />
      <line x1={PADL} y1={critY} x2={W - PADR} y2={critY} stroke="#ff4d4d" strokeWidth="1" strokeDasharray="5 5" opacity="0.6" />
    </g>
  );
}
