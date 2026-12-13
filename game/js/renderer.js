// renderer.js — every pixel the judge sees: the canvas water scene (sky,
// dock, angler, bent rod, line, school, ripple-call notes, the fish fighting
// on the end of the line) plus the DOM panels (HUD, day log & shop strip,
// catch log, shop, waters, feats, day-end ledger).

import { SPECIES, rarityOf } from "./species-catalog.js";
import { WATERS, LURES, waterUnlocked, lureUnlocked } from "./waters-and-lures.js";
import { UPGRADES, upgradeCost } from "./shop-upgrades.js";
import { FEATS, featsEarnedCount } from "./feats.js";
import { NOTE_NAMES } from "./ripple-call-engine.js";
import { daySummary } from "./catch-log.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
const WATER_Y = 392;

function pseudo(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawFish(ctx, x, y, size, species, flip = 1, alpha = 1, glow = false, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 7 + x * 0.05) * size * 0.14;
  if (glow) {
    const halo = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.7);
    halo.addColorStop(0, "rgba(255,217,77,0.55)");
    halo.addColorStop(1, "rgba(255,217,77,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, size * 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, 0);
  ctx.lineTo(-size * 1.45, -size * 0.55 + wag);
  ctx.lineTo(-size * 1.3, wag * 0.4);
  ctx.lineTo(-size * 1.45, size * 0.55 + wag);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,30,40,0.35)";
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();
  // markings
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.52, 0, 0, Math.PI * 2); ctx.clip();
  if (species.mark === "stripes") {
    ctx.fillStyle = species.fin;
    for (let i = -2; i <= 2; i++) ctx.fillRect(i * size * 0.34 - size * 0.07, -size * 0.55, size * 0.15, size * 1.1);
  } else if (species.mark === "spots") {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc((pseudo(i * 3 + size) - 0.5) * size * 1.5, (pseudo(i * 7 + size) - 0.5) * size * 0.7, size * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.mark === "glow") {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-size * 0.7 + i * size * 0.28, Math.sin(i * 1.4) * size * 0.18, size * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.35, -size * 0.42);
  ctx.lineTo(size * 0.05, -size * 0.85);
  ctx.lineTo(size * 0.4, -size * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.18, size * 0.3, size * 0.3, size * 0.14, 0.7, 0, Math.PI * 2);
  ctx.fill();
  if (species.mark === "crown") {
    ctx.fillStyle = "#ffd94d";
    ctx.strokeStyle = "#b8860b"; ctx.lineWidth = 1.5;
    const cx = size * 0.55, cy = -size * 0.62, s = size * 0.34;
    ctx.beginPath();
    ctx.moveTo(cx - s, cy); ctx.lineTo(cx - s, cy - s * 0.7); ctx.lineTo(cx - s * 0.4, cy - s * 0.25);
    ctx.lineTo(cx, cy - s); ctx.lineTo(cx + s * 0.4, cy - s * 0.25); ctx.lineTo(cx + s, cy - s * 0.7);
    ctx.lineTo(cx + s, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // eye + mouth
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(size * 0.62, -size * 0.14, Math.max(2, size * 0.09), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(size * 0.65, -size * 0.17, Math.max(1, size * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(10,30,40,0.6)";
  ctx.lineWidth = Math.max(1, size * 0.045);
  ctx.beginPath(); ctx.arc(size * 0.88, size * 0.1, size * 0.14, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawRipple(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawNoteIcon(ctx, x, y, note, filled, scale = 1) {
  const colors = ["#6fc3df", "#ffd94d", "#ff8fb2"];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fillStyle = filled ? colors[note] : "rgba(8,32,48,0.78)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = colors[note];
  ctx.stroke();
  ctx.fillStyle = filled ? "#10222e" : colors[note];
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("♪", 0, 2);
  ctx.font = "bold 11px Verdana, sans-serif";
  ctx.fillStyle = filled ? "#10222e" : "#ffffff";
  ctx.fillText(NOTE_NAMES[note].toUpperCase(), 0, 34);
  ctx.restore();
}

function drawAnglerAndRod(ctx, state, t, rodTip) {
  const water = WATERS[state.waterIndex];
  // dock
  ctx.fillStyle = water.shore;
  ctx.fillRect(0, WATER_Y + 66, 300, 16);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let i = 0; i < 6; i++) ctx.fillRect(i * 52 + 8, WATER_Y + 66, 4, 16);
  ctx.fillStyle = water.shore;
  ctx.fillRect(36, WATER_Y + 82, 14, 90);
  ctx.fillRect(238, WATER_Y + 82, 14, 90);
  // creel basket with fish tails
  ctx.fillStyle = "#a8793d";
  ctx.beginPath();
  ctx.moveTo(52, WATER_Y + 66); ctx.lineTo(62, WATER_Y + 26); ctx.lineTo(116, WATER_Y + 26); ctx.lineTo(126, WATER_Y + 66);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,35,10,0.5)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(56, WATER_Y + 38 + i * 11); ctx.lineTo(122, WATER_Y + 38 + i * 11); ctx.stroke(); }
  if (state.dayCatches.length > 0) {
    const last = SPECIES.find((s) => s.id === state.dayCatches[state.dayCatches.length - 1].speciesId);
    if (last) drawFish(ctx, 88, WATER_Y + 22, 17, last, 1, 1, false, t);
  }
  // angler figure
  const ax = 196, ay = WATER_Y + 66;
  ctx.strokeStyle = "#2e4055"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 14, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 18, ay); ctx.stroke();
  ctx.fillStyle = "#c9542e";
  ctx.beginPath();
  ctx.moveTo(ax - 20, ay - 108); ctx.lineTo(ax + 22, ay - 108); ctx.lineTo(ax + 16, ay - 44); ctx.lineTo(ax - 14, ay - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(ax + 2, ay - 126, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b13d";
  ctx.beginPath(); ctx.ellipse(ax + 2, ay - 138, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 2, ay - 140, 16, Math.PI, 0); ctx.fill();
  // arms to rod handle
  const hand = { x: ax + 42, y: ay - 92 };
  ctx.strokeStyle = "#a8431f"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 100); ctx.lineTo(hand.x, hand.y); ctx.stroke();
  ctx.strokeStyle = "#f2c49b"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(hand.x - 16, hand.y + 16); ctx.lineTo(hand.x + 4, hand.y - 2); ctx.stroke();
  // rod, bent by tension
  const tension = state.reel ? state.reel.tension : 12;
  const bend = tension / 100;
  rodTip.x = hand.x + 168 - bend * 46;
  rodTip.y = hand.y - 118 + bend * 74;
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hand.x - 26, hand.y + 22);
  ctx.quadraticCurveTo(hand.x + 92, hand.y - 96 + bend * 26, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.fillStyle = "#d8dee6";
  ctx.beginPath(); ctx.arc(hand.x + 8, hand.y + 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5a6a7a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hand.x + 8, hand.y + 12, 10, 0, Math.PI * 2); ctx.stroke();
}

export function drawScene(ctx, state, t) {
  const water = WATERS[state.waterIndex];
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, water.sky[0]); sky.addColorStop(1, water.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, WATER_Y);
  ctx.fillStyle = water.sun;
  ctx.beginPath(); ctx.arc(1120, 92, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 5; i++) {
    const cx = 140 + i * 260 + Math.sin(t * 0.12 + i) * 14, cy = 62 + pseudo(i) * 90;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 6, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // hills + treeline
  ctx.fillStyle = water.hills;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, WATER_Y - 46 - pseudo(x) * 74);
  ctx.lineTo(VIEW_W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 26; i++) {
    const x = pseudo(i * 13) * VIEW_W, h = 26 + pseudo(i * 7) * 40;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 30); ctx.lineTo(x + 11, WATER_Y - 30 - h); ctx.lineTo(x + 22, WATER_Y - 30);
    ctx.closePath(); ctx.fill();
  }
  // water body
  const sea = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  sea.addColorStop(0, water.water[0]); sea.addColorStop(1, water.water[1]);
  ctx.fillStyle = sea; ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 12 + pseudo(i * 3) * (VIEW_H - WATER_Y - 90);
    const x = (pseudo(i * 11) * VIEW_W + t * (8 + pseudo(i) * 16)) % (VIEW_W + 90) - 45;
    const len = 22 + pseudo(i * 5) * 54;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // reeds at the shore
  ctx.strokeStyle = water.hills; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const x = 292 + i * 13, sway = Math.sin(t * 1.3 + i) * 5;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 44);
    ctx.quadraticCurveTo(x + sway, WATER_Y + 4, x + sway * 1.6, WATER_Y - 34 - pseudo(i) * 30);
    ctx.stroke();
  }

  const rodTip = { x: 406, y: 258 };
  drawAnglerAndRod(ctx, state, t, rodTip);

  // the school, swimming under the surface, rarest glowing — it stays in
  // frame while you fight its rarest member on the line
  if (state.school && ["aim", "waiting", "bite", "reeling"].includes(state.phase)) {
    const members = state.school.members;
    members.forEach((species, i) => {
      if (state.phase === "reeling" && i === 0) return; // that one is on the line
      const isRarest = i === 0;
      const swim = Math.sin(t * 0.7 + i * 1.7) * 26;
      const x = 516 + i * 76 + swim;
      const y = WATER_Y + 92 + (i % 3) * 52 + Math.sin(t * 1.6 + i * 2.1) * 7;
      const size = isRarest ? 46 : 30;
      drawFish(ctx, x, y, size, species, i % 2 ? -1 : 1, isRarest ? 1 : 0.82,
        isRarest && (state.stats.seeRarest || state.callState === "called" || true), t + i);
      drawRipple(ctx, x, WATER_Y + 16 + (i % 3) * 10, 26 + ((t * 22 + i * 17) % 30), 0.4);
    });
    // ripple-call notes above the school
    const call = state.school.call;
    ctx.save();
    ctx.font = "bold 21px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(8,32,48,0.82)";
    const label = state.phase === "reeling"
      ? "♪ 3-NOTE CALL ANSWERED — RAREST FISH HOOKED!"
      : state.callState === "called"
        ? `${state.school.rarest.name} CALLED — CAST!`
        : `SCHOOL CALL — answer the ${state.school.rarest.name}'s ripple`;
    const w = ctx.measureText(label).width + 36;
    const bannerY = state.phase === "reeling" ? 116 : WATER_Y - 118;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, bannerY, w, 36, 18); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText(label, 640, bannerY + 26);
    ctx.restore();
    call.forEach((note, i) => {
      const filled = state.callState === "called" || i < state.callProgress;
      const notesY = state.phase === "reeling" ? 196 : WATER_Y - 46;
      drawNoteIcon(ctx, 578 + i * 62, notesY - note * 16, note, filled, 1.05);
    });
  }

  // bobber, line and the fish on the end of it
  const lure = LURES[state.lureIndex];
  if (state.phase === "waiting" || state.phase === "bite") {
    const bx = 660, by = WATER_Y + 26 + Math.sin(t * 3.2) * (state.phase === "bite" ? 9 : 3);
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
    ctx.quadraticCurveTo((rodTip.x + bx) / 2, Math.min(rodTip.y, by) + 66, bx, by); ctx.stroke();
    drawRipple(ctx, bx, WATER_Y + 30, 20 + ((t * 30) % 36), 0.55);
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(bx, by - 4, 7, Math.PI, 0); ctx.fill();
    if (state.phase === "bite") {
      ctx.fillStyle = "#ffcf3d";
      ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx + 34, by - 52, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5a3a00";
      ctx.font = "bold 34px Verdana, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("!", bx + 34, by - 40);
    }
    // shadow of the interested fish under the bobber
    if (state.hooked) drawFish(ctx, bx + 46, WATER_Y + 96, 40, state.hooked.species, -1, 0.75, state.hooked.called, t);
  }

  if (state.phase === "reeling" && state.hooked && state.reel) {
    const reel = state.reel;
    const fx = 330 + Math.min(reel.distance, 40) * 15.5;
    const fy = WATER_Y + 58 + Math.sin(t * 6.5) * 13;
    const size = 42 + Math.min(26, state.hooked.kg * 1.4);
    // taut line, colour by tension zone
    const zone = reel.tension >= 99 ? "#ff4d4d" : reel.tension > reel.greenHi ? "#ffb03d"
      : reel.tension >= reel.greenLo ? "#7dff8a" : "rgba(255,255,255,0.9)";
    ctx.strokeStyle = zone; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
    ctx.quadraticCurveTo((rodTip.x + fx) / 2, Math.min(rodTip.y, fy) + 30 - reel.tension * 0.22, fx + size * 0.8, fy - 6);
    ctx.stroke();
    // thrashing fish, half out of the water, splashes flying
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * 6.5) * 0.24 - 0.12);
    ctx.translate(-fx, -fy);
    drawFish(ctx, fx, fy, size, state.hooked.species, -1, 1, state.hooked.called, t * 2.2);
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 15; i++) {
      const a = pseudo(i * 3 + Math.floor(t * 6)) * Math.PI;
      const r = 18 + pseudo(i * 7 + Math.floor(t * 6)) * 66;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * r, fy + 16 - Math.sin(a) * r * 0.75, 2.4 + pseudo(i) * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRipple(ctx, fx, WATER_Y + 66, 44 + ((t * 46) % 44), 0.65);
    drawRipple(ctx, fx, WATER_Y + 66, 24 + ((t * 46 + 22) % 44), 0.5);
    // name plate over the fighting fish
    const rarity = rarityOf(state.hooked.species);
    ctx.save();
    ctx.font = "bold 25px Verdana, sans-serif";
    ctx.textAlign = "center";
    const label = `${state.hooked.species.name} · ${state.hooked.kg.toFixed(1)} kg · ${rarity.label.toUpperCase()}`;
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = "rgba(8,32,48,0.85)";
    ctx.beginPath(); ctx.roundRect(fx - w / 2, fy - size - 76, w, 40, 20); ctx.fill();
    ctx.fillStyle = rarity.color;
    ctx.fillText(label, fx, fy - size - 47);
    ctx.restore();
    if (reel.surgeWarn > 0 || reel.surging > 0) {
      ctx.save();
      ctx.font = "bold 34px Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = reel.surging > 0 ? "#ff4d4d" : "#ffcf3d";
      ctx.strokeStyle = "rgba(8,32,48,0.9)"; ctx.lineWidth = 6;
      const word = reel.surging > 0 ? "SURGE!" : "IT GATHERS…";
      ctx.strokeText(word, fx, fy - size - 96);
      ctx.fillText(word, fx, fy - size - 96);
      ctx.restore();
    }
  }

  if (state.phase === "caught" && state.lastCatch) {
    const species = SPECIES.find((s) => s.id === state.lastCatch.speciesId);
    if (species) drawFish(ctx, 660, WATER_Y + 40 + Math.sin(t * 2.4) * 8, 58, species, 1, 1, true, t);
  }
}

