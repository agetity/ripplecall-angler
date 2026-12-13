// main.js — run orchestration for Ripplecall Angler: the frame loop,
// keyboard/mouse input, panel routing, and the seeded screenshot states
// (?shot=cover|logshop|waters|dayend&seed=7) built through the game's own
// engine code paths so the screenshots are honest renders of real states.

import {
  createAnglerState, spawnSchool, answerNote, castLine, stepWaiting,
  strikeHook, stepBiteWindow, dayTargetFor,
} from "./ripple-call-engine.js";
import { startReel, stepReel } from "./reel-tension.js";
import { recordCatch, dayIsOver, closeDay, startNextDay, backToAim } from "./catch-log.js";
import { buyUpgrade } from "./shop-upgrades.js";
import { speciesById } from "./species-catalog.js";
import { WATERS, LURES, waterUnlocked, lureUnlocked } from "./waters-and-lures.js";
import {
  drawScene, hudHtml, dayStripHtml, controlsHtml, logShopHtml, watersHtml,
  caughtHtml, escapedHtml, dayEndHtml, helpHtml, titleHtml,
} from "./renderer.js";
import * as sfx from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
const shot = params.get("shot");

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const hudEl = document.getElementById("hud");
const stripEl = document.getElementById("daystrip");
const messageEl = document.getElementById("message");
const controlsEl = document.getElementById("controls");
const panelEl = document.getElementById("panel");

let state = createAnglerState(seed);
const ui = {
  panel: null,          // null | title | logshop | waters | help | caught | escaped | dayend
  power: null,          // cast power while charging
  powerDir: 1,
  holding: false,
  scatterTimer: 0,
  newFeats: [],
  messageUntil: 0,
  muted: false,
};

function say(text, seconds = 3.2) {
  state.message = text;
  ui.messageUntil = performance.now() / 1000 + seconds;
}

function refreshDom() {
  hudEl.innerHTML = hudHtml(state);
  stripEl.innerHTML = dayStripHtml(state);
  controlsEl.innerHTML = controlsHtml(state, ui);
  const panels = {
    title: () => titleHtml(state),
    logshop: () => logShopHtml(state),
    waters: () => watersHtml(state),
    help: () => helpHtml(),
    caught: () => caughtHtml(state, ui.newFeats),
    escaped: () => escapedHtml(state),
    dayend: () => dayEndHtml(state),
  };
  if (ui.panel && panels[ui.panel]) {
    panelEl.innerHTML = panels[ui.panel]();
    panelEl.classList.add("open");
  } else {
    panelEl.innerHTML = "";
    panelEl.classList.remove("open");
  }
  messageEl.textContent = performance.now() / 1000 < ui.messageUntil ? state.message : "";
}

function doAnswerNote(note) {
  const result = answerNote(state, note);
  if (result === "progress" || result === "called") {
    sfx.playNote(note);
    if (result === "called") {
      say(state.message);
      setTimeout(() => sfx.playCallPattern(state.school.call), 180);
    }
  } else if (result === "forgiven") {
    sfx.playNote(note);
    say(state.message);
  } else if (result === "scattered") {
    sfx.playScatter();
    say(state.message);
    ui.scatterTimer = 1.15;
  }
  refreshDom();
}

function doCast(power) {
  if (state.phase !== "aim" || ui.panel) return;
  if (state.castsLeft <= 0) { finishDay(); return; }
  const hooked = castLine(state, power);
  if (!hooked) return;
  ui.power = null;
  sfx.playCast();
  setTimeout(() => sfx.playSplash(false), 420);
  say(hooked.called
    ? `The ${hooked.species.name} rises to your lure…`
    : "Cast away — something in the school may bite…", 2.4);
  refreshDom();
}

function doStrike() {
  if (strikeHook(state)) {
    startReel(state);
    sfx.playSplash(true);
    say(`Hooked! ${state.hooked.species.name} — hold to reel, keep tension in the green!`, 2.6);
    refreshDom();
  }
}

