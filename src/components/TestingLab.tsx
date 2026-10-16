import {
  Check,
  FlaskConical,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { SCENARIOS, checkScenario, toScenarioResult } from "@/simulation/scenarios";
import type { ScenarioDef } from "@/simulation/scenarios";
import { Badge, Panel, Section, SectionHeader, SimNotice } from "./ui";
import { cn } from "@/utils/cn";

export function TestingLab() {
  const { state, api } = useSimulation();
  const results = state.scenarioResults;
  const executed = Object.keys(results).length;
  const passed = Object.values(results).filter((r) => r.passed).length;

  function run(scenario: ScenarioDef) {
    const check = checkScenario(scenario, state.thresholds, state.policy);
    api.recordScenario(toScenarioResult(check, state.simTime));
    // Reflect the scenario on the live stage. Connectivity is set FIRST so a
    // FIRE transition records the correct (connected / offline) behaviour.
    if (state.iot.connected !== scenario.iotConnected) api.toggleIot();
    api.setSensor("temperature", scenario.inputs.temperature);
    api.setSensor("smoke", scenario.inputs.smoke);
  }

  function runAll() {
    SCENARIOS.forEach((s) => run(s));
  }

  return (
    <Section id="testing">
      <SectionHeader
        index="07"
        eyebrow="Testing & Validation Laboratory"
        title="Planned test cases, executed against the simulation"
        description="Each scenario sets defined inputs and checks the controller's classification and outputs against the documented expectation. Outcomes describe the software simulation only."
      />

      <div className="mb-6">
        <SimNotice>
          Results are <strong className="text-signal">software-simulated</strong>. They do not
          represent completed physical hardware validation, measured detection times or sensor
          accuracy.
        </SimNotice>
      </div>

      {/* Summary */}
      <Panel className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <Stat label="Executed" value={`${executed} / ${SCENARIOS.length}`} />
            <Stat label="Passed" value={`${passed}`} tone="ok" />
            <Stat label="Failed" value={`${executed - passed}`} tone={executed - passed > 0 ? "alert" : undefined} />
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden max-w-xs text-[0.7rem] leading-relaxed text-steel sm:block">
              Assumes the current demonstration thresholds. Restore defaults in the lab for canonical
              results.
            </p>
            <button
              type="button"
              onClick={runAll}
              className="inline-flex items-center gap-2 rounded-lg border border-signal/40 bg-signal/10 px-4 py-2 text-sm font-semibold text-signal transition-all hover:bg-signal/20"
            >
              <RotateCcw className="h-4 w-4" />
              Run all
            </button>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {SCENARIOS.map((s) => {
          const r = results[s.id];
          return (
            <Panel key={s.id} className="flex flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-silver">{s.name}</h3>
                  <p className="mt-0.5 text-xs text-steel">{s.goal}</p>
                </div>
                <button
                  type="button"
                  onClick={() => run(s)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line2 px-3 py-1.5 text-xs font-medium text-steel transition-colors hover:border-signal/50 hover:text-signal"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run
                </button>
              </div>

              <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
                <Chip label="Temp" value={`${s.inputs.temperature} °C`} />
                <Chip label="Smoke" value={`${s.inputs.smoke} %`} />
                <Chip label="IoT" value={s.iotConnected ? "ON" : "OFF"} />
              </div>

              <div className="mb-3 flex items-center gap-2 text-xs">
                <span className="text-steel">Expected:</span>
                <Badge tone={s.expectedState === "FIRE" ? "alert" : s.expectedState === "WARNING" ? "warn" : "ok"}>
                  {s.expectedState}
                </Badge>
                {r && (
                  <>
                    <span className="text-steel">→ Actual:</span>
                    <Badge tone={r.passed ? "ok" : "alert"}>{r.passed ? "PASS" : "FAIL"}</Badge>
                  </>
                )}
              </div>

              {r && (
                <div
                  className={cn(
                    "mb-3 rounded-lg border px-3 py-2 text-xs leading-relaxed",
                    r.passed ? "border-ok/30 bg-ok/[0.06] text-ok" : "border-alert/30 bg-alert/[0.06] text-alert",
                  )}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    {r.passed ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    {r.summary}
                  </span>
                </div>
              )}

              <p className="mt-auto text-[0.72rem] leading-relaxed text-steel">
                <FlaskConical className="mr-1 inline h-3 w-3" />
                {s.explanation}{" "}
                <span className="text-steel/70">({s.assumptions})</span>
              </p>
            </Panel>
          );
        })}
      </div>
    </Section>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "ok" | "alert" }) {
  return (
    <div>
      <p className="text-[0.6rem] tracking-[0.18em] text-steel uppercase">{label}</p>
      <p
        className={cn(
          "mono text-2xl font-bold",
          tone === "ok" ? "text-ok" : tone === "alert" ? "text-alert" : "text-silver",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-navy/40 px-2.5 py-1.5">
      <p className="text-[0.55rem] tracking-[0.15em] text-steel uppercase">{label}</p>
      <p className="mono text-sm text-silver">{value}</p>
    </div>
  );
}