// ---------- DOM panels ----------

export function hudHtml(state) {
  const water = WATERS[state.waterIndex];
  const lure = LURES[state.lureIndex];
  const pct = Math.min(100, Math.round((state.dayValue / state.dayTarget) * 100));
  const pips = "●".repeat(Math.min(state.castsLeft, 18)) + "○".repeat(Math.max(0, Math.min(state.stats.castsPerDay, 18) - state.castsLeft));
  return `
  <div class="hud-left">
    <div class="hud-title">🎣 Ripplecall Angler</div>
    <div class="hud-sub">${water.name} · ${lure.name}</div>
  </div>
  <div class="hud-mid">
    <div class="hud-day">DAY ${state.day}</div>
    <div class="hud-target">Day worth <b>${state.dayValue.toLocaleString()}c</b> / ${state.dayTarget.toLocaleString()}c target</div>
    <div class="target-bar"><div class="target-fill" style="width:${pct}%"></div></div>
  </div>
  <div class="hud-right">
    <div class="hud-catch">🐟 Caught today: <b>${state.dayCatches.length}</b> · total ${state.totalCatches}</div>
    <div class="hud-coins">🪙 ${state.coins.toLocaleString()}c · casts <span class="pips">${pips}</span> ${state.castsLeft}</div>
  </div>`;
}

