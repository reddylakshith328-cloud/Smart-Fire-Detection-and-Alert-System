import { Check, GitBranch, Minus } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Badge, Disclosure } from "./ui";
import { buzzerLabel, notifLabel, stateHex, stateLabel } from "@/lib/presentation";
import { cn } from "@/utils/cn";

export function DecisionTrace() {
  const { state } = useSimulation();
  const d = state.decision;
  const o = state.outputs;
  const ledColor = o.led.red ? "red" : o.led.amber ? "amber" : "green";

  return (
    <Disclosure
      title={
        <span className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-signal" /> Decision trace — why this state?
        </span>
      }
      right={
        <Badge tone={d.state === "FIRE" ? "alert" : d.state === "WARNING" ? "warn" : "ok"}>
          {stateLabel(d.state)}
        </Badge>
      }
    >
      <div className="space-y-5 pt-1">
        <p className="text-sm leading-relaxed text-silver">{d.reason}</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Temperature" value={`${d.inputs.temperature.toFixed(1)} °C`} />
          <Field label="Smoke / gas" value={`${d.inputs.smoke.toFixed(1)} %`} />
          <Field
            label="Policy"
            value={d.policy === "BOTH_CRITICAL" ? "Combined-critical" : "Either-critical"}
          />
          <Field label="Classification" value={stateLabel(d.state)} tone={stateHex(d.state)} />
        </div>

        <div>
          <p className="mb-2 text-xs tracking-[0.15em] text-steel uppercase">
            Threshold comparisons
          </p>
          <ul className="space-y-1.5">
            {d.rules.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-2.5 rounded-lg border border-line bg-navy/40 px-3 py-2 text-sm"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded",
                    r.outcome === "pass" ? "bg-warn/15 text-warn" : "bg-ok/10 text-ok",
                  )}
                >
                  {r.outcome === "pass" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Minus className="h-3.5 w-3.5" />
                  )}
                </span>
                <span className="text-silver">{r.label}</span>
                <span className="mono ml-auto text-xs text-steel">{r.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[0.7rem] leading-relaxed text-steel">
            A highlighted ✓ marks a threshold that <em>was</em> reached (condition true); a
            dimmed − marks one that was not.
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs tracking-[0.15em] text-steel uppercase">
            Outputs activated
          </p>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Status LED" value={ledColor.toUpperCase()} />
            <Field label="Buzzer" value={buzzerLabel(o.buzzer)} />
            <Field label="Notification" value={notifLabel(o.iotNotification)} />
          </div>
        </div>
      </div>
    </Disclosure>
  );
}

function Field({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-navy/40 px-3 py-2">
      <p className="text-[0.6rem] tracking-[0.15em] text-steel uppercase">{label}</p>
      <p className="mono text-sm font-semibold" style={tone ? { color: tone } : undefined}>
        {value}
      </p>
    </div>
  );
}
