export interface SectionMeta {
  id: string;
  label: string;
  index: string;
}

export const SECTIONS: SectionMeta[] = [
  { id: "overview", label: "Overview", index: "01" },
  { id: "simulation", label: "Live Simulation", index: "02" },
  { id: "hardware", label: "Hardware", index: "03" },
  { id: "architecture", label: "Architecture", index: "04" },
  { id: "firmware", label: "Firmware", index: "05" },
  { id: "iot", label: "IoT Monitor", index: "06" },
  { id: "testing", label: "Testing", index: "07" },
  { id: "docs", label: "Documentation", index: "08" },
];

export const PROJECT = {
  name: "IGNITION",
  title: "Smart Fire Detection & Alert System Using STM32",
  tagline: "Detect early. Respond intelligently.",
};