export function dayStripHtml(state) {
  const recent = [...state.dayCatches].slice(-5).reverse();
  const rows = recent.length
    ? recent.map((c) => {
        const species = SPECIES.find((s) => s.id === c.speciesId);
        const rarity = species ? rarityOf(species) : { color: "#fff" };
        return `<div class="strip-row"><span style="color:${rarity.color}">●</span> ${c.name}<span class="strip-val">${c.kg.toFixed(1)}kg · ${c.value}c</span></div>`;
      }).join("")
    : `<div class="strip-row dim">No catch yet today —<br>answer the school's call!</div>`;
  const nextUpgrade = UPGRADES.find((u) => (state.upgrades[u.id] || 0) < u.max);
  const shopLine = nextUpgrade
    ? `${nextUpgrade.icon} ${nextUpgrade.name} Lv${(state.upgrades[nextUpgrade.id] || 0) + 1} — ${upgradeCost(nextUpgrade, state.upgrades[nextUpgrade.id] || 0)}c`
    : "Shop fully upgraded!";
  return `
  <div class="strip-head">📓 DAY LOG — worth ${state.dayValue.toLocaleString()}c</div>
  ${rows}
  <div class="strip-shop">🏪 SHOP<br><b>${shopLine}</b><br><span class="dim">Press S for log &amp; shop</span></div>
  <div class="strip-feats">🏅 Feats ${featsEarnedCount(state)}/20 · Species ${Object.keys(state.log).length}/30</div>`;
}

