import { useEffect, useRef, useState } from "react";
import { Cpu, FileCode2, ListTree, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Badge, Panel, PanelTitle, Section, SectionHeader, SimNotice } from "./ui";
import { cn } from "@/utils/cn";
import { stateHex, stateLabel } from "@/lib/presentation";

const STEPS: { t: string; d: string; phase: "init" | "loop" }[] = [
  { t: "System initialization", d: "Configure the clock tree and initialize the STM32 HAL.", phase: "init" },
  { t: "GPIO configuration", d: "Set the status-LED and buzzer pins as outputs.", phase: "init" },
  { t: "ADC configuration", d: "Enable and configure the ADC channels used by both sensors.", phase: "init" },
  { t: "Sensor initialization", d: "Stabilize and baseline the temperature and smoke/gas inputs.", phase: "init" },
  { t: "Alert output initialization", d: "Drive the LEDs and buzzer to the safe NORMAL state.", phase: "init" },
  { t: "Optional IoT initialization", d: "Bring up the communication module if one is fitted.", phase: "init" },
  { t: "Read sensor values", d: "Sample both ADC channels to obtain raw readings.", phase: "loop" },
  { t: "Process sensor data", d: "Convert raw counts into temperature (°C) and smoke/gas (%).", phase: "loop" },
  { t: "Apply fire-detection rules", d: "Compare against thresholds to classify NORMAL / WARNING / FIRE.", phase: "loop" },
  { t: "Update buzzer and LEDs", d: "Drive the outputs to match the classified state.", phase: "loop" },
  { t: "Send notification if required", d: "On FIRE, dispatch an optional simulated remote alert.", phase: "loop" },
  { t: "Repeat continuously", d: "Loop back — the superloop runs forever.", phase: "loop" },
];

const PSEUDOCODE = `// ILLUSTRATIVE pseudocode — mirrors this website's simulation logic.
// This is NOT the project's compiled firmware.

void fire_monitor(void) {
  SystemClock_Config();
  HAL_Init();
  gpio_init();              // LEDs + buzzer as outputs
  adc_init();               // sensor ADC channels
  sensors_init();           // baseline / warm-up
  alerts_init();            // safe NORMAL state
  iot_init();               // optional comms module

  for (;;) {                // superloop
    float temp  = read_temperature();   // ADC -> degC
    float smoke = read_smoke();         // ADC -> %

    fire_state_t s = classify(temp, smoke);

    update_outputs(s);      // LEDs + buzzer
    if (s == FIRE && iot_connected())
      send_notification(s); // optional, simulated

    delay(SAMPLE_PERIOD_MS);
  }
}

fire_state_t classify(float t, float gas) {
  if (t >= T_CRIT || gas >= G_CRIT) return FIRE;
  if (t >= T_WARN || gas >= G_WARN) return WARNING;
  return NORMAL;
}`;