function onFightEnd(outcome) {
  if (outcome === "caught") {
    const { entry, newFeats } = recordCatch(state);
    ui.newFeats = newFeats;
    sfx.playCatch(entry.rarity === "legendary");
    if (newFeats.length) setTimeout(() => sfx.playCoin(), 500);
    ui.panel = "caught";
  } else {
    state.message = outcome === "snapped"
      ? "The line snaps in the red — ease off when it surges!"
      : "It runs to the end of the spool and is gone.";
    if (outcome === "snapped") sfx.playSnap(); else sfx.playSplash(true);
    ui.panel = "escaped";
  }
  refreshDom();
}

function finishDay() {
  const { newFeats } = closeDay(state);
  ui.newFeats = newFeats;
  sfx.playDayEnd(state.dayWon);
  ui.panel = "dayend";
  refreshDom();
}

function doContinue() {
  ui.panel = null;
  ui.newFeats = [];
  if (dayIsOver(state)) { finishDay(); return; }
  backToAim(state);
  say(state.castsLeft > 0 ? "A new school drifts in, singing…" : "", 2.2);
  refreshDom();
}

function doNextDay() {
  ui.panel = null;
  startNextDay(state);
  say(`Day ${state.day} — target ${state.dayTarget.toLocaleString()}c in ${state.castsLeft} casts. Answer the calls!`, 3.6);
  refreshDom();
}

function handleAction(action, el) {
  if (action === "note") doAnswerNote(Number(el.dataset.note));
  else if (action === "cast") doCast(0.72);
  else if (action === "strike") doStrike();
  else if (action === "start") { ui.panel = null; say("Answer the school's 3-note call with keys 1-2-3!", 4); refreshDom(); }
  else if (action === "continue") doContinue();
  else if (action === "next-day") doNextDay();
  else if (action === "open-logshop") { if (state.phase === "aim") { ui.panel = "logshop"; refreshDom(); } }
  else if (action === "open-waters") { if (state.phase === "aim") { ui.panel = "waters"; refreshDom(); } }
  else if (action === "help") { ui.panel = "help"; refreshDom(); }
  else if (action === "close-panel") { ui.panel = null; refreshDom(); }
  else if (action === "buy") {
    const result = buyUpgrade(state, el.dataset.id);
    if (result.ok) { sfx.playCoin(); say(`Bought! ${el.dataset.id} is now level ${result.level}.`, 2.4); }
    refreshDom();
  } else if (action === "water") {
    const index = Number(el.dataset.index);
    if (waterUnlocked(WATERS[index], state.lifetimeValue)) {
      state.waterIndex = index;
      spawnSchool(state);
      say(`${WATERS[index].name} — a new school is singing.`, 2.6);
    }
    refreshDom();
  } else if (action === "lure") {
    const index = Number(el.dataset.index);
    if (lureUnlocked(LURES[index], state.totalCatches)) {
      state.lureIndex = index;
      say(`${LURES[index].name} tied on.`, 2.2);
    }
    refreshDom();
  }
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (el && !el.disabled) handleAction(el.dataset.action, el);
});

document.addEventListener("mousedown", (event) => {
  if (state.phase === "reeling" && !ui.panel) ui.holding = true;
  if (state.phase === "bite" && !event.target.closest("[data-action]")) doStrike();
});
document.addEventListener("mouseup", () => { ui.holding = false; });

document.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === "m") {
    ui.muted = !ui.muted;
    sfx.setMuted(ui.muted);
    say(ui.muted ? "Sound off." : "Sound on.", 1.6);
    refreshDom();
    return;
  }
  if (key === "r" && !shot) {
    state = createAnglerState(seed);
    ui.panel = "title";
    refreshDom();
    return;
  }
  if (ui.panel) {
    if (key === " " || key === "enter") {
      event.preventDefault();
      if (ui.panel === "title") handleAction("start", document.body);
      else if (ui.panel === "caught" || ui.panel === "escaped") doContinue();
      else if (ui.panel === "dayend") doNextDay();
      else { ui.panel = null; refreshDom(); }
    } else if (key === "escape" || key === "s" || key === "w" || key === "h") {
      ui.panel = null;
      refreshDom();
    }
    return;
  }
  if (key === "1" || key === "2" || key === "3") doAnswerNote(Number(key) - 1);
  else if (key === "s" && state.phase === "aim") { ui.panel = "logshop"; refreshDom(); }
  else if (key === "w" && state.phase === "aim") { ui.panel = "waters"; refreshDom(); }
  else if (key === "h") { ui.panel = "help"; refreshDom(); }
  else if (key === " ") {
    event.preventDefault();
    if (state.phase === "aim" && ui.power === null) { ui.power = 0; ui.powerDir = 1; }
    else if (state.phase === "bite") doStrike();
    else if (state.phase === "reeling") ui.holding = true;
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key !== " ") return;
  if (state.phase === "aim" && ui.power !== null && !ui.panel) doCast(Math.max(0.15, ui.power));
  ui.holding = false;
});