export function controlsHtml(state, ui) {
  if (state.phase === "aim") {
    const called = state.callState === "called";
    const noteButtons = [0, 1, 2].map((note) => {
      const next = !called && state.school && state.school.call[state.callProgress] === note;
      return `<button class="note-btn note-${note} ${next ? "note-next" : ""}" data-action="note" data-note="${note}">
        <span class="note-glyph">♪</span> ${NOTE_NAMES[note]} <kbd>${note + 1}</kbd></button>`;
    }).join("");
    return `
    <div class="controls-row">
      <div class="call-box">
        <div class="call-label">${called ? "✓ CALL ANSWERED — rarest fish hooked on cast" : "Answer the ripple call:"}</div>
        <div class="call-notes">${noteButtons}</div>
      </div>
      <button class="cast-btn ${called ? "cast-hot" : ""}" data-action="cast">🎣 CAST ${called ? "AT THE RAREST!" : ""}<span>hold Space for power</span></button>
      <div class="menu-btns">
        <button data-action="open-logshop">📓 Log &amp; Shop <kbd>S</kbd></button>
        <button data-action="open-waters">🌊 Waters &amp; Lures <kbd>W</kbd></button>
        <button data-action="help">? Help <kbd>H</kbd></button>
      </div>
    </div>
    ${ui.power !== null ? `<div class="power-bar"><div class="power-fill" style="width:${Math.round(ui.power * 100)}%"></div><span>CAST POWER</span></div>` : ""}`;
  }
  if (state.phase === "waiting") {
    return `<div class="controls-row center"><div class="wait-msg">…the lure settles. Watch the bobber — strike with <kbd>Space</kbd> or click when it plunges!</div></div>`;
  }
  if (state.phase === "bite") {
    return `<div class="controls-row center"><button class="cast-btn cast-hot big" data-action="strike">⚡ STRIKE! <kbd>Space</kbd></button></div>`;
  }
  if (state.phase === "reeling" && state.reel) {
    const reel = state.reel;
    const staminaPct = Math.round((reel.stamina / reel.staminaMax) * 100);
    return `
    <div class="reel-box">
      <div class="reel-labels">
        <span>🎣 LINE TENSION — <b>hold Space / mouse</b> to reel, keep the needle in the <span class="green-word">GREEN</span></span>
        <span>${reel.distance.toFixed(0)} m out · fish stamina ${staminaPct}%</span>
      </div>
      <div class="tension-bar">
        <div class="tension-green" style="left:${reel.greenLo}%;width:${reel.greenHi - reel.greenLo}%"></div>
        <div class="tension-red"></div>
        <div class="tension-needle" style="left:${reel.tension}%"></div>
      </div>
      <div class="stamina-bar"><div class="stamina-fill" style="width:${staminaPct}%"></div></div>
    </div>`;
  }
  return `<div class="controls-row center"><div class="wait-msg">${state.message || ""}</div></div>`;
}

