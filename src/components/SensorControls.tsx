import { useMemo } from "react";
import {
  Gauge as GaugeIcon,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  StepForward,
  Thermometer,
  Wind,
} from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { PRESETS } from "@/simulation/presets";
import { DEFAULT_THRESHOLDS, SMOKE_RANGE, TEMP_RANGE } from "@/simulation/config";
import type { LevelStatus } from "@/simulation/types";
import { SensorGauge } from "./SensorGauge";
import { Badge, Disclosure, Hint, Panel, PanelTitle, Toggle } from "./ui";
import { cn } from "@/utils/cn";
import { formatSimTime, levelLabel, levelText } from "@/lib/presentation";

type Trend = "up" | "down" | "flat";
type Channel = "temperature" | "smoke";

function useTrend(key: Channel): Trend {
  const { state } = useSimulation();
  return useMemo(() => {
    const h = state.history;
    if (h.length < 2) return "flat";
    const d = h[h.length - 1][key] - h[h.length - 2][key];
    if (d > 0.2) return "up";
    if (d < -0.2) return "down";
    return "flat";
  }, [state.history, key]);
}

interface SliderControlProps {
  channel: Channel;
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  status: LevelStatus;
  trend: Trend;
  gauge: React.ReactNode;
}

function SliderControl({
  channel,
  label,
  icon,
  value,
  min,
  max,
  step,
  unit,
  status,
  trend,
  gauge,
}: SliderControlProps) {
  const { api } = useSimulation();
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="rounded-xl border border-line bg-navy/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-silver">
          <span className="text-signal">{icon}</span>
          {label}
        </div>
        <Badge tone={status === "critical" ? "alert" : status === "warning" ? "warn" : "ok"}>
          {levelLabel(status)}
        </Badge>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-32 shrink-0">{gauge}</div>
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-baseline gap-2">
            <span className={cn("mono text-2xl font-bold", levelText(status))}>
              {value.toFixed(1)}
            </span>
            <span className="text-xs text-steel">{unit}</span>
            <span className="ml-auto text-xs text-steel">
              {trend === "up" ? "▲ rising" : trend === "down" ? "▼ falling" : "— steady"}
            </span>
          </div>

          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => api.setSensor(channel, parseFloat(e.target.value))}
            aria-label={`${label} level`}
            className="mb-1"
            style={{
              background: `linear-gradient(to right, var(--color-signal) ${pct}%, var(--color-line2) ${pct}%)`,
            }}
          />
          <div className="mono flex justify-between text-[0.6rem] text-steel">
            <span>
              {min}
              {unit}
            </span>
            <span>
              {max}
              {unit}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              aria-label={`Decrease ${label}`}
              onClick={() => api.setSensor(channel, value - step)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line2 text-steel transition-colors hover:border-signal/50 hover:text-signal"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              value={value}
              min={min}
              max={max}
              step={step}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                if (!Number.isNaN(n)) api.setSensor(channel, n);
              }}
              aria-label={`${label} numeric value`}
              className="mono w-full rounded-lg border border-line2 bg-navy px-3 py-1.5 text-center text-sm text-silver focus:border-signal/60 focus:outline-none"
            />
            <button
              type="button"
              aria-label={`Increase ${label}`}
              onClick={() => api.setSensor(channel, value + step)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line2 text-steel transition-colors hover:border-signal/50 hover:text-signal"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SensorControls() {
  const { state, api } = useSimulation();
  const { sensors, thresholds, decision } = state;
  const tempTrend = useTrend("temperature");
  const smokeTrend = useTrend("smoke");

  return (
    <div className="space-y-4">
      <Panel>
        <PanelTitle
          icon={<GaugeIcon className="h-4 w-4" />}
          title="Environment controls"
          hint="Manual mode sets readings directly. Presets drive the simulation toward a target over time."
          right={<span className="mono text-xs text-steel">t {formatSimTime(state.simTime)}</span>}
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => api.setRunning(!state.running)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all",
              state.running
                ? "border border-warn/40 bg-warn/10 text-warn hover:bg-warn/20"
                : "border border-ok/40 bg-ok/10 text-ok hover:bg-ok/20",
            )}
          >
            {state.running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {state.running ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => api.step()}
            className="inline-flex items-center gap-2 rounded-lg border border-line2 px-3.5 py-2 text-sm font-medium text-steel transition-colors hover:border-signal/50 hover:text-signal"
          >
            <StepForward className="h-4 w-4" />
            Step
          </button>
          <span className="ml-auto flex items-center gap-2">
            <span className={cn("inline-block h-2 w-2 rounded-full", state.running ? "bg-ok blink" : "bg-steel")} />
            <span className="mono text-xs text-steel">
              {state.mode === "PRESET" ? "PRESET" : "MANUAL"}
            </span>
          </span>
        </div>

        <div className="space-y-3">
          <SliderControl
            channel="temperature"
            label="Temperature"
            icon={<Thermometer className="h-4 w-4" />}
            value={sensors.temperature}
            min={TEMP_RANGE.min}
            max={TEMP_RANGE.max}
            step={1}
            unit="°C"
            status={decision.tempStatus}
            trend={tempTrend}
            gauge={
              <SensorGauge
                label="Temp"
                value={sensors.temperature}
                min={TEMP_RANGE.min}
                max={TEMP_RANGE.max}
                warn={thresholds.tempWarning}
                crit={thresholds.tempCritical}
                unit="°C"
                status={decision.tempStatus}
                trend={tempTrend}
              />
            }
          />
          <SliderControl
            channel="smoke"
            label="Smoke / Gas"
            icon={<Wind className="h-4 w-4" />}
            value={sensors.smoke}
            min={SMOKE_RANGE.min}
            max={SMOKE_RANGE.max}
            step={1}
            unit="%"
            status={decision.smokeStatus}
            trend={smokeTrend}
            gauge={
              <SensorGauge
                label="Smoke"
                value={sensors.smoke}
                min={SMOKE_RANGE.min}
                max={SMOKE_RANGE.max}
                warn={thresholds.smokeWarning}
                crit={thresholds.smokeCritical}
                unit="%"
                status={decision.smokeStatus}
                trend={smokeTrend}
              />
            }
          />
        </div>
      </Panel>

      <Panel>
        <PanelTitle
          icon={<SlidersHorizontal className="h-4 w-4" />}
          title="Preset scenarios"
          hint="One-click environmental conditions consistent with the demonstration thresholds."
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => api.applyPreset(p.id)}
              title={p.blurb}
              className={cn(
                "rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all",
                state.activePresetId === p.id
                  ? "border-signal/60 bg-signal/10 text-signal"
                  : "border-line2 text-steel hover:border-signal/40 hover:text-silver",
              )}
            >
              <span
                className={cn(
                  "mb-1 block text-[0.6rem] tracking-[0.15em]",
                  p.tag === "CRITICAL"
                    ? "text-alert"
                    : p.tag === "WATCH"
                      ? "text-warn"
                      : p.tag === "RECOVERY"
                        ? "text-signal"
                        : "text-ok",
                )}
              >
                {p.tag}
              </span>
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => api.setSensor("temperature", sensors.temperature)}
            title="Switch to manual control and set the readings yourself."
            className={cn(
              "rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all",
              state.mode === "MANUAL"
                ? "border-signal/60 bg-signal/10 text-signal"
                : "border-line2 text-steel hover:border-signal/40 hover:text-silver",
            )}
          >
            <span className="mb-1 block text-[0.6rem] tracking-[0.15em] text-cloud">CUSTOM</span>
            Manual
          </button>
        </div>
      </Panel>

      <Disclosure
        title={
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-signal" /> Demonstration thresholds &amp; policy
          </span>
        }
      >
        <div className="space-y-4 pt-1">
          <p className="text-xs leading-relaxed text-steel">
            These illustrative thresholds drive the decision engine. They are{" "}
            <strong className="text-warn">NOT calibrated for real-world fire safety</strong>.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <ThresholdField label="Temp warning" unit="°C" value={thresholds.tempWarning} onChange={(v) => api.setThreshold("tempWarning", v)} />
            <ThresholdField label="Temp critical" unit="°C" value={thresholds.tempCritical} onChange={(v) => api.setThreshold("tempCritical", v)} />
            <ThresholdField label="Smoke warning" unit="%" value={thresholds.smokeWarning} onChange={(v) => api.setThreshold("smokeWarning", v)} />
            <ThresholdField label="Smoke critical" unit="%" value={thresholds.smokeCritical} onChange={(v) => api.setThreshold("smokeCritical", v)} />
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-sm text-silver">
              Fire decision policy{" "}
              <Hint text="Either-critical: any single critical sensor declares FIRE. Combined-critical: FIRE requires both sensors critical (fewer false alarms, slower to react)." />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["EITHER_CRITICAL", "Either-critical"],
                  ["BOTH_CRITICAL", "Combined-critical"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => api.setPolicy(val)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-xs font-medium transition-all",
                    state.policy === val
                      ? "border-controller/60 bg-controller/10 text-controller"
                      : "border-line2 text-steel hover:border-controller/40",
                  )}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-line pt-3">
            <Toggle checked={state.warningBuzzer} onChange={api.toggleWarningBuzzer} label="Warning buzzer indication" hint="Intermittent buzzer during WARNING states." />
            <Toggle checked={state.soundEnabled} onChange={api.toggleSound} label="Alert tones" tone="cloud" hint="Opt-in audible tone on FIRE. Never autoplayed before you enable it." />
          </div>

          <button
            type="button"
            onClick={() => {
              (Object.keys(DEFAULT_THRESHOLDS) as (keyof typeof DEFAULT_THRESHOLDS)[]).forEach((k) =>
                api.setThreshold(k, DEFAULT_THRESHOLDS[k]),
              );
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-line2 px-3 py-2 text-xs font-medium text-steel transition-colors hover:border-signal/50 hover:text-signal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore default thresholds
          </button>
        </div>
      </Disclosure>
    </div>
  );
}

function ThresholdField({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.65rem] tracking-[0.15em] text-steel uppercase">
        {label} ({unit})
      </span>
      <input
        type="number"
        value={value}
        onChange={(e) => {
          const n = parseFloat(e.target.value);
          if (!Number.isNaN(n)) onChange(n);
        }}
        className="mono w-full rounded-lg border border-line2 bg-navy px-3 py-1.5 text-sm text-silver focus:border-signal/60 focus:outline-none"
      />
    </label>
  );
}