// ---------- seeded screenshot states, built via the engine itself ----------

function simulateCatch(speciesId, kg, called = true) {
  const species = speciesById(speciesId);
  state.hooked = { species, kg, value: 0, called, castPower: 0.7 };
  state.hooked.value = Math.round(species.value * (0.7 + (kg / species.kg[1]) * 0.9)
    * WATERS[state.waterIndex].valueMult * LURES[state.lureIndex].valueMult * state.stats.valueMult);
  recordCatch(state);
}

function buildHistory() {
  // A believable career so far: log entries, lifetime value, feats, gear —
  // all recorded through recordCatch / buyUpgrade, never typed into the DOM.
  const career = [
    ["pebble-minnow", 0.2], ["reed-darter", 0.4], ["clover-carp", 1.4], ["ditch-perch", 0.8],
    ["sunspill-guppy", 0.2], ["willow-shiner", 0.7], ["copper-koi", 2.6], ["mossback-bass", 3.1],
    ["puddle-trout", 1.1], ["silt-loach", 0.6], ["brine-sprat", 0.5], ["amber-bream", 2.0],
    ["glass-eel", 1.2], ["coral-blenny", 1.4], ["foamfin-fry", 0.3], ["velvet-catfish", 4.2],
    ["ribbon-pike", 3.4], ["mist-mullet", 2.2], ["thornfin-gar", 5.4], ["violet-knifefish", 2.6],
    ["opal-discus", 1.8], ["moonlace-angel", 1.6], ["gilded-arowana", 4.6], ["sapphire-sturgeon", 7.2],
    ["copper-koi", 3.0], ["mossback-bass", 3.6], ["clover-carp", 1.7], ["ribbon-pike", 3.9],
    ["thornfin-gar", 6.1], ["prismscale-pike", 9.4], ["aurora-salmon", 8.2],
  ];
  for (const [id, kg] of career) simulateCatch(id, kg);
  const bigWaterDays = [
    ["obsidian-marlin", 18.4], ["thunderbelly-tuna", 24.6], ["prismscale-pike", 12.5],
    ["aurora-salmon", 10.2], ["sapphire-sturgeon", 8.6], ["gilded-arowana", 5.8],
    ["obsidian-marlin", 15.1], ["ripple-king", 12.3],
  ];
  for (const [id, kg] of bigWaterDays) simulateCatch(id, kg);
  state.coins += 900; // market float from earlier days
  for (const id of ["carbon-rod", "carbon-rod", "braided-line", "soft-drag", "lucky-net", "chum-bag", "polarized-shades"]) {
    buyUpgrade(state, id);
  }
  state.bestCallStreak = 6;
  state.callStreak = 4;
}

function resetDay(day, castsUsed) {
  state.day = day;
  state.dayTarget = dayTargetFor(day);
  state.dayCatches = [];
  state.dayValue = 0;
  state.castsLeft = state.stats.castsPerDay - castsUsed;
  state.phase = "aim";
  state.hooked = null;
  state.reel = null;
}

