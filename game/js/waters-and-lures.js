// waters-and-lures.js — the 6 fishing waters and the 5 lures.
// Waters unlock as your lifetime catch value grows; later waters pay more,
// bite harder and hold the rarer schools. Lures unlock with total catches
// and each one bends a different part of the cast–call–reel loop.

export const WATERS = [
  {
    id: "willow-pond", name: "Willow Pond", unlockValue: 0,
    blurb: "Still green water under the willows. Gentle schools, honest coins.",
    valueMult: 1.0, rareBias: 1.0, fightMult: 0.9,
    sky: ["#8fd0e8", "#dff3e4"], hills: "#5d8a5a", water: ["#3f9db8", "#1d6a86"],
    sun: "#fff3b0", shore: "#7a5c3d",
  },
  {
    id: "brine-flats", name: "Brine Flats", unlockValue: 400,
    blurb: "Salt pans and sprat shoals. Quick bites, quick coins.",
    valueMult: 1.1, rareBias: 1.15, fightMult: 1.0,
    sky: ["#a8dcf0", "#fdf0d0"], hills: "#8aa87a", water: ["#35a8c4", "#17708e"],
    sun: "#fff8c8", shore: "#c2a878",
  },
  {
    id: "copper-creek", name: "Copper Creek", unlockValue: 1200,
    blurb: "A rust-red creek where koi drift like coins in a fountain.",
    valueMult: 1.2, rareBias: 1.35, fightMult: 1.05,
    sky: ["#f2c98a", "#fdeeda"], hills: "#7d6a4a", water: ["#4a9a9e", "#256a70"],
    sun: "#ffd98a", shore: "#8a5f3d",
  },
  {
    id: "mistmere-lake", name: "Mistmere Lake", unlockValue: 2600,
    blurb: "Mist that sings back. Rare schools gather at dawn.",
    valueMult: 1.35, rareBias: 1.7, fightMult: 1.12,
    sky: ["#b8c8e8", "#eef0fa"], hills: "#5a6a8a", water: ["#3d7ab0", "#1d4a73"],
    sun: "#f4f0ff", shore: "#5c5648",
  },
  {
    id: "stormglass-deep", name: "Stormglass Deep", unlockValue: 5000,
    blurb: "Open water, hard weather, fish with shoulders. Hold the green.",
    valueMult: 1.55, rareBias: 2.2, fightMult: 1.25,
    sky: ["#5a6a9e", "#c8b8d8"], hills: "#3d4468", water: ["#2a5a8f", "#122f52"],
    sun: "#e8d8f8", shore: "#3d3a4a",
  },
  {
    id: "aurora-falls", name: "Aurora Falls", unlockValue: 9000,
    blurb: "Where the falls catch the northern light and kings answer calls.",
    valueMult: 1.8, rareBias: 2.8, fightMult: 1.35,
    sky: ["#2a3a6e", "#7ad9b8"], hills: "#2a4a52", water: ["#2a7a9e", "#14425e"],
    sun: "#c8ffe8", shore: "#2e3a42",
  },
];

export const LURES = [
  {
    id: "bread-crumb", name: "Bread Crumb", unlockCatches: 0, color: "#e8d8ae",
    blurb: "Humble, honest, free. The pond approves.",
    biteSpeed: 1.0, rareBias: 1.0, valueMult: 1.0, greenBonus: 0,
  },
  {
    id: "copper-spinner", name: "Copper Spinner", unlockCatches: 8, color: "#d97b3f",
    blurb: "Flashes on the sink — bites come 40% sooner.",
    biteSpeed: 1.4, rareBias: 1.0, valueMult: 1.0, greenBonus: 0,
  },
  {
    id: "glass-minnow", name: "Glass Minnow", unlockCatches: 20, color: "#bfe6e2",
    blurb: "Looks like the rarest thing in the school. Rare fish notice.",
    biteSpeed: 1.0, rareBias: 1.6, valueMult: 1.0, greenBonus: 0,
  },
  {
    id: "velvet-fly", name: "Velvet Fly", unlockCatches: 35, color: "#7a4fa3",
    blurb: "Market buyers pay 25% more for a velvet-caught fish.",
    biteSpeed: 1.1, rareBias: 1.1, valueMult: 1.25, greenBonus: 0,
  },
  {
    id: "ripple-bell", name: "Ripple Bell", unlockCatches: 60, color: "#ffd94d",
    blurb: "Hums with the call — wider green zone, calmer line.",
    biteSpeed: 1.15, rareBias: 1.25, valueMult: 1.1, greenBonus: 8,
  },
];

export function waterUnlocked(water, lifetimeValue) {
  return lifetimeValue >= water.unlockValue;
}

export function lureUnlocked(lure, totalCatches) {
  return totalCatches >= lure.unlockCatches;
}
