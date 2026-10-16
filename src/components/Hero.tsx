import { ArrowRight, CircuitBoard, Cpu } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { HardwareVisualizer } from "./HardwareVisualizer";
import { PROJECT } from "@/content/sections";
import { stateHex, stateLabel } from "@/lib/presentation";
import { Badge } from "./ui";
import { cn } from "@/utils/cn";

export function Hero() {
  const { state } = useSimulation();
  const s = state.decision.state;
  const hex = stateHex(s);

  const activity = {
    tempActive: state.decision.tempStatus !== "normal",
    smokeActive: state.decision.smokeStatus !== "normal",
    fireActive: state.decision.state === "FIRE",
    commsActive: state.iot.connected,
  };

  return (
    <section id="overview" className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="grid-floor pointer-events-none absolute inset-0 opacity-70" />
      <div className="vignette pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-8">
        {/* Left: copy */}
        <div className="rise-in">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-9 items-center gap-2 rounded-lg border border-signal/40 bg-signal/10 px-3 text-signal">
              <Cpu className="h-4 w-4" />
              <span className="text-sm font-bold tracking-[0.25em]">{PROJECT.name}</span>
            </span>
            <span className="chip !border-cloud/40 !text-cloud">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-cloud blink" />
              SIMULATION
            </span>
          </div>

          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-silver uppercase sm:text-5xl lg:text-6xl lg:leading-[1.02]">
            Detect early.
            <br />
            <span className="bg-gradient-to-r from-signal via-controller to-cloud bg-clip-text text-transparent">
              Respond intelligently.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-steel sm:text-lg">
            An STM32-powered fire detection concept combining environmental sensing, embedded
            decision-making and connected alerts. Explore the architecture, drive a live simulation
            and inspect the sensor-to-alert pipeline.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#simulation"
              className="group inline-flex items-center gap-2 rounded-xl border border-signal/50 bg-signal/10 px-5 py-3 text-sm font-semibold text-signal transition-all hover:bg-signal/20 hover:shadow-[0_0_30px_-6px_rgba(34,211,238,0.7)]"
            >
              Launch Live Simulation
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 rounded-xl border border-line2 px-5 py-3 text-sm font-semibold text-steel transition-colors hover:border-controller/50 hover:text-silver"
            >
              <CircuitBoard className="h-4 w-4" />
              Explore the Architecture
            </a>
          </div>

          {/* Live telemetry strip */}
          <div className="panel mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                {(s === "FIRE" || s === "WARNING") && (
                  <span className="pulse-ring absolute inset-0 rounded-full" style={{ borderColor: hex }} />
                )}
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: hex }} />
              </span>
              <span className="text-[0.65rem] tracking-[0.2em] text-steel uppercase">Live status</span>
              <span className="mono text-sm font-bold" style={{ color: hex }}>
                {stateLabel(s)}
              </span>
            </div>
            <Telemetry label="Temperature" value={`${state.sensors.temperature.toFixed(1)} °C`} />
            <Telemetry label="Smoke / gas" value={`${state.sensors.smoke.toFixed(1)} %`} />
            <Badge tone="neutral">Illustrative hardware</Badge>
          </div>
        </div>

        {/* Right: hardware illustration */}
        <div className="rise-in relative" style={{ animationDelay: "120ms" }}>
          <div className="panel relative overflow-hidden p-3 sm:p-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[0.65rem] tracking-[0.2em] text-steel uppercase">
                Digital twin · illustrative
              </span>
              <span className="mono text-[0.65rem] text-steel">{state.iot.deviceId}</span>
            </div>
            <HardwareVisualizer
              state={s}
              outputs={state.outputs}
              activity={activity}
              className={cn("w-full")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Telemetry({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[0.6rem] tracking-[0.16em] text-steel uppercase">{label}</span>
      <span className="mono text-sm font-semibold text-silver">{value}</span>
    </div>
  );
}
