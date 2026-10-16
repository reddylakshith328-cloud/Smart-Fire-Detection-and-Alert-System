import { Radio, Satellite, Wifi, WifiOff } from "lucide-react";
import { useSimulation } from "@/simulation/SimulationContext";
import { Badge, Panel, PanelTitle, Section, SectionHeader, SimNotice, Toggle } from "./ui";
import { formatSimTime } from "@/lib/presentation";
import { cn } from "@/utils/cn";
import type { Notification } from "@/simulation/types";

const SEV: Record<Notification["severity"], { tone: "alert" | "warn" | "signal"; hex: string }> = {
  CRITICAL: { tone: "alert", hex: "#ff4d4d" },
  WARNING: { tone: "warn", hex: "#f5a524" },
  INFO: { tone: "signal", hex: "#22d3ee" },
};

export function IoTMonitor() {
  const { state, api } = useSimulation();
  const { iot, notifications } = state;
  const latest = notifications[0];

  return (
    <Section id="iot">
      <SectionHeader
        index="06"
        eyebrow="IoT Monitoring Center"
        title="Optional remote notification layer"
        description="When enabled, a simulated FIRE event is written to a local notification feed. This is an optional extension — the local buzzer and LEDs operate independently of connectivity."
      />

      <div className="mb-6">
        <SimNotice>
          Notifications are <strong className="text-cloud">SIMULATED</strong>. No real SMS, email,
          push or cloud message is ever transmitted, and no cloud vendor is implied.
        </SimNotice>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Connection card */}
        <div className="lg:col-span-2">
          <Panel className="relative overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                background: `radial-gradient(120% 120% at 100% 0%, ${iot.connected ? "#a78bfa" : "#3a4a63"}, transparent 60%)`,
              }}
            />
            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl border",
                      iot.connected ? "border-cloud/50 bg-cloud/10 text-cloud" : "border-line2 bg-navy2 text-steel",
                    )}
                  >
                    {iot.connected ? <Satellite className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-silver">Device link</p>
                    <p className={cn("text-xs", iot.connected ? "text-cloud" : "text-steel")}>
                      {iot.connected ? "Connected (simulated)" : "Disconnected"}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-block h-2.5 w-2.5 rounded-full",
                    iot.connected ? "bg-cloud blink" : "bg-steel",
                  )}
                />
              </div>

              <div className="mb-4 rounded-lg border border-line bg-navy/50 px-3 py-2.5">
                <p className="text-[0.6rem] tracking-[0.15em] text-steel uppercase">Device identifier</p>
                <p className="mono text-sm text-silver">{iot.deviceId}</p>
              </div>

              <Toggle
                checked={iot.connected}
                onChange={api.toggleIot}
                label="Simulated connectivity"
                tone="cloud"
                hint="Enables the simulated remote notification feed. Local alerts work regardless."
              />

              <div className="mt-4 border-t border-line pt-4">
                <p className="mb-1.5 text-[0.6rem] tracking-[0.15em] text-steel uppercase">
                  Latest event
                </p>
                {latest ? (
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: SEV[latest.severity].hex }} />
                    <div>
                      <p className="text-sm font-medium text-silver">{latest.title}</p>
                      <p className="mono text-[0.7rem] text-steel">
                        {formatSimTime(latest.t)} · {latest.severity} · {latest.delivery}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-steel">
                    No events yet. Enable connectivity, then trigger a FIRE condition in the lab.
                  </p>
                )}
              </div>
            </div>
          </Panel>
        </div>

        {/* Notification feed */}
        <div className="lg:col-span-3">
          <Panel>
            <PanelTitle
              icon={<Radio className="h-4 w-4" />}
              title="Notification history"
              hint="Every entry is a SIMULATED delivery produced by the software simulation."
              right={
                <Badge tone={iot.connected ? "cloud" : "neutral"}>
                  {iot.connected ? "LINK ACTIVE" : "OFFLINE"}
                </Badge>
              }
            />

            {!iot.connected && (
              <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-line bg-navy/40 px-4 py-3 text-xs leading-relaxed text-steel">
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Connectivity is <strong className="text-silver">disabled</strong>. Local alarms
                  (buzzer + fire LED) still activate on FIRE — this demonstrates the independent local
                  alert path. No remote notifications will be produced.
                </span>
              </div>
            )}

            {notifications.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-line2 text-center text-sm text-steel">
                <Wifi className="mb-2 h-6 w-6 text-line2" />
                {iot.connected
                  ? "No notifications yet. Trigger a FIRE condition to generate a simulated event."
                  : "Enable connectivity to receive simulated FIRE notifications."}
              </div>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 rounded-xl border border-line bg-navy/40 px-4 py-3"
                  >
                    <span
                      className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: SEV[n.severity].hex, boxShadow: `0 0 10px ${SEV[n.severity].hex}` }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-silver">{n.title}</p>
                        <Badge tone={SEV[n.severity].tone}>{n.severity}</Badge>
                        <Badge tone="cloud">SIMULATED</Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-steel">{n.message}</p>
                      <p className="mono mt-1 text-[0.65rem] text-steel">
                        {formatSimTime(n.t)} · delivery: {n.delivery}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </Section>
  );
}
