// shop-upgrades.js — the 12 shop upgrades and the stats they derive.
// Coins from the day's catch buy gear between casts; every upgrade bends
// one number the player can feel: reel speed, line strength, green zone,
// casts per day, market prices, school size and more.

export const UPGRADES = [
  { id: "carbon-rod",     name: "Carbon Rod",      max: 5, baseCost: 120, icon: "🎣",
    blurb: "+12% reel speed per level", apply: (s, lv) => { s.reelSpeed *= 1 + 0.12 * lv; } },
  { id: "braided-line",   name: "Braided Line",    max: 5, baseCost: 100, icon: "🧵",
    blurb: "Line survives longer in the red per level", apply: (s, lv) => { s.snapGrace += 0.35 * lv; } },
  { id: "wide-spool",     name: "Wide Spool",      max: 3, baseCost: 150, icon: "🌀",
    blurb: "+14 m of line before a fish escapes", apply: (s, lv) => { s.maxDistance += 14 * lv; } },
  { id: "soft-drag",      name: "Soft Drag",       max: 5, baseCost: 110, icon: "🎛️",
    blurb: "Tension climbs 8% slower per level", apply: (s, lv) => { s.tensionRise *= 1 - 0.08 * lv; } },
  { id: "lucky-net",      name: "Lucky Net",       max: 5, baseCost: 160, icon: "🍀",
    blurb: "+6% catch value per level", apply: (s, lv) => { s.valueMult *= 1 + 0.06 * lv; } },
  { id: "big-creel",      name: "Big Creel",       max: 3, baseCost: 220, icon: "🧺",
    blurb: "+2 casts every day per level", apply: (s, lv) => { s.castsPerDay += 2 * lv; } },
  { id: "echo-box",       name: "Echo Lure Box",   max: 2, baseCost: 260, icon: "🔔",
    blurb: "Forgives one wrong note per day, per level", apply: (s, lv) => { s.callForgiveness += lv; } },
  { id: "chum-bag",       name: "Chum Bag",        max: 3, baseCost: 140, icon: "🪣",
    blurb: "Bigger schools, rarer guests per level", apply: (s, lv) => { s.schoolSize += lv; s.rareBias *= 1 + 0.15 * lv; } },
  { id: "polarized-shades", name: "Polarized Shades", max: 1, baseCost: 300, icon: "🕶️",
    blurb: "See the rarest fish glow through the glare", apply: (s, lv) => { s.seeRarest = lv > 0; } },
  { id: "reinforced-reel", name: "Reinforced Reel", max: 5, baseCost: 130, icon: "⚙️",
    blurb: "Fish tire 12% faster in the green per level", apply: (s, lv) => { s.staminaDrain *= 1 + 0.12 * lv; } },
  { id: "golden-hook",    name: "Golden Hook",     max: 3, baseCost: 420, icon: "🪝",
    blurb: "Epic & legendary schools visit far more often", apply: (s, lv) => { s.rareBias *= 1 + 0.35 * lv; } },
  { id: "market-stall",   name: "Market Stall",    max: 3, baseCost: 350, icon: "🏪",
    blurb: "+10% day value at market per level", apply: (s, lv) => { s.valueMult *= 1 + 0.10 * lv; } },
];

export function upgradeById(id) {
  return UPGRADES.find((u) => u.id === id);
}

export function upgradeCost(upgrade, level) {
  return Math.round(upgrade.baseCost * Math.pow(1.75, level));
}

export function baseStats() {
  return {
    reelSpeed: 7.5,        // metres of line recovered per second while holding
    snapGrace: 0.7,        // seconds the line survives at full tension
    maxDistance: 46,       // metres before the fish is gone
    tensionRise: 1.0,      // multiplier on tension climb while reeling
    valueMult: 1.0,
    castsPerDay: 12,
    callForgiveness: 0,
    schoolSize: 4,
    rareBias: 1.0,
    seeRarest: false,
    staminaDrain: 1.0,
  };
}

export function deriveStats(ownedLevels) {
  const stats = baseStats();
  for (const upgrade of UPGRADES) {
    const level = ownedLevels[upgrade.id] || 0;
    if (level > 0) upgrade.apply(stats, level);
  }
  return stats;
}

export function buyUpgrade(state, upgradeId) {
  const upgrade = upgradeById(upgradeId);
  const level = state.upgrades[upgradeId] || 0;
  if (!upgrade || level >= upgrade.max) return { ok: false, reason: "maxed" };
  const cost = upgradeCost(upgrade, level);
  if (state.coins < cost) return { ok: false, reason: "coins", cost };
  state.coins -= cost;
  state.upgrades[upgradeId] = level + 1;
  state.stats = deriveStats(state.upgrades);
  state.upgradesBought = (state.upgradesBought || 0) + 1;
  return { ok: true, cost, level: level + 1 };
}
