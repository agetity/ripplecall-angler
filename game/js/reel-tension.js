// reel-tension.js — the fight on the end of the line (DOM-free).
// Hold to reel: the fish comes closer but tension climbs. Keep tension in
// the green zone and the fish tires; let it pin in the red and the line
// snaps; give it slack for too long and it runs to the end of the spool.
// Surges are telegraphed — ease off when the fish gathers itself.

import { WATERS, LURES } from "./waters-and-lures.js";

export function startReel(state) {
  const { species, kg, castPower } = state.hooked;
  const water = WATERS[state.waterIndex];
  const lure = LURES[state.lureIndex];
  const strength = species.strength * water.fightMult;
  state.reel = {
    distance: 16 + castPower * 18,          // metres of line out
    tension: 30,                            // 0..100
    greenLo: 42,
    greenHi: 74 + lure.greenBonus,
    stamina: 55 + strength * 16 + kg * 2,   // drains in the green
    staminaMax: 55 + strength * 16 + kg * 2,
    strength,
    redTime: 0,
    surgeIn: 2.2 + state.rng() * 2.4,
    surgeWarn: 0,
    surging: 0,
    fightTime: 0,
  };
  return state.reel;
}

// One simulation step. holding = player is holding reel (Space / mouse).
// Returns "fighting" | "caught" | "snapped" | "escaped".
export function stepReel(state, holding, dt) {
  const reel = state.reel;
  if (!reel) return "fighting";
  reel.fightTime += dt;

  // Surge cycle: warn, then the fish lunges — tension spikes if you hold.
  reel.surgeIn -= dt;
  if (reel.surgeIn <= 0.7 && reel.surgeWarn <= 0 && reel.surging <= 0) reel.surgeWarn = 0.7;
  if (reel.surgeWarn > 0) {
    reel.surgeWarn -= dt;
    if (reel.surgeWarn <= 0) { reel.surging = 0.85; }
  }
  const surging = reel.surging > 0;
  if (surging) {
    reel.surging -= dt;
    if (reel.surging <= 0) reel.surgeIn = 2.4 + state.rng() * 2.6;
  }

  const tired = reel.stamina <= 0;
  const pull = reel.strength * (tired ? 0.35 : 1) * (surging ? 2.1 : 1);

  if (holding) {
    const speed = state.stats.reelSpeed * (tired ? 1.5 : 1) * (surging ? 0.35 : 1);
    reel.distance -= speed * dt;
    reel.tension += (11 + pull * 3.6) * state.stats.tensionRise * dt;
  } else {
    reel.tension -= 34 * dt;
    // A fresh fish takes line back; a tired one drifts in.
    reel.distance += (tired ? -1.6 : pull * 0.85) * dt;
  }
  reel.tension = Math.max(0, Math.min(100, reel.tension));

  const inGreen = reel.tension >= reel.greenLo && reel.tension <= reel.greenHi;
  if (inGreen && holding) {
    reel.stamina = Math.max(0, reel.stamina - 9 * state.stats.staminaDrain * dt);
  } else if (!holding && !tired) {
    reel.stamina = Math.min(reel.staminaMax, reel.stamina + 2.2 * dt);
  }

  if (reel.tension >= 99) {
    reel.redTime += dt;
    if (reel.redTime >= state.stats.snapGrace) return finishFight(state, "snapped");
  } else {
    reel.redTime = Math.max(0, reel.redTime - dt * 2);
  }
  if (reel.distance <= 0) return finishFight(state, "caught");
  if (reel.distance >= state.stats.maxDistance) return finishFight(state, "escaped");
  return "fighting";
}

function finishFight(state, outcome) {
  state.phase = outcome === "caught" ? "caught" : "escaped";
  state.fightOutcome = outcome;
  return outcome;
}

export function tensionZone(reel) {
  if (!reel) return "slack";
  if (reel.tension >= 99) return "red";
  if (reel.tension > reel.greenHi) return "hot";
  if (reel.tension >= reel.greenLo) return "green";
  return "slack";
}
