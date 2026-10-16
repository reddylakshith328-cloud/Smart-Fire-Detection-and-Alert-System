/**
 * Illustrative hardware catalog for the IGNITION concept.
 *
 * IMPORTANT: The project brief does not fix an exact STM32 part number, sensor
 * model, GPIO pin map, ADC resolution or communication protocol. Where a detail
 * is unspecified it is labelled "Not specified in project configuration"
 * instead of being invented. The signal paths shown are illustrative.
 */

export type HardwareCategory =
  | "controller"
  | "sensor"
  | "output"
  | "power"
  | "comms"
  | "passive";

export interface HardwareComponent {
  id: string;
  name: string;
  category: HardwareCategory;
  role: string;
  io: string;
  stmInteraction: string;
  firmware: string;
  signalPath: string;
  known: string[];
  unspecified: string[];
  /** accent token used for highlighting in the visualizer. */
  accent: "signal" | "controller" | "warn" | "alert" | "ok" | "cloud";
}

export const HARDWARE: HardwareComponent[] = [
  {
    id: "stm32",
    name: "STM32 Development Board",
    category: "controller",
    role:
      "Central microcontroller that samples the sensors over ADC, runs the fire-detection decision logic and drives the alert outputs.",
    io: "Inputs: analog sensor channels. Outputs: GPIO to LEDs and buzzer. Optional: UART/SPI/I²C to a communication module.",
    stmInteraction:
      "Owns the main control loop: acquire → process → decide → actuate → (optionally) notify.",
    firmware:
      "System & peripheral initialization, ADC sampling, threshold comparison, state machine for NORMAL/WARNING/FIRE, GPIO output control.",
    signalPath:
      "Sensors → ADC input acquisition → processing → decision logic → GPIO outputs.",
    known: [
      "STM32 family microcontroller (ARM Cortex-M).",
      "Programmed in Embedded C using STM32 HAL / CMSIS.",
      "Development performed in STM32CubeIDE with STM32CubeMX code generation.",
    ],
    unspecified: [
      "Exact STM32 part number / board variant.",
      "ADC resolution and sampling configuration.",
      "GPIO pin assignments.",
      "Clock tree configuration.",
    ],
    accent: "controller",
  },
  {
    id: "temp-sensor",
    name: "Temperature Sensor Module",
    category: "sensor",
    role:
      "Measures ambient temperature and presents it to the STM32 as an analog voltage proportional to temperature.",
    io: "Analog output read by an STM32 ADC input channel.",
    stmInteraction:
      "Its analog voltage is sampled by the ADC and converted to a temperature value used by the decision logic.",
    firmware:
      "ADC read → scaling/conversion → temperature value → threshold comparison.",
    signalPath: "Sensor analog out → STM32 ADC input acquisition.",
    known: [
      "Provides a temperature-dependent signal acquired via the ADC.",
      "Contributes the temperature input to the fire-detection rule.",
    ],
    unspecified: [
      "Sensor model / part number.",
      "Output type (e.g., linear analog vs. digital).",
      "ADC channel assignment.",
      "Calibration and accuracy.",
    ],
    accent: "signal",
  },
  {
    id: "smoke-sensor",
    name: "Smoke / Gas Sensor Module",
    category: "sensor",
    role:
      "Detects the presence of smoke or combustible gases and presents a concentration-dependent signal to the STM32.",
    io: "Analog output read by an STM32 ADC input channel.",
    stmInteraction:
      "Sampled by the ADC and converted to a normalized concentration used alongside temperature in the decision logic.",
    firmware:
      "ADC read → scaling/conversion → concentration value → threshold comparison.",
    signalPath: "Sensor analog out → STM32 ADC input acquisition.",
    known: [
      "Provides a smoke/gas-dependent signal acquired via the ADC.",
      "Contributes the smoke/gas input to the fire-detection rule.",
    ],
    unspecified: [
      "Sensor model / detected gas species.",
      "Warm-up and preheat behaviour.",
      "ADC channel assignment.",
      "Calibration baseline.",
    ],
    accent: "signal",
  },
  {
    id: "buzzer",
    name: "Buzzer (Active / Piezo)",
    category: "output",
    role:
      "Audible local alert. Driven by the STM32 when a WARNING or FIRE condition is declared.",
    io: "Digital GPIO output (on/off, optionally PWM/timer for tone).",
    stmInteraction:
      "A GPIO pin (or timer channel) toggles the buzzer according to the classified state.",
    firmware:
      "Set/clear the buzzer GPIO; optionally modulate with a timer for an intermittent warning tone.",
    signalPath: "Decision logic → GPIO output → buzzer.",
    known: [
      "Produces an audible alert driven from a GPIO/timer output.",
      "Active continuously during FIRE.",
    ],
    unspecified: [
      "Buzzer type and drive voltage/current.",
      "GPIO pin or timer channel.",
      "Whether a driver transistor is required.",
    ],
    accent: "alert",
  },
  {
    id: "leds",
    name: "Status LEDs",
    category: "output",
    role:
      "Visual state indicators: green (NORMAL), amber (WARNING) and red fire LED (FIRE).",
    io: "Digital GPIO outputs (with current-limiting resistors).",
    stmInteraction:
      "Each LED is tied to a GPIO pin that the firmware sets according to the classified state.",
    firmware:
      "Mutually-exclusive LED control reflecting the current NORMAL/WARNING/FIRE state.",
    signalPath: "Decision logic → GPIO outputs → status LEDs.",
    known: [
      "Three visual states map to NORMAL / WARNING / FIRE.",
      "Driven from GPIO outputs.",
    ],
    unspecified: [
      "LED colours/part numbers and resistor values.",
      "GPIO pin assignments.",
    ],
    accent: "warn",
  },
  {
    id: "power",
    name: "Power Supply",
    category: "power",
    role:
      "Provides regulated power to the STM32 board, sensors and alert outputs.",
    io: "DC supply input to the board; regulated rails for peripherals.",
    stmInteraction:
      "Powers the whole assembly; not directly controlled by firmware logic.",
    firmware: "No direct firmware responsibility beyond normal operation.",
    signalPath: "Supply → board regulator → MCU + peripherals.",
    known: ["Provides operating power to the board and peripherals."],
    unspecified: ["Voltage/current rating and source (USB vs. external)."],
    accent: "ok",
  },
  {
    id: "breadboard",
    name: "Breadboard & Connecting Wires",
    category: "passive",
    role:
      "Prototyping medium used to wire sensors, LEDs, buzzer and the MCU together without soldering.",
    io: "Passive electrical connections (jumper wires).",
    stmInteraction:
      "Carries sensor signals to ADC inputs and GPIO signals to the outputs.",
    firmware: "No firmware responsibility.",
    signalPath: "Physical wiring between all modules.",
    known: ["Used for solderless prototyping of the circuit."],
    unspecified: ["Exact wiring / net list (not fixed by the brief)."],
    accent: "signal",
  },
  {
    id: "iot-module",
    name: "Optional IoT / Comms Module",
    category: "comms",
    role:
      "OPTIONAL. Enables remote notification when fitted, transmitting alert events to a monitoring endpoint.",
    io: "Digital interface to the STM32 (UART/SPI/I²C — protocol unspecified) and a network link when present.",
    stmInteraction:
      "Receives alert events from firmware and forwards them off-device when connectivity is available.",
    firmware:
      "Optional communication initialization and event transmission when a FIRE condition is declared.",
    signalPath: "Decision logic → comms module → remote monitoring (optional path).",
    known: [
      "Optional extension — the core system works without it.",
      "Local alerts do not depend on this module.",
    ],
    unspecified: [
      "Module type (e.g., Wi-Fi, cellular, LoRa).",
      "Communication protocol.",
      "Cloud/service vendor.",
    ],
    accent: "cloud",
  },
];

export function getHardware(id: string): HardwareComponent | undefined {
  return HARDWARE.find((h) => h.id === id);
}
