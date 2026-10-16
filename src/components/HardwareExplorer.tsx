import { useState } from "react";
import { Check, CircuitBoard, HelpCircle } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { HARDWARE, getHardware } from "@/hardware/catalog";
import { HardwareVisualizer } from "./HardwareVisualizer";
import { Badge, Panel, PanelTitle, Section, SectionHeader, SimNotice } from "./ui";
import { cn } from "@/utils/cn";

const ACCENT_TONE: Record<string, "signal" | "warn" | "alert" | "ok" | "cloud" | "neutral"> = {
  signal: "signal",
  controller: "neutral",
  warn: "warn",
  alert: "alert",
  ok: "ok",
  cloud: "cloud",
};

export function HardwareExplorer() {
  const { state } = useSimulation();
  const [selectedId, setSelectedId] = useState("stm32");
  const comp = getHardware(selectedId) ?? HARDWARE[0];

  const activity = {
    tempActive: state.decision.tempStatus !== "normal",
    smokeActive: state.decision.smokeStatus !== "normal",
    fireActive: state.decision.state === "FIRE",
    commsActive: state.iot.connected,
  };

  return (
    <Section id="hardware">
      <SectionHeader
        index="03"
        eyebrow="Hardware Explorer"
        title="Every component, and how it talks to the STM32"
        description="Select a module on the stage or from the list to see its role, input/output behaviour, firmware responsibility and illustrative signal path."
      />

      <div className="mb-6">
        <SimNotice>
          The visualization is an <strong className="text-signal">original illustrative schematic</strong>.
          Exact part numbers, GPIO pin maps, ADC resolution and communication protocols are not fixed
          by the project brief and are labelled as unspecified rather than invented.
        </SimNotice>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel>
            <PanelTitle
              icon={<CircuitBoard className="h-4 w-4" />}
              title="Interactive stage"
              hint="Click a module (or use the list) to inspect it. Signal paths animate with the live simulation."
            />
            <HardwareVisualizer
              state={state.decision.state}
              outputs={state.outputs}
              activity={activity}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </Panel>

          <div className="mt-4 flex flex-wrap gap-2">
            {HARDWARE.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedId(h.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                  selectedId === h.id
                    ? "border-signal/60 bg-signal/10 text-signal"
                    : "border-line2 text-steel hover:border-signal/40 hover:text-silver",
                )}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <Panel className="sticky top-20">
            <div className="mb-3 flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-silver">{comp.name}</h3>
              <Badge tone={ACCENT_TONE[comp.accent]}>{comp.category}</Badge>
            </div>

            <DetailRow label="Role in the project" value={comp.role} />
            <DetailRow label="Input / output behaviour" value={comp.io} />
            <DetailRow label="Interaction with the STM32" value={comp.stmInteraction} />
            <DetailRow label="Firmware responsibility" value={comp.firmware} />

            <div className="mt-3 rounded-lg border border-signal/25 bg-signal/[0.05] px-3 py-2.5">
              <p className="mb-1 text-[0.6rem] tracking-[0.15em] text-signal uppercase">
                Illustrative signal path
              </p>
              <p className="mono text-xs leading-relaxed text-silver">{comp.signalPath}</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[0.6rem] tracking-[0.15em] text-ok uppercase">
                  Established in the brief
                </p>
                <ul className="space-y-1.5">
                  {comp.known.map((k) => (
                    <li key={k} className="flex items-start gap-2 text-xs leading-relaxed text-steel">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[0.6rem] tracking-[0.15em] text-steel uppercase">
                  Not specified in project configuration
                </p>
                <ul className="space-y-1.5">
                  {comp.unspecified.map((u) => (
                    <li key={u} className="flex items-start gap-2 text-xs leading-relaxed text-steel">
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-steel" />
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </Section>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-line py-3 first:border-0 first:pt-0">
      <p className="mb-1 text-[0.6rem] tracking-[0.15em] text-steel uppercase">{label}</p>
      <p className="text-sm leading-relaxed text-silver/90">{value}</p>
    </div>
  );
}
