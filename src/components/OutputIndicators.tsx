import { BellRing, Radio, Volume2 } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { buzzerLabel, notifLabel } from "@/lib/presentation";
import { Panel, PanelTitle } from "./ui";
import { cn } from "@/utils/cn";

export function OutputIndicators() {
  const { state, api } = useSimulation();
  const { outputs, iot } = state;

  return (
    <Panel>
      <PanelTitle
        icon={<BellRing className="h-4 w-4" />}
        title="Simulated outputs"
        hint="The state of every simulated hardware output. The local alert path (LEDs + buzzer) is independent of IoT connectivity."
        right={
          <button
            type="button"
            onClick={() => api.previewTone()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line2 px-2.5 py-1 text-xs text-steel transition-colors hover:border-signal/50 hover:text-signal"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Test tone
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <LedCard label="NORMAL" color="#35d399" on={outputs.led.green} />
        <LedCard label="WARNING" color="#f5a524" on={outputs.led.amber} />
        <LedCard label="FIRE" color="#ff4d4d" on={outputs.led.red} />
        <BuzzerCard state={outputs.buzzer} />
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-line bg-navy/40 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Radio className={cn("h-4 w-4", outputs.iotNotification === "SENT" ? "text-cloud" : "text-steel")} />
          <div>
            <p className="text-sm font-medium text-silver">Remote notification</p>
            <p className="text-xs text-steel">
              {iot.connected
                ? "Simulated event would be dispatched on FIRE."
                : "Offline — local alert path only."}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "mono text-sm font-semibold",
            outputs.iotNotification === "SENT"
              ? "text-cloud"
              : outputs.iotNotification === "DISABLED"
                ? "text-steel"
                : "text-steel",
          )}
        >
          {notifLabel(outputs.iotNotification)}
        </span>
      </div>

      <p className="mt-3 text-[0.7rem] leading-relaxed text-steel">
        Buzzer: <span className="mono text-silver">{buzzerLabel(outputs.buzzer)}</span>. A
        software FIRE state does not establish that an actual fire exists.
      </p>
    </Panel>
  );
}

function LedCard({ label, color, on }: { label: string; color: string; on: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-navy/40 py-4">
      <span className="relative flex h-8 w-8 items-center justify-center">
        {on && <span className="pulse-ring absolute inset-0 rounded-full" style={{ borderColor: color }} />}
        <span
          className="h-6 w-6 rounded-full border transition-all"
          style={{
            background: on ? color : "#132033",
            borderColor: on ? color : "var(--color-line)",
            boxShadow: on ? `0 0 16px ${color}` : "none",
          }}
        />
      </span>
      <span className={cn("text-[0.65rem] tracking-[0.15em]", on ? "text-silver" : "text-steel")}>
        {label}
      </span>
      <span className="mono text-[0.6rem] text-steel">{on ? "ON" : "OFF"}</span>
    </div>
  );
}

function BuzzerCard({ state }: { state: "OFF" | "INTERMITTENT" | "CONTINUOUS" }) {
  const color = state === "CONTINUOUS" ? "#ff4d4d" : state === "INTERMITTENT" ? "#f5a524" : "#3a4a63";
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-navy/40 py-4">
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full border",
          state === "CONTINUOUS" && "flicker",
          state === "INTERMITTENT" && "blink",
        )}
        style={{ borderColor: color, color, background: state === "OFF" ? "#132033" : `${color}1a` }}
      >
        <BellRing className="h-4 w-4" />
      </span>
      <span className="text-[0.65rem] tracking-[0.15em] text-silver">BUZZER</span>
      <span className="mono text-[0.6rem]" style={{ color }}>
        {buzzerLabel(state)}
      </span>
    </div>
  );
}
