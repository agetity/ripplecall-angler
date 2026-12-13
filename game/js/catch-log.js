// catch-log.js — counting the catch and closing the day (DOM-free).
// Every landed fish is counted, weighed, valued and written into the log;
// at dusk the day's worth is totalled against the market target.

import { dayTargetFor, spawnSchool } from "./ripple-call-engine.js";
import { checkFeats } from "./feats.js";

export function recordCatch(state) {
  const { species, kg, value, called } = state.hooked;
  const entry = { speciesId: species.id, name: species.name, rarity: species.rarity, kg, value, called };
  state.dayCatches.push(entry);
  state.dayValue += value;
  state.coins += value;
  state.lifetimeValue += value;
  state.totalCatches += 1;
  state.rarityCounts[species.rarity] = (state.rarityCounts[species.rarity] || 0) + 1;
  state.heaviestKg = Math.max(state.heaviestKg, kg);
  state.bestDayValue = Math.max(state.bestDayValue, state.dayValue);
  const logged = state.log[species.id] || { count: 0, bestKg: 0 };
  logged.count += 1;
  logged.bestKg = Math.max(logged.bestKg, kg);
  state.log[species.id] = logged;
  state.lastCatch = entry;
  return { entry, newFeats: checkFeats(state) };
}

export function dayIsOver(state) {
  return state.castsLeft <= 0 && (state.phase === "aim" || state.phase === "caught" || state.phase === "escaped");
}

export function closeDay(state) {
  state.dayWon = state.dayValue >= state.dayTarget;
  if (state.dayWon) state.highestDayWon = Math.max(state.highestDayWon, state.day);
  state.phase = "day-end";
  return { won: state.dayWon, newFeats: checkFeats(state) };
}

// Win: tomorrow's target rises. Lose: the market lowers it a little and you
// try the same day again — gear, log, coins and feats all carry over.
export function startNextDay(state) {
  if (state.dayWon) {
    state.day += 1;
    state.dayTarget = dayTargetFor(state.day);
  } else {
    state.dayTarget = Math.max(200, Math.round(state.dayTarget * 0.9 / 10) * 10);
  }
  state.dayCatches = [];
  state.dayValue = 0;
  state.scattersToday = 0;
  state.castsLeft = state.stats.castsPerDay;
  state.forgivenessLeft = state.stats.callForgiveness;
  state.phase = "aim";
  state.hooked = null;
  state.reel = null;
  spawnSchool(state);
}

export function backToAim(state) {
  state.phase = "aim";
  state.hooked = null;
  state.reel = null;
  spawnSchool(state);
}

export function daySummary(state) {
  const best = state.dayCatches.reduce((a, c) => (c.value > (a?.value || 0) ? c : a), null);
  return {
    day: state.day,
    caught: state.dayCatches.length,
    value: state.dayValue,
    target: state.dayTarget,
    won: state.dayValue >= state.dayTarget,
    best,
    speciesToday: new Set(state.dayCatches.map((c) => c.speciesId)).size,
  };
}
