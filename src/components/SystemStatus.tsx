import { useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  BellRing,
  Check,
  Flame,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import {
  buzzerLabel,
  formatSimTime,
  notifLabel,
  stateHex,
  stateLabel,
} from "@/lib/presentation";
import { cn } from "@/utils/cn";

export function SystemStatus() {
  const { state, api } = useSimulation();
  const s = state.decision.state;
  const [flash, setFlash] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function onReset() {
    api.reset();
    setFlash(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(false), 2200);
  }

  const StateIcon = s === "FIRE" ? Flame : s === "WARNING" ? TriangleAlert : ShieldCheck;
  const BuzzerIcon =
    state.outputs.buzzer === "OFF" ? BellOff : state.outputs.buzzer === "INTERMITTENT" ? Bell : BellRing;
  const activeLed = state.outputs.led.red ? "red" : state.outputs.led.amber ? "amber" : "green";
  const hex = stateHex(s);

  return (
    <div
      className={cn(
        "panel relative overflow-hidden",
        s === "FIRE" && "glow-alert",
        s === "WARNING" && "glow-warn",
        s === "NORMAL" && "glow-ok",
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ background: `radial-gradient(120% 140% at 0% 50%, ${hex}, transparent 60%)` }}
      />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            {(s === "FIRE" || s === "WARNING") && (
              <span
                className="pulse-ring absolute inset-0 rounded-2xl border-2"
                style={{ borderColor: hex }}
              />
            )}
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl border"
              style={{ borderColor: hex, background: `${hex}1a`, color: hex }}
            >
              <StateIcon className="h-7 w-7" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[0.65rem] tracking-[0.3em] text-steel uppercase">
                System status
              </span>
              <span className="chip !border-cloud/40 !text-cloud">SIMULATION</span>
            </div>
            <h2
              className="mono text-4xl font-extrabold tracking-tight md:text-5xl"
              style={{ color: hex }}
            >
              {stateLabel(s)}
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-steel">
              {state.decision.reason}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:items-end">
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4 lg:grid-cols-2">
            <Mini label="Temp" value={`${state.sensors.temperature.toFixed(1)} °C`} />
            <Mini label="Smoke" value={`${state.sensors.smoke.toFixed(1)} %`} />
            <Mini
              label="LED"
              value={activeLed.toUpperCase()}
              tone={activeLed === "red" ? "text-alert" : activeLed === "amber" ? "text-warn" : "text-ok"}
            />
            <Mini
              label="Buzzer"
              value={buzzerLabel(state.outputs.buzzer)}
              tone={state.outputs.buzzer === "CONTINUOUS" ? "text-alert" : state.outputs.buzzer === "INTERMITTENT" ? "text-warn" : "text-steel"}
              icon={<BuzzerIcon className="h-3.5 w-3.5" />}
            />
            <Mini
              label="IoT"
              value={state.iot.connected ? notifLabel(state.outputs.iotNotification) : "OFFLINE"}
              tone={state.outputs.iotNotification === "SENT" ? "text-cloud" : "text-steel"}
              icon={state.iot.connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            />
            <Mini label="Elapsed" value={formatSimTime(state.simTime)} />
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-lg border border-alert/40 bg-alert/10 px-4 py-2.5 text-sm font-semibold text-alert transition-all hover:bg-alert/20 hover:shadow-[0_0_24px_-6px_rgba(255,77,77,0.6)]"
          >
            <RotateCcw className="h-4 w-4" />
            Emergency reset
          </button>
        </div>
      </div>

      {flash && (
        <div className="rise-in absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-ok/40 bg-ok/15 px-4 py-1.5 text-xs font-medium text-ok">
          <Check className="h-3.5 w-3.5" />
          Simulation reset to initial state
        </div>
      )}
    </div>
  );
}

function Mini({
  label,
  value,
  tone = "text-silver",
  icon,
}: {
  label: string;
  value: string;
  tone?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[0.6rem] tracking-[0.18em] text-steel uppercase">{label}</span>
      <span className={cn("mono flex items-center gap-1 text-sm font-semibold", tone)}>
        {icon}
        {value}
      </span>
    </div>
  );
}