export function FirmwareExplorer() {
  const { state, api } = useSimulation();
  const [cursor, setCursor] = useState(8);
  const [auto, setAuto] = useState(true);
  const [playing, setPlaying] = useState(false);
  const playTimer = useRef<number | undefined>(undefined);

  // Live-follow: highlight the current superloop step while simulating.
  useEffect(() => {
    if (auto && state.running) {
      setCursor(state.tickCount % STEPS.length);
    }
  }, [auto, state.running, state.tickCount]);

  // Independent step-through play loop.
  useEffect(() => {
    if (!playing) return;
    playTimer.current = window.setInterval(() => {
      setAuto(false);
      setCursor((c) => (c + 1) % STEPS.length);
    }, 750);
    return () => window.clearInterval(playTimer.current);
  }, [playing]);

  useEffect(() => () => window.clearInterval(playTimer.current), []);

  const active = STEPS[cursor];

  return (
    <Section id="firmware">
      <SectionHeader
        index="05"
        eyebrow="Firmware & Algorithm"
        title="The embedded decision logic, step by step"
        description="The firmware runs a one-time setup then an infinite superloop. Follow the current step live, step through it manually, and inspect the classification rule and illustrative C pseudocode."
      />

      <div className="mb-6">
        <SimNotice>
          The pseudocode is <strong className="text-signal">illustrative</strong> and mirrors the
          simulation's classification logic. It is not the project's compiled firmware.
        </SimNotice>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Execution flow */}
        <Panel>
          <PanelTitle
            icon={<Cpu className="h-4 w-4" />}
            title="Execution flow"
            right={
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying((p) => !p);
                    setAuto(false);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition-colors",
                    playing ? "border-warn/40 text-warn" : "border-line2 text-steel hover:text-signal",
                  )}
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuto(false);
                    setCursor((c) => (c + 1) % STEPS.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-line2 px-2.5 py-1 text-xs text-steel transition-colors hover:text-signal"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  Step
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuto(true);
                    setPlaying(false);
                    setCursor(state.tickCount % STEPS.length);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-line2 px-2.5 py-1 text-xs text-steel transition-colors hover:text-signal"
                  title="Follow the live simulation superloop"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Follow sim
                </button>
              </div>
            }
          />

          <div className="mb-3 flex items-center gap-2 text-xs text-steel">
            <span className={cn("inline-block h-2 w-2 rounded-full", auto && state.running ? "bg-ok blink" : "bg-steel")} />
            {auto ? (state.running ? "Following live simulation" : "Follow mode — press Start in the lab") : "Manual step-through"}
          </div>

          <ol className="relative space-y-1 border-l border-line pl-4">
            {STEPS.map((s, i) => {
              const isActive = i === cursor;
              return (
                <li key={s.t}>
                  <button
                    type="button"
                    onClick={() => {
                      setAuto(false);
                      setPlaying(false);
                      setCursor(i);
                    }}
                    className={cn(
                      "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all",
                      isActive ? "bg-signal/10 ring-1 ring-signal/40" : "hover:bg-navy/60",
                    )}
                  >
                    <span
                      className={cn(
                        "mono flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[0.7rem] font-bold",
                        isActive ? "bg-signal text-ink" : "bg-navy2 text-steel",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm font-medium", isActive ? "text-signal" : "text-silver")}>
                        {s.t}
                      </span>
                    </span>
                    <Badge tone={s.phase === "init" ? "neutral" : "signal"}>
                      {s.phase === "init" ? "setup" : "loop"}
                    </Badge>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 rounded-xl border border-line bg-navy/50 p-4">
            <p className="mb-1 text-[0.6rem] tracking-[0.15em] text-signal uppercase">
              Step {cursor + 1} — {active.phase === "init" ? "one-time setup" : "superloop"}
            </p>
            <p className="text-sm text-silver">{active.d}</p>
          </div>
        </Panel>

        {/* Decision tree + pseudocode */}
        <div className="space-y-6">
          <Panel>
            <PanelTitle icon={<ListTree className="h-4 w-4" />} title="Decision tree" />
            <div className="space-y-2">
              <TreeNode
                cond="temperature ≥ critical  OR  smoke/gas ≥ critical"
                result="FIRE"
                color={stateHex("FIRE")}
                active={state.decision.state === "FIRE"}
              />
              <div className="flex items-center gap-2 pl-4 text-xs text-steel">
                <span>▼ else</span>
              </div>
              <TreeNode
                cond="temperature ≥ warning  OR  smoke/gas ≥ warning"
                result="WARNING"
                color={stateHex("WARNING")}
                active={state.decision.state === "WARNING"}
              />
              <div className="flex items-center gap-2 pl-4 text-xs text-steel">
                <span>▼ else</span>
              </div>
              <TreeNode
                cond="all inputs within normal limits"
                result="NORMAL"
                color={stateHex("NORMAL")}
                active={state.decision.state === "NORMAL"}
              />
            </div>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-steel">
              Under the <strong className="text-controller">combined-critical</strong> policy, FIRE
              requires <em>both</em> sensors critical; a single critical reading becomes WARNING.
              Current classification:{" "}
              <strong style={{ color: stateHex(state.decision.state) }}>
                {stateLabel(state.decision.state)}
              </strong>
              .
            </p>
          </Panel>

          <Panel>
            <PanelTitle
              icon={<FileCode2 className="h-4 w-4" />}
              title="Firmware (illustrative C)"
              right={
                <button
                  type="button"
                  onClick={() => api.step()}
                  className="inline-flex items-center gap-1 rounded-lg border border-line2 px-2.5 py-1 text-xs text-steel transition-colors hover:text-signal"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  Step sim
                </button>
              }
            />
            <pre className="mono max-h-96 overflow-auto rounded-xl border border-line bg-ink p-4 text-[0.72rem] leading-relaxed text-silver/90">
              <code>{PSEUDOCODE}</code>
            </pre>
            <p className="mt-2 text-[0.7rem] leading-relaxed text-steel">
              The <span className="mono text-signal">classify()</span> rule above is exactly the
              deterministic function that drives the live simulation and the decision trace.
            </p>
          </Panel>
        </div>
      </div>
    </Section>
  );
}

function TreeNode({
  cond,
  result,
  color,
  active,
}: {
  cond: string;
  result: string;
  color: string;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-all",
        active ? "ring-1" : "opacity-70",
      )}
      style={{
        borderColor: active ? color : "var(--color-line)",
        boxShadow: active ? `0 0 20px -8px ${color}` : "none",
        // @ts-expect-error css var
        "--tw-ring-color": active ? color : undefined,
      }}
    >
      <span className="mono text-xs text-steel">{cond}</span>
      <span className="mono shrink-0 text-sm font-bold" style={{ color }}>
        {result}
      </span>
    </div>
  );
}