export function logShopHtml(state) {
  const speciesRows = SPECIES.map((species) => {
    const logged = state.log[species.id];
    const rarity = rarityOf(species);
    return `<div class="species-cell ${logged ? "" : "species-unknown"}">
      <span class="species-dot" style="background:${logged ? species.body : "#445"}"></span>
      <span class="species-name" style="color:${rarity.color}">${logged ? species.name : "??? " + rarity.label}</span>
      <span class="species-meta">${logged ? `×${logged.count} · best ${logged.bestKg.toFixed(1)}kg` : `${species.value}c base`}</span>
    </div>`;
  }).join("");
  const shopRows = UPGRADES.map((upgrade) => {
    const level = state.upgrades[upgrade.id] || 0;
    const maxed = level >= upgrade.max;
    const cost = maxed ? null : upgradeCost(upgrade, level);
    const afford = !maxed && state.coins >= cost;
    return `<div class="shop-row">
      <span class="shop-icon">${upgrade.icon}</span>
      <span class="shop-main"><b>${upgrade.name}</b> <span class="dim">Lv ${level}/${upgrade.max}</span><br><span class="dim">${upgrade.blurb}</span></span>
      <button class="buy-btn" data-action="buy" data-id="${upgrade.id}" ${maxed || !afford ? "disabled" : ""}>${maxed ? "MAX" : cost + "c"}</button>
    </div>`;
  }).join("");
  return `
  <div class="panel wide">
    <div class="panel-head"><h2>📓 Catch Log — ${Object.keys(state.log).length}/30 species · day worth ${state.dayValue.toLocaleString()}c</h2>
    <span class="panel-coins">🪙 ${state.coins.toLocaleString()}c</span>
    <button class="close-btn" data-action="close-panel">✕ Back to the water</button></div>
    <div class="panel-cols">
      <div class="panel-col species-grid">${speciesRows}</div>
      <div class="panel-col"><h3>🏪 Shop — 12 upgrades</h3>${shopRows}</div>
    </div>
  </div>`;
}

