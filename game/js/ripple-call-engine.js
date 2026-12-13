// ripple-call-engine.js — the heart of Ripplecall Angler (DOM-free).
// THE RULE: every school sings a 3-note ripple call — the call of its rarest
// fish. Answer the same three notes with your lure (keys 1-2-3) and that
// rarest fish comes to your hook. Answer wrong and the school scatters.
// Cast without calling and you take your chances with the whole school.

import { SPECIES, RARITIES, speciesInWater } from "./species-catalog.js";
import { WATERS, LURES } from "./waters-and-lures.js";
import { deriveStats } from "./shop-upgrades.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const NOTE_NAMES = ["Low", "Mid", "High"];
export const NOTE_FREQS = [392, 587, 880];

export function createAnglerState(seed = 7) {
  const state = {
    seed,
    rng: mulberry32(seed),
    day: 1,
    coins: 40,
    waterIndex: 0,
    lureIndex: 0,
    upgrades: {},
    stats: null,
    castsLeft: 12,
    dayCatches: [],        // today's landed fish: {speciesId, kg, value}
    dayValue: 0,
    dayTarget: dayTargetFor(1),
    log: {},                // speciesId -> {count, bestKg}
    rarityCounts: {},
    totalCatches: 0,
    lifetimeValue: 0,
    heaviestKg: 0,
    bestDayValue: 0,
    highestDayWon: 0,
    callStreak: 0,
    bestCallStreak: 0,
    scattersToday: 0,
    forgivenessLeft: 0,
    upgradesBought: 0,
    featsEarned: {},
    phase: "aim",           // aim | cast-power | waiting | bite | reeling | caught | escaped | day-end
    school: null,
    callProgress: 0,
    callState: "listening", // listening | called | scattered
    hooked: null,           // {species, kg, value, called}
    message: "",
    lastCatch: null,
    dayWon: false,
  };
  state.stats = deriveStats(state.upgrades);
  state.castsLeft = state.stats.castsPerDay;
  state.forgivenessLeft = state.stats.callForgiveness;
  spawnSchool(state);
  return state;
}

export function dayTargetFor(day) {
  return Math.round(380 * Math.pow(1.38, day - 1) / 10) * 10;
}

function pickWeighted(state, pool, bias) {
  let total = 0;
  const weights = pool.map((species) => {
    const rarity = RARITIES.find((r) => r.id === species.rarity);
    const rareBoost = species.rarity === "common" ? 1 : bias;
    const w = rarity.weight * rareBoost;
    total += w;
    return w;
  });
  let roll = state.rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function rarityRank(species) {
  return RARITIES.findIndex((r) => r.id === species.rarity);
}

// A school is a handful of fish in the current water. Its call is the call of
// the rarest member — answer it and that fish, not a random one, takes the hook.
export function spawnSchool(state) {
  const water = WATERS[state.waterIndex];
  const lure = LURES[state.lureIndex];
  const pool = speciesInWater(state.waterIndex);
  const scatterPenalty = Math.pow(0.6, Math.min(state.scattersToday || 0, 4));
  const bias = water.rareBias * lure.rareBias * state.stats.rareBias * scatterPenalty;
  const size = state.stats.schoolSize + Math.floor(state.rng() * 3);
  const members = [];
  for (let i = 0; i < size; i++) members.push(pickWeighted(state, pool, bias));
  members.sort((a, b) => rarityRank(b) - rarityRank(a) || b.value - a.value);
  state.school = { members, rarest: members[0], call: [...members[0].call] };
  state.callProgress = 0;
  state.callState = "listening";
  return state.school;
}

// Returns "progress" | "called" | "forgiven" | "scattered".
export function answerNote(state, note) {
  if (state.phase !== "aim" || state.callState !== "listening") return "ignored";
  const expected = state.school.call[state.callProgress];
  if (note === expected) {
    state.callProgress += 1;
    if (state.callProgress >= 3) {
      state.callState = "called";
      state.callStreak += 1;
      state.bestCallStreak = Math.max(state.bestCallStreak, state.callStreak);
      state.message = `${state.school.rarest.name} answers your call! Cast now.`;
      return "called";
    }
    return "progress";
  }
  if (state.forgivenessLeft > 0) {
    state.forgivenessLeft -= 1;
    state.callProgress = 0;
    state.message = "The Echo Box hums the pattern back — try again.";
    return "forgiven";
  }
  state.callState = "scattered";
  state.callStreak = 0;
  state.scattersToday += 1;
  state.message = "Wrong note — the school scatters!";
  return "scattered";
}

export function rollFishSize(state, species, castPower) {
  const [lo, hi] = species.kg;
  const luck = Math.pow(state.rng(), 1.6);            // big fish are rarer
  const powerBonus = 0.85 + castPower * 0.35;          // a longer cast finds bigger fish
  return Math.round((lo + (hi - lo) * luck) * powerBonus * 100) / 100;
}

export function fishValue(state, species, kg) {
  const water = WATERS[state.waterIndex];
  const lure = LURES[state.lureIndex];
  const sizeFactor = 0.7 + (kg / species.kg[1]) * 0.9;
  return Math.max(1, Math.round(species.value * sizeFactor * water.valueMult * lure.valueMult * state.stats.valueMult));
}

// Cast: if the call was answered, the rarest fish is hooked for certain.
// Otherwise a weighted-random member of the school may bite.
export function castLine(state, castPower) {
  if (state.phase !== "aim" || state.castsLeft <= 0) return null;
  state.castsLeft -= 1;
  const called = state.callState === "called";
  const species = called
    ? state.school.rarest
    : state.school.members[Math.floor(state.rng() * state.school.members.length)];
  const kg = rollFishSize(state, species, castPower);
  state.hooked = { species, kg, value: fishValue(state, species, kg), called, castPower };
  state.phase = "waiting";
  const lure = LURES[state.lureIndex];
  state.biteIn = (1.2 + state.rng() * 2.6) / lure.biteSpeed;
  state.biteWindow = 0.9;
  return state.hooked;
}

// Advance the waiting phase; returns "bite" when the fish strikes.
export function stepWaiting(state, dt) {
  if (state.phase !== "waiting") return null;
  state.biteIn -= dt;
  if (state.biteIn <= 0) {
    state.phase = "bite";
    state.biteTimer = state.biteWindow;
    return "bite";
  }
  return null;
}

// Strike during the bite window to set the hook; too slow and it is gone.
export function strikeHook(state) {
  if (state.phase !== "bite") return false;
  state.phase = "reeling";
  return true;
}

export function stepBiteWindow(state, dt) {
  if (state.phase !== "bite") return null;
  state.biteTimer -= dt;
  if (state.biteTimer <= 0) {
    state.phase = "escaped";
    state.message = "Too slow — the fish spits the hook.";
    return "escaped";
  }
  return null;
}

export function allSpeciesCount() {
  return SPECIES.length;
}
