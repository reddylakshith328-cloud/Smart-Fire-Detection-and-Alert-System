import { Activity } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Panel, PanelTitle } from "./ui";
import { formatSimTime, stateHex, stateLabel } from "@/lib/presentation";
import { cn } from "@/utils/cn";
import type { EventType } from "@/simulation/types";

const TYPE_TONE: Record<EventType, string> = {
  STATE_CHANGE: "text-controller",
  OUTPUT: "text-signal",
  IOT: "text-cloud",
  SYSTEM: "text-steel",
  SCENARIO: "text-ok",
  THRESHOLD: "text-warn",
};

export function EventTimeline() {
  const { state } = useSimulation();
  const transitions = state.events
    .filter((e) => e.type === "STATE_CHANGE")
    .slice()
    .reverse()
    .slice(-14);
  const log = state.events.slice(0, 40);

  return (
    <Panel>
      <PanelTitle
        icon={<Activity className="h-4 w-4" />}
        title="Event timeline"
        hint="State transitions and system events from the current session."
      />

      {transitions.length === 0 ? (
        <p className="mb-4 text-sm text-steel">
          No state transitions yet. Change a sensor value or run a preset scenario.
        </p>
      ) : (
        <div className="no-scrollbar mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          {transitions.map((e, i) => (
            <div key={e.id} className="flex shrink-0 items-center gap-1.5">
              {i > 0 && <span className="text-steel">→</span>}
              <span
                className="mono rounded-md border px-2 py-1 text-[0.7rem] font-semibold"
                style={{
                  borderColor: e.state ? stateHex(e.state) : "var(--color-line)",
                  color: e.state ? stateHex(e.state) : "var(--color-steel)",
                }}
              >
                {e.state ? stateLabel(e.state) : "?"}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
        {log.map((e) => (
          <div
            key={e.id}
            className="flex items-start gap-2.5 rounded-lg border border-line/60 bg-navy/30 px-3 py-2 text-xs"
          >
            <span className="mono shrink-0 text-steel">{formatSimTime(e.t)}</span>
            <span className={cn("shrink-0 font-semibold", TYPE_TONE[e.type])}>
              {e.type}
            </span>
            <span className="text-silver/90">{e.message}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
