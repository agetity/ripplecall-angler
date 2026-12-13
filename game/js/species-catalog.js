// species-catalog.js — the 30 named fish of Ripplecall Angler.
// Every species carries a rarity, a market value in coins, a weight range,
// a fighting strength, its own colours and markings, the waters it haunts,
// and the 3-note ripple call its school sings (notes are 0=low, 1=mid, 2=high).
// Answering a school's call hooks the rarest fish in it — that is the game.

export const RARITIES = [
  { id: "common",    label: "Common",    color: "#9fd8a8", weight: 100 },
  { id: "uncommon",  label: "Uncommon",  color: "#6fc3df", weight: 42 },
  { id: "rare",      label: "Rare",      color: "#b18cff", weight: 16 },
  { id: "epic",      label: "Epic",      color: "#ff9d5c", weight: 5 },
  { id: "legendary", label: "Legendary", color: "#ffd94d", weight: 1.2 },
];

export function rarityOf(species) {
  return RARITIES.find((r) => r.id === species.rarity);
}

// call: the school's 3-note ripple pattern. waters: indexes into WATERS.
export const SPECIES = [
  // ---- Common (10) ----
  { id: "pebble-minnow",  name: "Pebble Minnow",   rarity: "common", value: 9,   kg: [0.05, 0.3],  strength: 1, body: "#b8c4a8", belly: "#e8ecd8", fin: "#8a9a72", mark: "plain",   waters: [0, 1, 2],    call: [0, 0, 1] },
  { id: "reed-darter",    name: "Reed Darter",     rarity: "common", value: 11,  kg: [0.1, 0.5],   strength: 1, body: "#7fae6a", belly: "#dcebc8", fin: "#557c42", mark: "stripes", waters: [0, 2, 3],    call: [1, 0, 1] },
  { id: "sunspill-guppy", name: "Sunspill Guppy",  rarity: "common", value: 12,  kg: [0.05, 0.25], strength: 1, body: "#f2c14e", belly: "#fbe8b0", fin: "#e07b39", mark: "spots",   waters: [0, 1],       call: [2, 1, 0] },
  { id: "brine-sprat",    name: "Brine Sprat",     rarity: "common", value: 13,  kg: [0.1, 0.6],   strength: 2, body: "#9fc6d8", belly: "#e6f2f7", fin: "#5d8aa5", mark: "plain",   waters: [1, 4],       call: [0, 1, 0] },
  { id: "clover-carp",    name: "Clover Carp",     rarity: "common", value: 16,  kg: [0.4, 1.8],   strength: 2, body: "#6d9e5f", belly: "#d3e6bd", fin: "#476b3d", mark: "spots",   waters: [0, 3],       call: [1, 1, 0] },
  { id: "ditch-perch",    name: "Ditch Perch",     rarity: "common", value: 15,  kg: [0.2, 1.0],   strength: 2, body: "#c98f4e", belly: "#f0dcba", fin: "#8f5f2c", mark: "stripes", waters: [0, 2, 3],    call: [0, 2, 0] },
  { id: "foamfin-fry",    name: "Foamfin Fry",     rarity: "common", value: 10,  kg: [0.05, 0.4],  strength: 1, body: "#cfe8ef", belly: "#ffffff", fin: "#8fc3d4", mark: "plain",   waters: [1, 3, 5],    call: [2, 2, 1] },
  { id: "silt-loach",     name: "Silt Loach",      rarity: "common", value: 14,  kg: [0.15, 0.8],  strength: 2, body: "#a08b6d", belly: "#e2d5bd", fin: "#6f5c40", mark: "spots",   waters: [2, 3],       call: [0, 0, 2] },
  { id: "puddle-trout",   name: "Puddle Trout",    rarity: "common", value: 18,  kg: [0.3, 1.4],   strength: 3, body: "#8fb8a5", belly: "#f2e3c8", fin: "#c96f4a", mark: "spots",   waters: [2, 5],       call: [1, 2, 1] },
  { id: "willow-shiner",  name: "Willow Shiner",   rarity: "common", value: 17,  kg: [0.2, 0.9],   strength: 2, body: "#d8e2b8", belly: "#fbfbe8", fin: "#a9bd7a", mark: "stripes", waters: [0, 3, 5],    call: [2, 0, 2] },
  // ---- Uncommon (8) ----
  { id: "copper-koi",     name: "Copper Koi",      rarity: "uncommon", value: 34, kg: [0.8, 3.2],  strength: 3, body: "#d97b3f", belly: "#fbe3c2", fin: "#a34e1f", mark: "spots",   waters: [0, 2, 3],    call: [1, 0, 2] },
  { id: "glass-eel",      name: "Glass Eel",       rarity: "uncommon", value: 38, kg: [0.3, 1.6],  strength: 3, body: "#bfe6e2", belly: "#f4fffc", fin: "#7fb8b2", mark: "plain",   waters: [1, 3, 4],    call: [0, 1, 2] },
  { id: "mossback-bass",  name: "Mossback Bass",   rarity: "uncommon", value: 42, kg: [0.9, 3.8],  strength: 4, body: "#5d7d4a", belly: "#cfdcb2", fin: "#3c552e", mark: "stripes", waters: [0, 3],       call: [1, 1, 2] },
  { id: "ribbon-pike",    name: "Ribbon Pike",     rarity: "uncommon", value: 46, kg: [1.0, 4.2],  strength: 4, body: "#7d9ec4", belly: "#e2ecf7", fin: "#e2b04a", mark: "stripes", waters: [3, 4, 5],    call: [2, 1, 2] },
  { id: "amber-bream",    name: "Amber Bream",     rarity: "uncommon", value: 36, kg: [0.6, 2.6],  strength: 3, body: "#e0a83e", belly: "#fbeec4", fin: "#b07a1e", mark: "plain",   waters: [1, 2],       call: [2, 0, 1] },
  { id: "velvet-catfish", name: "Velvet Catfish",  rarity: "uncommon", value: 48, kg: [1.2, 5.0],  strength: 4, body: "#5a4a72", belly: "#c9bede", fin: "#3a2f4e", mark: "plain",   waters: [2, 3, 4],    call: [0, 0, 0] },
  { id: "coral-blenny",   name: "Coral Blenny",    rarity: "uncommon", value: 40, kg: [0.4, 1.8],  strength: 3, body: "#e2706a", belly: "#fbd9c8", fin: "#a53f3a", mark: "spots",   waters: [1, 4],       call: [2, 2, 0] },
  { id: "mist-mullet",    name: "Mist Mullet",     rarity: "uncommon", value: 44, kg: [0.7, 3.0],  strength: 3, body: "#aebfd0", belly: "#eef4f9", fin: "#72879c", mark: "plain",   waters: [3, 5],       call: [1, 2, 0] },
  // ---- Rare (6) ----
  { id: "moonlace-angel", name: "Moonlace Angel",  rarity: "rare", value: 86,  kg: [0.5, 2.2],  strength: 4, body: "#e8e4f7", belly: "#ffffff", fin: "#9d8ce0", mark: "glow",    waters: [3, 5],       call: [2, 1, 1] },
  { id: "sapphire-sturgeon", name: "Sapphire Sturgeon", rarity: "rare", value: 118, kg: [2.5, 9.0], strength: 6, body: "#3f6fb5", belly: "#c8dcf2", fin: "#274a7d", mark: "stripes", waters: [4, 5],    call: [0, 2, 1] },
  { id: "thornfin-gar",   name: "Thornfin Gar",    rarity: "rare", value: 96,  kg: [1.8, 7.0],  strength: 5, body: "#6a7d4f", belly: "#d8e0ba", fin: "#46542f", mark: "spots",   waters: [2, 3, 4],    call: [1, 0, 0] },
  { id: "opal-discus",    name: "Opal Discus",     rarity: "rare", value: 104, kg: [0.6, 2.4],  strength: 4, body: "#f0b8d0", belly: "#fdf0f6", fin: "#7fc4d8", mark: "glow",    waters: [1, 3, 5],    call: [2, 0, 0] },
  { id: "gilded-arowana", name: "Gilded Arowana",  rarity: "rare", value: 132, kg: [1.5, 6.0],  strength: 5, body: "#d9a72e", belly: "#fbeec0", fin: "#9c7414", mark: "stripes", waters: [2, 5],       call: [1, 2, 2] },
  { id: "violet-knifefish", name: "Violet Knifefish", rarity: "rare", value: 92, kg: [0.8, 3.4], strength: 5, body: "#7a4fa3", belly: "#dcc8f2", fin: "#4c2f6e", mark: "glow",    waters: [3, 4],       call: [0, 1, 1] },
  // ---- Epic (4) ----
  { id: "aurora-salmon",  name: "Aurora Salmon",   rarity: "epic", value: 240, kg: [3.0, 11.0], strength: 7, body: "#4fbfa5", belly: "#f2c9d8", fin: "#2a7d6a", mark: "glow",    waters: [5],          call: [2, 1, 2] },
  { id: "obsidian-marlin", name: "Obsidian Marlin", rarity: "epic", value: 330, kg: [6.0, 22.0], strength: 8, body: "#2e3448", belly: "#8d99b8", fin: "#161a28", mark: "stripes", waters: [4],          call: [0, 2, 2] },
  { id: "prismscale-pike", name: "Prismscale Pike", rarity: "epic", value: 285, kg: [4.0, 14.0], strength: 7, body: "#b86ad9", belly: "#f2ddfa", fin: "#6ad9c4", mark: "glow",    waters: [4, 5],       call: [2, 2, 2] },
  { id: "thunderbelly-tuna", name: "Thunderbelly Tuna", rarity: "epic", value: 365, kg: [8.0, 28.0], strength: 8, body: "#3a6ea8", belly: "#f2d24d", fin: "#234a73", mark: "stripes", waters: [4],       call: [1, 0, 1] },
  // ---- Legendary (2) ----
  { id: "ripple-king",    name: "The Ripple King", rarity: "legendary", value: 680, kg: [5.0, 16.0], strength: 9, body: "#f5c542", belly: "#fff3cf", fin: "#d94f6a", mark: "crown", waters: [3, 5],      call: [1, 2, 1] },
  { id: "mother-current", name: "Old Mother Current", rarity: "legendary", value: 950, kg: [12.0, 40.0], strength: 10, body: "#2a8f8f", belly: "#c8f2e8", fin: "#175c5c", mark: "crown", waters: [4, 5],   call: [0, 1, 2] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function speciesInWater(waterIndex) {
  return SPECIES.filter((s) => s.waters.includes(waterIndex));
}
