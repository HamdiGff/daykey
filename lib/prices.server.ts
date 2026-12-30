import "server-only";
// BDT prices, set by hand. Only sent to visitors in Bangladesh.
export const BDT: Record<string, number[]> = {
  "pc-tuner": [120, 240, 390, 950, 3190],
  "ping-tuner": [120, 240, 390, 950, 3190],
  "packet-loss-finder": [80, 190, 350, 790, 2690],
  "input-delay-tuner": [80, 190, 350, 790, 2690],
  "full-bundle": [280, 590, 990, 2390, 7990],
};
