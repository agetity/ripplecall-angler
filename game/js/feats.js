// feats.js — the 20 feats. Each feat watches one honest counter on the
// angler state and pays a coin bonus the moment it first comes true.

export const FEATS = [
  { id: "first-catch",    name: "First Catch",        reward: 25,   blurb: "Land your first fish",              test: (s) => s.totalCatches >= 1 },
  { id: "ten-catches",    name: "Creel Filler",       reward: 60,   blurb: "Land 10 fish in total",             test: (s) => s.totalCatches >= 10 },
  { id: "fifty-catches",  name: "Old Hand",           reward: 220,  blurb: "Land 50 fish in total",             test: (s) => s.totalCatches >= 50 },
  { id: "hundred-fifty",  name: "Dock Legend",        reward: 600,  blurb: "Land 150 fish in total",            test: (s) => s.totalCatches >= 150 },
  { id: "first-rare",     name: "Purple Glint",       reward: 80,   blurb: "Land your first Rare fish",         test: (s) => (s.rarityCounts.rare || 0) >= 1 },
  { id: "first-epic",     name: "Orange Hour",        reward: 250,  blurb: "Land your first Epic fish",         test: (s) => (s.rarityCounts.epic || 0) >= 1 },
  { id: "first-legend",   name: "King Caller",        reward: 700,  blurb: "Land your first Legendary fish",    test: (s) => (s.rarityCounts.legendary || 0) >= 1 },
  { id: "three-legends",  name: "Court of Currents",  reward: 1500, blurb: "Land 3 Legendary fish",             test: (s) => (s.rarityCounts.legendary || 0) >= 3 },
  { id: "ten-species",    name: "Field Guide I",      reward: 120,  blurb: "Log 10 different species",          test: (s) => Object.keys(s.log).length >= 10 },
  { id: "twenty-species", name: "Field Guide II",     reward: 400,  blurb: "Log 20 different species",          test: (s) => Object.keys(s.log).length >= 20 },
  { id: "all-species",    name: "Complete Almanac",   reward: 2000, blurb: "Log all 30 species",                test: (s) => Object.keys(s.log).length >= 30 },
  { id: "call-streak-5",  name: "Perfect Pitch",      reward: 180,  blurb: "Answer 5 ripple calls in a row",    test: (s) => s.bestCallStreak >= 5 },
  { id: "call-streak-12", name: "Siren of the Shallows", reward: 650, blurb: "Answer 12 ripple calls in a row", test: (s) => s.bestCallStreak >= 12 },
  { id: "big-day-1000",   name: "Thousand-Coin Day",  reward: 200,  blurb: "Earn 1,000c of catch in one day",   test: (s) => s.bestDayValue >= 1000 },
  { id: "big-day-2500",   name: "Market Day Miracle", reward: 700,  blurb: "Earn 2,500c of catch in one day",   test: (s) => s.bestDayValue >= 2500 },
  { id: "heavy-fish",     name: "Heavy Lifting",      reward: 160,  blurb: "Land a fish of 10 kg or more",      test: (s) => s.heaviestKg >= 10 },
  { id: "win-day-3",      name: "Three Dawns",        reward: 150,  blurb: "Beat the day target on Day 3",      test: (s) => s.highestDayWon >= 3 },
  { id: "win-day-7",      name: "Week of Water",      reward: 550,  blurb: "Beat the day target on Day 7",      test: (s) => s.highestDayWon >= 7 },
  { id: "gear-up",        name: "Gear Up",            reward: 200,  blurb: "Buy 5 shop upgrades",               test: (s) => (s.upgradesBought || 0) >= 5 },
  { id: "all-waters",     name: "Six Waters",         reward: 800,  blurb: "Unlock all 6 waters",               test: (s) => s.lifetimeValue >= 9000 },
];

export function checkFeats(state) {
  const newlyEarned = [];
  for (const feat of FEATS) {
    if (!state.featsEarned[feat.id] && feat.test(state)) {
      state.featsEarned[feat.id] = true;
      state.coins += feat.reward;
      newlyEarned.push(feat);
    }
  }
  return newlyEarned;
}

export function featsEarnedCount(state) {
  return Object.keys(state.featsEarned).length;
}
