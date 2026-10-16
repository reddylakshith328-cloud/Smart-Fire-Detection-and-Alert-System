import { BookOpen } from "lucide-react";
import { Section, SectionHeader } from "./ui";
import { Badge } from "./ui";
import { DownloadSection } from "./DownloadSection";
import { cn } from "@/utils/cn";

type Status = "implemented" | "simulated" | "planned" | "hardware";

const STATUS_META: Record<Status, { label: string; tone: "ok" | "signal" | "warn" | "cloud"; dot: string }> = {
  implemented: { label: "Implemented in this website", tone: "ok", dot: "bg-ok" },
  simulated: { label: "Simulated device behaviour", tone: "signal", dot: "bg-signal" },
  planned: { label: "Planned prototype test", tone: "warn", dot: "bg-warn" },
  hardware: { label: "Requires actual hardware", tone: "cloud", dot: "bg-cloud" },
};

interface DocEntry {
  title: string;
  status?: Status;
  body?: string;
  bullets?: string[];
}

const DOCS: DocEntry[] = [
  {
    title: "Problem statement",
    body: "Fires escalate quickly and the window for safe evacuation is short. Detecting the early signatures of a fire — abnormal heat and smoke or combustible gases — and responding immediately is critical, yet simple alarm setups often react only after conditions are already dangerous.",
  },
  {
    title: "Motivation",
    body: "An STM32 microcontroller makes it practical to combine multiple environmental inputs, apply transparent decision logic and drive immediate local alerts, with an optional path to remote notification. This project explores that architecture as an academic embedded-systems exercise.",
  },
  {
    title: "Objectives",
    bullets: [
      "Acquire temperature and smoke/gas inputs via the STM32 ADC.",
      "Implement deterministic NORMAL / WARNING / FIRE classification.",
      "Drive local outputs (status LEDs + buzzer) from the classification.",
      "Optionally notify remotely when connectivity is available.",
      "Document the sensor → controller → alert pipeline and a test methodology.",
    ],
  },
  {
    title: "Existing approach & limitations",
    body: "Standalone smoke or heat alarms act on a single stimulus and give little insight into why they triggered. They cannot combine cues, distinguish a warning from a critical condition, or report remotely, and their fixed thresholds cannot be inspected or tuned.",
  },
  {
    title: "Proposed solution",
    status: "simulated",
    body: "A microcontroller-centred detector that samples both a temperature and a smoke/gas sensor, classifies the environment into three states with a transparent rule, drives a clear local alert, and optionally emits a remote notification. This website is an interactive simulation of that architecture.",
  },
  {
    title: "Hardware requirements",
    status: "hardware",
    body: "STM32 development board; temperature sensor; smoke/gas sensor; buzzer; status LEDs; power supply; breadboard and connecting wires; optional IoT/comms module. Exact part numbers, pin maps and ADC resolution are not fixed by the brief.",
  },
  {
    title: "Software toolchain",
    status: "hardware",
    body: "Embedded C on STM32CubeIDE with STM32CubeMX for peripheral initialization, using the STM32 HAL and CMSIS. ADC channels sample the sensors; GPIO drives the outputs.",
  },
  {
    title: "Embedded decision-making",
    status: "implemented",
    body: "A deterministic rule compares processed readings against warning and critical thresholds. FIRE takes precedence over WARNING, which takes precedence over NORMAL. The same pure function powers this website's simulation and decision trace.",
  },
  {
    title: "Optional IoT extension",
    status: "hardware",
    body: "When a communication module and connectivity are present, a FIRE event can be dispatched as a remote notification. This layer is optional — local alerts never depend on it. Any real integration would need to be implemented and verified before it could be described as functional.",
  },
  {
    title: "Planned validation",
    status: "planned",
    body: "Planned prototype tests: nominal operation, rising temperature, rising smoke/gas, combined critical conditions, notification enabled/disabled, and continuous monitoring & recovery. These are not yet performed on physical hardware.",
  },
  {
    title: "Current limitations",
    body: "No physical prototype is connected to this website. Demonstration thresholds are illustrative and uncalibrated. Notification and cloud behaviour are simulated. No sensor accuracy, false-positive rate or response-time claims are made.",
  },
  {
    title: "Future improvements",
    body: "Sensor calibration against references; hysteresis to reduce state churn; multi-sensor fusion; self-test and fault detection; a verified IoT integration; low-power operation; enclosure and PCB design.",
  },
];

export function Documentation() {
  return (
    <Section id="docs">
      <SectionHeader
        index="08"
        eyebrow="Technical Documentation"
        title="What is built, what is simulated, what is planned"
        description="A transparent account of the project — clearly separating implemented website functionality, simulated device behaviour, planned prototype tests and features that require actual hardware."
      />

      {/* Legend */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(Object.keys(STATUS_META) as Status[]).map((s) => (
          <span key={s} className="chip">
            <span className={cn("inline-block h-2 w-2 rounded-full", STATUS_META[s].dot)} />
            {STATUS_META[s].label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((d) => (
          <article key={d.title} className="panel flex flex-col p-5">
            <div className="mb-2 flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-silver">{d.title}</h3>
              {d.status && (
                <Badge tone={STATUS_META[d.status].tone} className="shrink-0">
                  {STATUS_META[d.status].label}
                </Badge>
              )}
            </div>
            {d.body && <p className="text-sm leading-relaxed text-steel">{d.body}</p>}
            {d.bullets && (
              <ul className="space-y-1.5">
                {d.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm leading-relaxed text-steel">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <div className="mt-8">
        <DownloadSection />
      </div>
    </Section>
  );
}