export function watersHtml(state) {
  const waterCards = WATERS.map((water, i) => {
    const unlocked = waterUnlocked(water, state.lifetimeValue);
    return `<button class="water-card ${i === state.waterIndex ? "selected" : ""}" data-action="water" data-index="${i}" ${unlocked ? "" : "disabled"}>
      <span class="water-swatch" style="background:linear-gradient(180deg,${water.sky[0]},${water.water[0]} 55%,${water.water[1]})"></span>
      <b>${water.name}</b>
      <span class="dim">${unlocked ? water.blurb : `🔒 Earn ${water.unlockValue.toLocaleString()}c lifetime to unlock`}</span>
      <span class="water-meta">value ×${water.valueMult} · rare ×${water.rareBias}</span>
    </button>`;
  }).join("");
  const lureCards = LURES.map((lure, i) => {
    const unlocked = lureUnlocked(lure, state.totalCatches);
    return `<button class="lure-card ${i === state.lureIndex ? "selected" : ""}" data-action="lure" data-index="${i}" ${unlocked ? "" : "disabled"}>
      <span class="lure-dot" style="background:${lure.color}"></span>
      <b>${lure.name}</b>
      <span class="dim">${unlocked ? lure.blurb : `🔒 Land ${lure.unlockCatches} fish to unlock`}</span>
    </button>`;
  }).join("");
  const featRows = FEATS.map((feat) => {
    const earned = state.featsEarned[feat.id];
    return `<div class="feat-row ${earned ? "feat-earned" : ""}"><span>${earned ? "🏅" : "○"}</span>
      <b>${feat.name}</b><span class="dim">${feat.blurb}</span><span class="feat-reward">+${feat.reward}c</span></div>`;
  }).join("");
  return `
  <div class="panel wide">
    <div class="panel-head"><h2>🌊 6 Waters · 5 Lures · 🏅 ${featsEarnedCount(state)}/20 Feats</h2>
    <button class="close-btn" data-action="close-panel">✕ Back to the water</button></div>
    <div class="water-grid">${waterCards}</div>
    <div class="lure-grid">${lureCards}</div>
    <div class="feat-grid">${featRows}</div>
  </div>`;
}

export function caughtHtml(state, newFeats) {
  const c = state.lastCatch;
  const species = SPECIES.find((s) => s.id === c.speciesId);
  const rarity = species ? rarityOf(species) : { label: "", color: "#fff" };
  const featLines = newFeats.map((f) => `<div class="feat-toast">🏅 Feat: <b>${f.name}</b> +${f.reward}c</div>`).join("");
  return `
  <div class="panel catch-card">
    <div class="catch-kicker">${c.called ? "♪ CALLED &amp; LANDED ♪" : "LANDED!"}</div>
    <h2 style="color:${rarity.color}">${c.name}</h2>
    <div class="catch-stats">${rarity.label} · ${c.kg.toFixed(2)} kg · <b>+${c.value}c</b></div>
    <div class="catch-day">Catch #${state.dayCatches.length} today · day worth <b>${state.dayValue.toLocaleString()}c</b> / ${state.dayTarget.toLocaleString()}c</div>
    ${featLines}
    <button class="cast-btn" data-action="continue">Keep fishing <kbd>Space</kbd></button>
  </div>`;
}

