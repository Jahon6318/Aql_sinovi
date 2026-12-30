// Local persistence for scores, streaks, Brain Age, achievements & settings

const STORAGE_KEY = 'miya_sinovi_v1';

export const GAME_IDS = ['calc', 'memory', 'logic', 'attention', 'visual', 'reaction'];

export const RANKS = [
  { minXp: 0, title: 'Yangi boshlovchi' },
  { minXp: 300, title: 'Qiziquvchan' },
  { minXp: 800, title: 'Zukko' },
  { minXp: 1600, title: 'Bilimdon' },
  { minXp: 2800, title: 'Strateg' },
  { minXp: 4500, title: 'Daho' },
  { minXp: 7000, title: 'Afsona' },
];

export const ACHIEVEMENTS = [
  { id: 'first_game', icon: '★', title: 'Birinchi qadam', desc: 'Istalgan mashqni yakunlang' },
  { id: 'try_all', icon: '◈', title: 'Har tomonlama', desc: '6 ta kategoriyani sinab ko‘ring' },
  { id: 'combo_8', icon: '⚡', title: 'Tezkor aql', desc: '8× kombo seriyasiga erishing' },
  { id: 'streak_3', icon: '🔥', title: 'Barqarorlik', desc: '3 kun ketma-ket mashq qiling' },
  { id: 'daily_done', icon: '☀', title: 'Kunlik g‘olib', desc: 'Kunlik mashg‘ulotni tugating' },
  { id: 'brain_test', icon: '🧠', title: 'Miya yoshi', desc: 'To‘liq Miya Testini topshiring' },
  { id: 'stress_ok', icon: '🛡', title: 'Temir asab', desc: 'Stress Testida 60%+ oling' },
  { id: 'high_power', icon: '👑', title: 'Miya ustasi', desc: '1500+ XP to‘plang' },
];

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

function defaultState() {
  return {
    playerName: '',
    xp: 0,
    gamesPlayed: 0,
    streak: 0,
    lastPlayDate: null,
    dailyCompletedDate: null,
    dailyScore: 0,
    brainAge: null,
    bestStress: 0,
    maxComboEver: 0,
    bestScores: {
      calc: 0,
      memory: 0,
      logic: 0,
      attention: 0,
      visual: 0,
      reaction: 0,
    },
    categoryPower: {
      calc: 0,
      memory: 0,
      logic: 0,
      attention: 0,
      visual: 0,
      reaction: 0,
    },
    dailyLog: {}, // { 'YYYY-MM-DD': { games: number, xp: number } }
    achievements: [],
    settings: {
      sound: true,
      haptics: true,
      theme: 'auto', // 'auto' | 'light' | 'dark'
      difficulty: 'medium', // 'easy' | 'medium' | 'hard'
    },
  };
}

