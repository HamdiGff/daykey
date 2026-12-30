import "server-only";
// BDT prices stay on the server and are only sent to visitors in Bangladesh.
// Set by hand for each key length. They are not converted from USD.
export const BDT: Record<string, number[]> = {
  "rob-run": [120, 280, 490, 1190, 3990],
  "rust-one": [150, 350, 590, 1390, 4490],
  "rust-two": [120, 280, 490, 1190, 3990],
  wardogs: [120, 280, 490, 1190, 3990],
  fortnite: [150, 350, 590, 1390, 4490],
  reported: [80, 190, 350, 790, 2690],
};
