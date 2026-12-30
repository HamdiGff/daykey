// Demo catalogue. Replace names, text and prices with the real ones later.
export const DURATIONS = [
  { id: "1d", label: "1 day", short: "1 day", sky: "Dawn" },
  { id: "3d", label: "3 days", short: "3 days", sky: "Morning" },
  { id: "1w", label: "1 week", short: "1 week", sky: "Noon" },
  { id: "1m", label: "1 month", short: "1 month", sky: "Sunset" },
  { id: "life", label: "Lifetime", short: "Lifetime", sky: "Night" },
] as const;
export type DurationId = (typeof DURATIONS)[number]["id"];

export type Product = {
  slug: string;
  name: string;
  forText: string;
  room: string; // card background
  ink: "light" | "dark";
  alt: string;
  usd: number[]; // same order as DURATIONS
};

export const PRODUCTS: Product[] = [
  { slug: "rob-run", name: "Rob Run Tool", forText: "For Rob Run", room: "#2c3185", ink: "light", usd: [3, 7, 12, 29, 99], alt: "A small city corner at night with lit windows and a parked van" },
  { slug: "rust-one", name: "Rust Tool One", forText: "For Rust", room: "#f2b47e", ink: "dark", usd: [4, 9, 15, 35, 119], alt: "A tin hut on stilts beside red rocks and a pool" },
  { slug: "rust-two", name: "Rust Tool Two", forText: "For Rust", room: "#7fa9c9", ink: "dark", usd: [3, 7, 12, 29, 99], alt: "A snowfield with a cabin, pines and a tall radio mast" },
  { slug: "wardogs", name: "Wardogs Tool", forText: "For Wardogs", room: "#e3dbad", ink: "dark", usd: [3, 7, 12, 29, 99], alt: "A forest outpost with a watchtower and a helicopter" },
  { slug: "fortnite", name: "Fortnite Tool", forText: "For Fortnite", room: "#8fd2f7", ink: "dark", usd: [4, 9, 15, 35, 119], alt: "A bright floating island with round trees and a purple roof" },
  { slug: "reported", name: "Reported", forText: "Works without a game", room: "#17596a", ink: "light", usd: [2, 5, 9, 19, 69], alt: "A striped lighthouse on a rocky point in the sea" },
];
export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
