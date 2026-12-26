import type { PartId } from "./shared";

/** Build agents and the parts each one carries. Kept free of three.js so the page can import it cheaply. */
export const CREW: { name: string; color: string; parts: PartId[] }[] = [
  { name: "Boards", color: "#1f6b68", parts: ["mainBoard", "powerBoard", "battery", "controls"] },
  { name: "Audio", color: "#b8913f", parts: ["speakers", "haptics", "camera"] },
  { name: "Frame", color: "#12283a", parts: ["frame", "lenses", "temples", "pulse"] },
];

const AT: Record<PartId, number> = {
  mainBoard: 0.02, powerBoard: 0.1, battery: 0.18, speakers: 0.26, haptics: 0.33, camera: 0.4,
  frame: 0.48, lenses: 0.57, temples: 0.66, controls: 0.76, pulse: 0.84,
};
const LABEL: Record<PartId, string> = {
  mainBoard: "Main board", powerBoard: "Power board", battery: "Battery", speakers: "Speakers", haptics: "Haptic motors",
  camera: "Camera", frame: "Front frame", lenses: "Lenses", temples: "Temples", controls: "SOS and controls", pulse: "Firmware",
};

export const BUILD_ORDER = (Object.keys(AT) as PartId[]).map((id) => ({
  id, at: AT[id], label: LABEL[id], color: CREW.find((c) => c.parts.includes(id))!.color,
}));