let state = loadState();

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      bestScores: { ...base.bestScores, ...(parsed.bestScores || {}) },
      categoryPower: { ...base.categoryPower, ...(parsed.categoryPower || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      dailyLog: parsed.dailyLog || {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function getState() {
  return state;
}

export function resetState() {
  const keepName = state.playerName;
  const keepTheme = state.settings.theme;
  state = defaultState();
  state.playerName = keepName;
  state.settings.theme = keepTheme;
  saveState();
  return state;
}

export function updateSettings(partial) {
  state.settings = { ...state.settings, ...partial };
  saveState();
}

export function setPlayerName(name) {
  state.playerName = String(name || '').trim().slice(0, 28);
  saveState();
}

export function getRank(xp = state.xp) {
  let current = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

export function getBrainPower() {
  const vals = GAME_IDS.map((id) => state.categoryPower[id] || 0);
  const sum = vals.reduce((a, b) => a + b, 0);
  return Math.round(sum / GAME_IDS.length);
}

export function getWeakestCategory() {
  const played = GAME_IDS.filter((id) => state.categoryPower[id] > 0);
  if (played.length < 2) {
    return GAME_IDS.find((id) => !state.categoryPower[id]) || 'calc';
  }
  return GAME_IDS.reduce((weakest, id) =>
    (state.categoryPower[id] || 0) < (state.categoryPower[weakest] || 0) ? id : weakest,
    GAME_IDS[0]
  );
}

export function getDailyGamesSeeded(dateStr = todayKey()) {
  // Deterministic 3-game trio for the current day
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  const pool = [...GAME_IDS];
  const picked = [];
  for (let i = 0; i < 3; i++) {
    const idx = (hash + i * 7) % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

function touchStreakAndLog(xpEarned) {
  const t = todayKey();
  if (state.lastPlayDate !== t) {
    if (state.lastPlayDate === yesterdayKey()) {
      state.streak = (state.streak || 0) + 1;
    } else {
      state.streak = 1;
    }
    state.lastPlayDate = t;
  }
  if (!state.dailyLog[t]) state.dailyLog[t] = { games: 0, xp: 0 };
  state.dailyLog[t].games += 1;
  state.dailyLog[t].xp += xpEarned;
}

function unlockAchievement(id, newlyUnlocked) {
  if (!state.achievements.includes(id)) {
    state.achievements.push(id);
    newlyUnlocked.push(id);
  }
}

function checkGeneralAchievements(newlyUnlocked) {
  if (state.gamesPlayed >= 1) unlockAchievement('first_game', newlyUnlocked);
  if (GAME_IDS.every((id) => state.bestScores[id] > 0)) unlockAchievement('try_all', newlyUnlocked);
  if (state.maxComboEver >= 8) unlockAchievement('combo_8', newlyUnlocked);
  if (state.streak >= 3) unlockAchievement('streak_3', newlyUnlocked);
  if (state.dailyCompletedDate) unlockAchievement('daily_done', newlyUnlocked);
  if (state.brainAge !== null) unlockAchievement('brain_test', newlyUnlocked);
  if (state.bestStress >= 60) unlockAchievement('stress_ok', newlyUnlocked);
  if (state.xp >= 1500) unlockAchievement('high_power', newlyUnlocked);
}

export function normalizeScoreToPercent(gameId, score, difficulty = 'medium') {
  const mult = difficulty === 'easy' ? 0.85 : difficulty === 'hard' ? 1.15 : 1;
  const target = ({
    calc: 1200,
    memory: 900,
    logic: 900,
    attention: 1200,
    visual: 1000,
    reaction: 1000,
  }[gameId] || 1000) * mult;
  return Math.max(5, Math.min(100, Math.round((score / target) * 100)));
}

export function recordSingleGame(gameId, result, difficulty = 'medium') {
  const prevBest = state.bestScores[gameId] || 0;
  const isNewRecord = result.score > prevBest;
  if (isNewRecord) state.bestScores[gameId] = result.score;

  const pct = normalizeScoreToPercent(gameId, result.score, difficulty);
  const oldPow = state.categoryPower[gameId] || 0;
  state.categoryPower[gameId] = oldPow === 0 ? pct : Math.round(oldPow * 0.6 + pct * 0.4);

  const xpEarned = Math.max(25, Math.round(result.score / 10) + (isNewRecord ? 35 : 0));
  state.xp += xpEarned;
  state.gamesPlayed += 1;
  if ((result.maxCombo || 0) > state.maxComboEver) state.maxComboEver = result.maxCombo;

  touchStreakAndLog(xpEarned);
  const newlyUnlocked = [];
  checkGeneralAchievements(newlyUnlocked);
  saveState();

  return { isNewRecord, xpEarned, pct, newlyUnlocked };
}

export function recordDailyWorkout(breakdown, totalScore) {
  const avgPct = Math.round(breakdown.reduce((a, b) => a + b.pct, 0) / Math.max(1, breakdown.length));
  const t = todayKey();
  const firstToday = state.dailyCompletedDate !== t;
  state.dailyCompletedDate = t;
  state.dailyScore = avgPct;

  const bonusXp = firstToday ? 120 : 40;
  const xpEarned = bonusXp + Math.round(totalScore / 15);
  state.xp += xpEarned;

  touchStreakAndLog(xpEarned);
  const newlyUnlocked = [];
  checkGeneralAchievements(newlyUnlocked);
  saveState();

  return { avgPct, xpEarned, firstToday, newlyUnlocked };
}

export function recordBrainTest(breakdown) {
  const avgPct = Math.round(breakdown.reduce((a, b) => a + b.pct, 0) / Math.max(1, breakdown.length));
  // Brain age scales from 62 down to 20 based on average score percent
  const brainAge = Math.max(20, Math.min(62, Math.round(62 - avgPct * 0.42)));
  state.brainAge = brainAge;

  const xpEarned = 180;
  state.xp += xpEarned;
  touchStreakAndLog(xpEarned);
  const newlyUnlocked = [];
  checkGeneralAchievements(newlyUnlocked);
  saveState();

  return { avgPct, brainAge, xpEarned, newlyUnlocked };
}

export function recordStressTest(score, accuracy, composurePct) {
  const isNewRecord = composurePct > state.bestStress;
  if (isNewRecord) state.bestStress = composurePct;
  const xpEarned = 80 + Math.round(score / 12);
  state.xp += xpEarned;
  state.gamesPlayed += 1;
  touchStreakAndLog(xpEarned);
  const newlyUnlocked = [];
  checkGeneralAchievements(newlyUnlocked);
  saveState();
  return { isNewRecord, xpEarned, newlyUnlocked };
}

export function getLast7Days() {
  const dayNames = ['Yak', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
  const list = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = todayKey(d);
    const entry = state.dailyLog[key] || { games: 0, xp: 0 };
    list.push({
      key,
      label: dayNames[d.getDay()],
      games: entry.games,
      xp: entry.xp,
    });
  }
  return list;
}