function buildShotState(name) {
  buildHistory();
  if (name === "cover") {
    state.waterIndex = 5;               // Aurora Falls
    state.lureIndex = 2;                // Glass Minnow
    resetDay(4, 5);
    for (const [id, kg] of [["aurora-salmon", 9.1], ["gilded-arowana", 5.2], ["moonlace-angel", 1.9],
      ["prismscale-pike", 11.3], ["opal-discus", 2.1]]) simulateCatch(id, kg);
    spawnSchool(state);
    // Answer the call for real, cast, strike — then freeze mid-fight.
    for (const note of [...state.school.call]) answerNote(state, note);
    castLine(state, 0.82);
    state.phase = "bite";
    strikeHook(state);
    startReel(state);
    state.reel.distance = 21;
    state.reel.tension = 63;            // needle inside the green
    state.reel.stamina = state.reel.staminaMax * 0.58;
    state.reel.surgeWarn = 0;
    say(`Hooked! ${state.hooked.species.name} — hold to reel, keep tension in the green!`, 999);
  } else if (name === "logshop") {
    state.waterIndex = 3;
    state.lureIndex = 1;
    resetDay(4, 5);
    for (const [id, kg] of [["aurora-salmon", 9.1], ["gilded-arowana", 5.2], ["moonlace-angel", 1.9],
      ["prismscale-pike", 11.3], ["opal-discus", 2.1]]) simulateCatch(id, kg);
    spawnSchool(state);
    ui.panel = "logshop";
  } else if (name === "waters") {
    state.waterIndex = 4;
    state.lureIndex = 3;
    for (const [id, kg] of [["obsidian-marlin", 20.2], ["thunderbelly-tuna", 26.1],
      ["ripple-king", 14.0], ["prismscale-pike", 13.2]]) simulateCatch(id, kg);
    resetDay(5, 3);
    for (const [id, kg] of [["sapphire-sturgeon", 8.0], ["thornfin-gar", 6.4], ["violet-knifefish", 3.0]]) {
      simulateCatch(id, kg);
    }
    spawnSchool(state);
    ui.panel = "waters";
  } else if (name === "dayend") {
    state.waterIndex = 3;
    state.lureIndex = 2;
    resetDay(4, 12);
    for (const [id, kg] of [["copper-koi", 2.8], ["mossback-bass", 3.3], ["gilded-arowana", 5.6],
      ["moonlace-angel", 2.0], ["clover-carp", 1.6], ["opal-discus", 2.2], ["ribbon-pike", 4.0],
      ["prismscale-pike", 12.1], ["willow-shiner", 0.8]]) simulateCatch(id, kg);
    closeDay(state);
    ui.panel = "dayend";
  }
}

// ---------- frame loop ----------

let lastTime = performance.now();
let reelClickTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = shot ? 2.35 : now / 1000;

  if (!shot && !ui.panel) {
    if (ui.power !== null && state.phase === "aim") {
      ui.power += ui.powerDir * dt * 1.5;
      if (ui.power >= 1) { ui.power = 1; ui.powerDir = -1; }
      if (ui.power <= 0) { ui.power = 0; ui.powerDir = 1; }
      controlsEl.innerHTML = controlsHtml(state, ui);
    }
    if (ui.scatterTimer > 0) {
      ui.scatterTimer -= dt;
      if (ui.scatterTimer <= 0 && state.phase === "aim") {
        spawnSchool(state);
        say("A new school drifts in, singing a new call…", 2.4);
        refreshDom();
      }
    }
    if (state.phase === "waiting" && stepWaiting(state, dt) === "bite") {
      sfx.playBite();
      say("⚡ BITE! Strike now!", 1.2);
      refreshDom();
    } else if (state.phase === "bite" && stepBiteWindow(state, dt) === "escaped") {
      ui.panel = "escaped";
      refreshDom();
    } else if (state.phase === "reeling") {
      const outcome = stepReel(state, ui.holding, dt);
      if (ui.holding) {
        reelClickTimer -= dt;
        if (reelClickTimer <= 0) { sfx.playReelClick(); reelClickTimer = 0.09; }
      }
      if (outcome !== "fighting") onFightEnd(outcome);
      else controlsEl.innerHTML = controlsHtml(state, ui);
    }
    messageEl.textContent = now / 1000 < ui.messageUntil ? state.message : "";
  }

  drawScene(ctx, state, t);
  requestAnimationFrame(frame);
}

if (shot) {
  buildShotState(shot);
} else {
  ui.panel = "title";
}
refreshDom();
requestAnimationFrame(frame);