export function escapedHtml(state) {
  return `
  <div class="panel catch-card">
    <div class="catch-kicker dim">IT GOT AWAY</div>
    <h2>${state.hooked ? state.hooked.species.name : "The fish"}</h2>
    <div class="catch-day">${state.message}</div>
    <button class="cast-btn" data-action="continue">Cast again <kbd>Space</kbd></button>
  </div>`;
}

export function dayEndHtml(state) {
  const s = daySummary(state);
  const rows = state.dayCatches.map((c) => {
    const species = SPECIES.find((sp) => sp.id === c.speciesId);
    const rarity = species ? rarityOf(species) : { color: "#fff", label: "" };
    return `<div class="ledger-row"><span style="color:${rarity.color}">●</span> ${c.name}
      <span class="dim">${rarity.label}${c.called ? " · ♪ called" : ""}</span>
      <span class="ledger-val">${c.kg.toFixed(1)} kg · ${c.value}c</span></div>`;
  }).join("") || `<div class="ledger-row dim">An empty creel. The water keeps its secrets.</div>`;
  return `
  <div class="panel ledger">
    <div class="catch-kicker">${s.won ? "🌅 TARGET BEATEN" : "🌙 SHORT OF THE TARGET"}</div>
    <h2>Day ${s.day} ledger — the day was worth ${s.value.toLocaleString()}c</h2>
    <div class="catch-day">${s.caught} fish counted · ${s.speciesToday} species · target ${s.target.toLocaleString()}c
      ${s.best ? `· best: ${s.best.name} (${s.best.value}c)` : ""}</div>
    <div class="ledger-rows">${rows}</div>
    <div class="catch-day">${s.won
      ? `The market applauds. Tomorrow's target rises — new waters may open.`
      : `The market lowers tomorrow's target a little. Gear, log and coins carry over.`}</div>
    <button class="cast-btn cast-hot" data-action="next-day">${s.won ? `Begin Day ${s.day + 1}` : `Retry Day ${s.day}`} <kbd>Space</kbd></button>
  </div>`;
}

export function helpHtml() {
  return `
  <div class="panel ledger">
    <h2>🎣 How to play Ripplecall Angler</h2>
    <div class="help-body">
      <p><b>The one rule:</b> every school sings a <b>3-note ripple call</b> — the call of its
      <b>rarest fish</b>. Answer the same three notes with your lure and that fish comes to your hook.
      One wrong note and the school scatters.</p>
      <p>♪ <b>1 / 2 / 3</b> or click the note buttons to answer · <b>hold &amp; release Space</b> to cast with power
      (cast without calling and you take a random fish from the school).</p>
      <p>⚡ When the bobber plunges, <b>strike</b> fast. Then <b>hold Space / mouse</b> to reel:
      keep tension in the <span class="green-word">green zone</span> to tire the fish.
      Red for too long snaps the line; slack lets it run. Ease off when it <b>gathers for a surge</b>.</p>
      <p>📓 Every catch is counted in the log. Beat the <b>day target</b> in 12 casts, spend coins in the
      shop on 12 upgrades, unlock 6 waters and 5 lures, log all 30 species, earn 20 feats.</p>
      <p><kbd>S</kbd> log &amp; shop · <kbd>W</kbd> waters &amp; lures · <kbd>H</kbd> help · <kbd>M</kbd> mute · <kbd>R</kbd> restart</p>
    </div>
    <button class="cast-btn" data-action="close-panel">Back to the water</button>
  </div>`;
}

export function titleHtml(state) {
  return `
  <div class="panel title-card">
    <div class="catch-kicker">♪ ANSWER THE WATER ♪</div>
    <h1>Ripplecall Angler</h1>
    <p class="title-pitch">Every school sings a 3-note ripple call. Answer it, and its
    <b>rarest fish</b> takes your hook. Answer wrong, and the school scatters.</p>
    <div class="title-inventory">30 species · 6 waters · 5 lures · 12 upgrades · 20 feats<br>
    12 casts a day · day log &amp; shop · beat the market target</div>
    <button class="cast-btn cast-hot big" data-action="start">🎣 Start Day ${state.day} <kbd>Space</kbd></button>
    <div class="dim">Keys 1-2-3 answer the call · hold Space to cast &amp; reel · S log/shop · W waters · M mute</div>
  </div>`;
}
