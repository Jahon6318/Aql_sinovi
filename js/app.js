// Main Application Controller for "Miya Sinovi" Telegram Mini App

import {
  initTelegram,
  getTelegramUser,
  getTelegramTheme,
  syncTelegramChrome,
  setBackButton,
  setHapticsEnabled,
  haptic,
  shareResult,
  isTelegramApp,
} from './telegram.js';
import { sfx, setSoundEnabled } from './audio.js';
import {
  getState,
  updateSettings,
  setPlayerName,
  resetState,
  getRank,
  getBrainPower,
  getWeakestCategory,
  getDailyGamesSeeded,
  todayKey,
  recordSingleGame,
  recordDailyWorkout,
  recordBrainTest,
  recordStressTest,
  normalizeScoreToPercent,
  getLast7Days,
  ACHIEVEMENTS,
  GAME_IDS,
} from './storage.js';
import { GAMES_META, getGameMeta, mountMiniGame, mountStressTest } from './games.js';
import {
  ICONS,
  coachAvatarSVG,
  buildRadarSVG,
  showToast,
  openModal,
} from './ui.js';

const viewRoot = document.getElementById('view-root');
const bottomNav = document.getElementById('bottom-nav');
const btnBack = document.getElementById('btn-back');
const headerBrand = document.getElementById('header-brand');
const headerPageTitle = document.getElementById('header-page-title');
const btnSound = document.getElementById('btn-sound');
const btnTheme = document.getElementById('btn-theme');

let currentTab = 'home';
let activeRunner = null;
let sessionTimer = null;

function stopActiveGame() {
  if (sessionTimer) {
    clearInterval(sessionTimer);
    clearTimeout(sessionTimer);
    sessionTimer = null;
  }
  if (activeRunner) {
    activeRunner.destroy();
    activeRunner = null;
  }
}

function resolveTheme() {
  const pref = getState().settings.theme;
  if (pref === 'light' || pref === 'dark') return pref;
  return getTelegramTheme();
}

function applyTheme() {
  const theme = resolveTheme();
  document.documentElement.setAttribute('data-theme', theme);
  syncTelegramChrome(theme);
  btnTheme.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
}

function applyAudioAndHaptics() {
  const s = getState().settings;
  setSoundEnabled(s.sound);
  setHapticsEnabled(s.haptics);
  btnSound.innerHTML = s.sound ? ICONS.soundOn : ICONS.soundOff;
}

function getDisplayName() {
  const tgUser = getTelegramUser();
  if (tgUser?.firstName) return tgUser.firstName;
  const saved = getState().playerName;
  if (saved) return saved;
  return 'Chempion';
}

function setHeaderMode({ showBack = false, title = '', hideNav = false, gameMode = false, onBack = null }) {
  btnBack.classList.toggle('hidden', !showBack);
  headerBrand.classList.toggle('hidden', Boolean(title));
  headerPageTitle.classList.toggle('hidden', !title);
  headerPageTitle.textContent = title;
  bottomNav.classList.toggle('hidden', hideNav);
  viewRoot.classList.toggle('game-active', gameMode);
  btnBack.onclick = onBack || (() => navigateTab('home'));
  setBackButton(showBack, onBack || (() => navigateTab('home')));
}

function setActiveNavTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.nav-tab').forEach((el) => {
    el.classList.toggle('active', el.dataset.tab === tab);
  });
}

function getCoachTip() {
  const st = getState();
  const weakId = getWeakestCategory();
  const weakMeta = getGameMeta(weakId);

  if (st.gamesPlayed === 0) {
    return {
      mood: 'happy',
      text: 'Xush kelibsiz! Bugun Kunlik Mashg‘ulot bilan boshlang va miya kuchingizni sinang.',
    };
  }
  if (st.dailyCompletedDate !== todayKey()) {
    return {
      mood: 'think',
      text: `Kunlik mashg‘ulot sizni kutmoqda! Bugun ${weakMeta.short.toLowerCase()} yo‘nalishini kuchaytirish ayni muddao.`,
    };
  }
  if (st.streak >= 3) {
    return {
      mood: 'wow',
      text: `Barakalla! ${st.streak} kunlik seriya! Endi ${weakMeta.title} rekordini yangilashga urinib ko‘ring.`,
    };
  }
  return {
    mood: 'happy',
    text: `Ajoyib sur’at! Keyingi mashq sifatida «${weakMeta.title}» o‘yinini tavsiya qilaman.`,
  };
}

function formatDiffLabel(diff) {
  return diff === 'easy' ? 'Oson' : diff === 'hard' ? 'Qiyin' : 'O‘rta';
}

// ============================================================================
// TAB ROUTING
// ============================================================================
function navigateTab(tab) {
  stopActiveGame();
  setActiveNavTab(tab);
  viewRoot.scrollTop = 0;
  if (tab === 'home') renderHome();
  else if (tab === 'games') renderGamesList();
  else if (tab === 'stats') renderStats();
  else if (tab === 'settings') renderSettings();
}

// ============================================================================
// HOME VIEW
// ============================================================================
function renderHome() {
  setHeaderMode({ showBack: false, title: '', hideNav: false, gameMode: false });
  const st = getState();
  const name = getDisplayName();
  const { current: rank } = getRank(st.xp);
  const power = getBrainPower();
  const dailyIds = getDailyGamesSeeded();
  const dailyDone = st.dailyCompletedDate === todayKey();
  const coach = getCoachTip();

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="greeting-row">
        <div>
          <div class="greeting-title">Salom, ${escapeHtml(name)}!</div>
          <div class="rank-pill">${rank.title} · ${st.xp} XP</div>
        </div>
        <div class="streak-chip" title="Ketma-ket kunlar">
          <span class="flame">${ICONS.flame}</span>
          <span>${st.streak} kun</span>
        </div>
      </div>

      <div class="stats-strip">
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--primary);">${power}%</div>
          <div class="mini-stat-label">Miya quvvati</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--cat-attention);">${st.brainAge ? `${st.brainAge}` : '—'}</div>
          <div class="mini-stat-label">Miya yoshi</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--cat-calc);">${st.gamesPlayed}</div>
          <div class="mini-stat-label">Mashqlar</div>
        </div>
      </div>

      <section class="hero-card">
        <div class="hero-content">
          <div class="hero-badge">${dailyDone ? 'Bugun bajarildi ✓' : 'Kunlik vazifa · 3 ta mashq'}</div>
          <h2 class="hero-title">${dailyDone ? `Kunlik natija: ${st.dailyScore}%` : 'Kunlik Mashg‘ulot'}</h2>
          <p class="hero-desc">${dailyDone
            ? 'Zo‘r! Bugungi rejani bajardingiz. Natijani yaxshilash uchun yana urinib ko‘ring.'
            : 'Har kuni 2 daqiqalik 3 ta mini-o‘yin orqali xotira, diqqat va mantiqni charxlang.'}</p>
          <div class="hero-pills">
            ${dailyIds.map((id) => `<span class="hero-pill">${getGameMeta(id).short}</span>`).join('')}
          </div>
          <button type="button" class="btn btn-hero btn-block" id="btn-start-daily">
            ${ICONS.play}
            <span>${dailyDone ? 'Qayta boshlash' : 'Mashg‘ulotni boshlash'}</span>
          </button>
        </div>
      </section>

      <div class="coach-card">
        <div class="coach-avatar">${coachAvatarSVG(coach.mood)}</div>
        <div>
          <div class="coach-name">Ustoz Ziyo</div>
          <div class="coach-text">${coach.text}</div>
        </div>
      </div>

      <div class="section-head">
        <h3 class="section-title">Maxsus testlar</h3>
      </div>
      <div class="special-grid">
        <button type="button" class="special-card" id="btn-brain-test">
          <div class="special-icon brain">${ICONS.brain}</div>
          <div class="special-title">Miya Testi</div>
          <div class="special-desc">6 yo‘nalish bo‘yicha Miya Yoshini aniqlang</div>
        </button>
        <button type="button" class="special-card" id="btn-stress-test">
          <div class="special-icon stress">${ICONS.stress}</div>
          <div class="special-title">Stress Testi</div>
          <div class="special-desc">Bosim ostida tezlik va bosiqlik sinovi</div>
        </button>
      </div>

      <div class="section-head">
        <h3 class="section-title">Tezkor mashqlar</h3>
        <button type="button" class="section-link" id="btn-see-all">Barchasi →</button>
      </div>
      <div class="games-grid">
        ${GAMES_META.map((g) => renderGameCard(g, st.bestScores[g.id] || 0)).join('')}
      </div>
    </div>
  `;

  viewRoot.querySelector('#btn-start-daily').onclick = () => {
    sfx.tap();
    haptic('light');
    startDailyWorkout();
  };
  viewRoot.querySelector('#btn-brain-test').onclick = () => {
    sfx.tap();
    haptic('light');
    startBrainTest();
  };
  viewRoot.querySelector('#btn-stress-test').onclick = () => {
    sfx.tap();
    haptic('light');
    openStressBriefing();
  };
  viewRoot.querySelector('#btn-see-all').onclick = () => {
    sfx.tap();
    navigateTab('games');
  };
  bindGameCards();
}

function renderGameCard(g, best) {
  return `
    <button type="button" class="game-card" data-game-id="${g.id}">
      <div class="game-card-top">
        <div class="game-icon" style="background:linear-gradient(135deg, ${g.color}, ${g.colorDark});">${g.icon}</div>
        <span class="cat-chip" style="background:${g.soft};color:${g.colorDark};">${g.short}</span>
      </div>
      <div class="game-title">${g.title}</div>
      <div class="game-desc">${g.desc}</div>
      <div class="game-best">
        <span>Rekord</span>
        <strong>${best} ball</strong>
      </div>
    </button>
  `;
}

function bindGameCards() {
  viewRoot.querySelectorAll('.game-card').forEach((card) => {
    card.onclick = () => {
      sfx.tap();
      haptic('select');
      openGameBriefing(card.dataset.gameId);
    };
  });
}

// ============================================================================
// GAMES LIST VIEW
// ============================================================================
function renderGamesList() {
  setHeaderMode({ showBack: false, title: 'Barcha mashqlar', hideNav: false, gameMode: false });
  const st = getState();
  const diff = st.settings.difficulty;

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="question-label" style="text-align:left;margin:0 0 6px;">Qiyinlik darajasi</div>
      <div class="diff-tabs" role="tablist">
        ${['easy', 'medium', 'hard'].map((d) => `
          <button type="button" class="diff-tab ${diff === d ? 'active' : ''}" data-diff="${d}">${formatDiffLabel(d)}</button>
        `).join('')}
      </div>
      <div class="games-grid">
        ${GAMES_META.map((g) => renderGameCard(g, st.bestScores[g.id] || 0)).join('')}
      </div>
    </div>
  `;

  viewRoot.querySelectorAll('.diff-tab').forEach((btn) => {
    btn.onclick = () => {
      sfx.tap();
      haptic('select');
      updateSettings({ difficulty: btn.dataset.diff });
      renderGamesList();
    };
  });
  bindGameCards();
}

// ============================================================================
// BRIEFING & SINGLE GAME FLOW
// ============================================================================
function openGameBriefing(gameId) {
  stopActiveGame();
  const g = getGameMeta(gameId);
  const st = getState();
  const diff = st.settings.difficulty;
  setHeaderMode({
    showBack: true,
    title: g.title,
    hideNav: true,
    gameMode: false,
    onBack: () => navigateTab(currentTab),
  });

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="briefing-card">
        <div class="briefing-icon" style="background:linear-gradient(135deg, ${g.color}, ${g.colorDark});">${g.icon}</div>
        <h2 class="briefing-title">${g.title}</h2>
        <p class="briefing-desc">${g.desc}</p>

        <div class="briefing-meta">
          <div class="b-meta-item">
            <div class="b-meta-val">${g.duration}s</div>
            <div class="b-meta-lbl">Vaqt</div>
          </div>
          <div class="b-meta-item">
            <div class="b-meta-val">${st.bestScores[g.id] || 0}</div>
            <div class="b-meta-lbl">Rekord</div>
          </div>
          <div class="b-meta-item">
            <div class="b-meta-val">${st.categoryPower[g.id] || 0}%</div>
            <div class="b-meta-lbl">Ko‘rsatkich</div>
          </div>
        </div>

        <div class="diff-tabs">
          ${['easy', 'medium', 'hard'].map((d) => `
            <button type="button" class="diff-tab ${diff === d ? 'active' : ''}" data-diff="${d}">${formatDiffLabel(d)}</button>
          `).join('')}
        </div>

        <button type="button" class="btn btn-primary btn-block" id="btn-play-now">
          ${ICONS.play}
          <span>Boshlash</span>
        </button>
      </div>
    </div>
  `;

  viewRoot.querySelectorAll('.diff-tab').forEach((btn) => {
    btn.onclick = () => {
      sfx.tap();
      haptic('select');
      updateSettings({ difficulty: btn.dataset.diff });
      viewRoot.querySelectorAll('.diff-tab').forEach((b) => b.classList.toggle('active', b === btn));
    };
  });

  viewRoot.querySelector('#btn-play-now').onclick = () => {
    sfx.go();
    haptic('medium');
    runSingleGame(gameId);
  };
}

function runSingleGame(gameId) {
  stopActiveGame();
  const g = getGameMeta(gameId);
  const diff = getState().settings.difficulty;
  setHeaderMode({
    showBack: true,
    title: g.title,
    hideNav: true,
    gameMode: true,
    onBack: () => confirmExitGame(() => navigateTab(currentTab)),
  });

  activeRunner = mountMiniGame({
    container: viewRoot,
    gameId,
    difficulty: diff,
    onFinish: (result) => {
      activeRunner = null;
      const saved = recordSingleGame(gameId, result, diff);
      if (saved.isNewRecord && result.score > 0) sfx.record();
      else sfx.finish();
      haptic('success');
      notifyAchievements(saved.newlyUnlocked);
      renderSingleResult(g, result, saved);
    },
  });
}

function renderSingleResult(g, result, saved) {
  setHeaderMode({
    showBack: true,
    title: 'Natija',
    hideNav: true,
    gameMode: false,
    onBack: () => navigateTab(currentTab),
  });

  const mood = saved.pct >= 75 ? 'wow' : saved.pct >= 45 ? 'happy' : 'think';
  const comment = saved.isNewRecord
    ? 'Yangi shaxsiy rekord! Siz chegaralarni yengib o‘tdingiz!'
    : saved.pct >= 75
      ? 'Ajoyib natija! Bu yo‘nalishda juda kuchlisiz.'
      : saved.pct >= 45
        ? 'Yaxshi mashq! Yana bir marta urinib, rekordni yangilang.'
        : 'Boshlanishi yomon emas! Diqqatni jamlab qayta urinib ko‘ring.';

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="result-card">
        ${saved.isNewRecord && result.score > 0 ? `<div class="result-record-badge">★ Yangi rekord!</div>` : ''}
        <div style="font-size:13px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">${g.title}</div>
        <div class="result-score-big">${result.score}</div>
        <div style="font-size:13px;font-weight:700;color:var(--primary);">+${saved.xpEarned} XP · Samaradorlik ${saved.pct}%</div>

        <div class="result-grid">
          <div class="res-stat">
            <div class="res-stat-val" style="color:var(--success);">${result.correctCount}</div>
            <div class="res-stat-lbl">To‘g‘ri</div>
          </div>
          <div class="res-stat">
            <div class="res-stat-val">${result.accuracy}%</div>
            <div class="res-stat-lbl">Aniqlik</div>
          </div>
          <div class="res-stat">
            <div class="res-stat-val" style="color:var(--cat-calc);">${result.maxCombo}×</div>
            <div class="res-stat-lbl">Max kombo</div>
          </div>
        </div>
      </div>

      <div class="coach-card">
        <div class="coach-avatar">${coachAvatarSVG(mood)}</div>
        <div>
          <div class="coach-name">Ustoz Ziyo</div>
          <div class="coach-text">${comment}</div>
        </div>
      </div>

      <div class="btn-stack">
        <button type="button" class="btn btn-primary btn-block" id="btn-retry">${ICONS.refresh}<span>Yana o‘ynash</span></button>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" id="btn-share">${ICONS.share}<span>Ulashish</span></button>
          <button type="button" class="btn btn-secondary" id="btn-home">Bosh sahifa</button>
        </div>
      </div>
    </div>
  `;

  viewRoot.querySelector('#btn-retry').onclick = () => {
    sfx.go();
    runSingleGame(g.id);
  };
  viewRoot.querySelector('#btn-home').onclick = () => navigateTab('home');
  viewRoot.querySelector('#btn-share').onclick = () => handleShare(
    `Miya Sinovi — ${g.title}\nNatijam: ${result.score} ball (${result.accuracy}% aniqlik, ${result.maxCombo}× kombo)!\nMeni yenga olasizmi?`
  );
}

// ============================================================================
// MULTI-GAME PLAYLIST (Kunlik Mashg‘ulot & Miya Testi)
// ============================================================================
function startDailyWorkout() {
  runPlaylist({
    mode: 'daily',
    title: 'Kunlik Mashg‘ulot',
    gameIds: getDailyGamesSeeded(),
    perGameSec: 30,
  });
}

function startBrainTest() {
  runPlaylist({
    mode: 'brain',
    title: 'Miya Testi',
    gameIds: [...GAME_IDS],
    perGameSec: 20,
  });
}

function runPlaylist({ mode, title, gameIds, perGameSec }) {
  stopActiveGame();
  const diff = getState().settings.difficulty;
  const results = [];
  let idx = 0;

  const runNext = () => {
    if (idx >= gameIds.length) {
      finishPlaylist();
      return;
    }
    const gId = gameIds[idx];
    const g = getGameMeta(gId);

    setHeaderMode({
      showBack: true,
      title: `${title} (${idx + 1}/${gameIds.length})`,
      hideNav: true,
      gameMode: true,
      onBack: () => confirmExitGame(() => navigateTab('home')),
    });

    // Brief 2-second countdown interstitial
    let count = 2;
    viewRoot.innerHTML = `
      <div class="interstitial fade-in">
        <div class="interstitial-step">${idx + 1}-bosqich / ${gameIds.length}</div>
        <div class="briefing-icon" style="background:linear-gradient(135deg, ${g.color}, ${g.colorDark});">${g.icon}</div>
        <h2 class="briefing-title">${g.title}</h2>
        <p class="briefing-desc" style="margin-bottom:8px;">${g.desc}</p>
        <div class="interstitial-count" id="icount">${count}</div>
      </div>
    `;
    sfx.tick();

    sessionTimer = setInterval(() => {
      count -= 1;
      const el = viewRoot.querySelector('#icount');
      if (count > 0) {
        if (el) el.textContent = String(count);
        sfx.tick();
      } else {
        clearInterval(sessionTimer);
        sessionTimer = null;
        sfx.go();
        activeRunner = mountMiniGame({
          container: viewRoot,
          gameId: gId,
          difficulty: diff,
          durationOverride: perGameSec,
          labelBadge: `${idx + 1}/${gameIds.length} · ${g.short}`,
          onFinish: (res) => {
            activeRunner = null;
            const normalized = normalizeScoreToPercent(gId, Math.round(res.score * (g.duration / perGameSec)), diff);
            recordSingleGame(gId, { ...res, score: Math.round(res.score * (g.duration / perGameSec)) }, diff);
            results.push({ gameId: gId, meta: g, rawScore: res.score, pct: normalized, accuracy: res.accuracy });
            idx++;
            runNext();
          },
        });
      }
    }, 850);
  };

  const finishPlaylist = () => {
    const totalScore = results.reduce((s, r) => s + r.rawScore, 0);
    setHeaderMode({
      showBack: true,
      title,
      hideNav: true,
      gameMode: false,
      onBack: () => navigateTab('home'),
    });

    if (mode === 'brain') {
      const saved = recordBrainTest(results);
      sfx.record();
      haptic('success');
      notifyAchievements(saved.newlyUnlocked);
      viewRoot.innerHTML = `
        <div class="fade-in">
          <div class="result-card">
            <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Sizning Miya Yoshingiz</div>
            <div class="brain-age-badge">
              <span class="brain-age-num">${saved.brainAge}</span>
              <span class="brain-age-unit">yosh</span>
            </div>
            <div style="font-size:13px;font-weight:700;color:var(--primary);margin-top:4px;">O‘rtacha ko‘rsatkich: ${saved.avgPct}% · +${saved.xpEarned} XP</div>
            <div class="result-breakdown">
              ${results.map((r) => `
                <div class="bd-row">
                  <span class="bd-name">${r.meta.short}</span>
                  <div class="bd-bar-wrap"><div class="bd-bar" style="width:${r.pct}%;background:${r.meta.color};"></div></div>
                  <span class="bd-val">${r.pct}%</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="btn-stack">
            <button type="button" class="btn btn-primary btn-block" id="btn-pl-share">${ICONS.share}<span>Natijani ulashish</span></button>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary" id="btn-pl-retry">${ICONS.refresh}<span>Qayta test</span></button>
              <button type="button" class="btn btn-secondary" id="btn-pl-home">Bosh sahifa</button>
            </div>
          </div>
        </div>
      `;
      viewRoot.querySelector('#btn-pl-share').onclick = () => handleShare(
        `Miya Sinovi — Miya Testi\nMening Miya Yoshim: ${saved.brainAge} yosh!\nO‘rtacha ko‘rsatkich: ${saved.avgPct}%\nSinab ko‘ring!`
      );
      viewRoot.querySelector('#btn-pl-retry').onclick = () => startBrainTest();
      viewRoot.querySelector('#btn-pl-home').onclick = () => navigateTab('home');
    } else {
      const saved = recordDailyWorkout(results, totalScore);
      sfx.record();
      haptic('success');
      notifyAchievements(saved.newlyUnlocked);
      viewRoot.innerHTML = `
        <div class="fade-in">
          <div class="result-card">
            <div class="result-record-badge">🔥 Seriya: ${getState().streak} kun</div>
            <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Kunlik Natija</div>
            <div class="result-score-big">${saved.avgPct}%</div>
            <div style="font-size:13px;font-weight:700;color:var(--primary);">+${saved.xpEarned} XP ${saved.firstToday ? '(kunlik bonus!)' : ''}</div>
            <div class="result-breakdown">
              ${results.map((r) => `
                <div class="bd-row">
                  <span class="bd-name">${r.meta.short}</span>
                  <div class="bd-bar-wrap"><div class="bd-bar" style="width:${r.pct}%;background:${r.meta.color};"></div></div>
                  <span class="bd-val">${r.pct}%</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="coach-card">
            <div class="coach-avatar">${coachAvatarSVG(saved.avgPct >= 70 ? 'wow' : 'happy')}</div>
            <div>
              <div class="coach-name">Ustoz Ziyo</div>
              <div class="coach-text">Bugungi mashg‘ulot a’lo o‘tdi! Ertaga ham seriyani uzmay davom ettiramiz.</div>
            </div>
          </div>
          <div class="btn-stack">
            <button type="button" class="btn btn-primary btn-block" id="btn-pl-share">${ICONS.share}<span>Natijani ulashish</span></button>
            <button type="button" class="btn btn-secondary btn-block" id="btn-pl-home">Bosh sahifaga qaytish</button>
          </div>
        </div>
      `;
      viewRoot.querySelector('#btn-pl-share').onclick = () => handleShare(
        `Miya Sinovi — Kunlik Mashg‘ulot\nNatijam: ${saved.avgPct}% · Seriya: ${getState().streak} kun!`
      );
      viewRoot.querySelector('#btn-pl-home').onclick = () => navigateTab('home');
    }
  };

  runNext();
}

// ============================================================================
// STRESS TEST
// ============================================================================
function openStressBriefing() {
  stopActiveGame();
  const st = getState();
  setHeaderMode({
    showBack: true,
    title: 'Stress Testi',
    hideNav: true,
    gameMode: false,
    onBack: () => navigateTab('home'),
  });

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="briefing-card">
        <div class="briefing-icon" style="background:linear-gradient(135deg, #F97316, #EF4444);">${ICONS.stress}</div>
        <h2 class="briefing-title">Stress Testi</h2>
        <p class="briefing-desc">50 soniya davomida vazifalar hisob, rang va vizual idrok o‘rtasida tez almashadi. Xato bosimni oshiradi — bosiqlikni saqlang!</p>
        <div class="briefing-meta">
          <div class="b-meta-item">
            <div class="b-meta-val">50s</div>
            <div class="b-meta-lbl">Vaqt</div>
          </div>
          <div class="b-meta-item">
            <div class="b-meta-val">${st.bestStress}%</div>
            <div class="b-meta-lbl">Eng yaxshi</div>
          </div>
          <div class="b-meta-item">
            <div class="b-meta-val">3 xil</div>
            <div class="b-meta-lbl">Rejim</div>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="btn-st-go">${ICONS.play}<span>Sinovni boshlash</span></button>
      </div>
    </div>
  `;

  viewRoot.querySelector('#btn-st-go').onclick = () => {
    sfx.go();
    haptic('medium');
    runStressTest();
  };
}

function runStressTest() {
  stopActiveGame();
  setHeaderMode({
    showBack: true,
    title: 'Stress Testi',
    hideNav: true,
    gameMode: true,
    onBack: () => confirmExitGame(() => navigateTab('home')),
  });

  activeRunner = mountStressTest({
    container: viewRoot,
    difficulty: getState().settings.difficulty,
    onFinish: (res) => {
      activeRunner = null;
      const saved = recordStressTest(res.score, res.accuracy, res.composurePct);
      sfx.record();
      haptic('success');
      notifyAchievements(saved.newlyUnlocked);
      setHeaderMode({
        showBack: true,
        title: 'Stress Natijasi',
        hideNav: true,
        gameMode: false,
        onBack: () => navigateTab('home'),
      });
      viewRoot.innerHTML = `
        <div class="fade-in">
          <div class="result-card">
            ${saved.isNewRecord ? `<div class="result-record-badge">★ Yangi bosiqlik rekordi!</div>` : ''}
            <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Bosiqlik darajasi</div>
            <div class="result-score-big">${res.composurePct}%</div>
            <div style="font-size:13px;font-weight:700;color:var(--primary);">+${saved.xpEarned} XP</div>
            <div class="result-grid">
              <div class="res-stat">
                <div class="res-stat-val">${res.score}</div>
                <div class="res-stat-lbl">Ball</div>
              </div>
              <div class="res-stat">
                <div class="res-stat-val" style="color:var(--success);">${res.correctCount}</div>
                <div class="res-stat-lbl">To‘g‘ri</div>
              </div>
              <div class="res-stat">
                <div class="res-stat-val">${res.accuracy}%</div>
                <div class="res-stat-lbl">Aniqlik</div>
              </div>
            </div>
          </div>
          <div class="btn-stack">
            <button type="button" class="btn btn-primary btn-block" id="btn-st-retry">${ICONS.refresh}<span>Qayta sinash</span></button>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary" id="btn-st-share">${ICONS.share}<span>Ulashish</span></button>
              <button type="button" class="btn btn-secondary" id="btn-st-home">Bosh sahifa</button>
            </div>
          </div>
        </div>
      `;
      viewRoot.querySelector('#btn-st-retry').onclick = () => runStressTest();
      viewRoot.querySelector('#btn-st-home').onclick = () => navigateTab('home');
      viewRoot.querySelector('#btn-st-share').onclick = () => handleShare(
        `Miya Sinovi — Stress Testi\nBosiqlik darajam: ${res.composurePct}% (${res.score} ball, ${res.accuracy}% aniqlik)!`
      );
    },
  });
}

// ============================================================================
// STATS VIEW
// ============================================================================
function renderStats() {
  setHeaderMode({ showBack: false, title: 'Natijalar', hideNav: false, gameMode: false });
  const st = getState();
  const power = getBrainPower();
  const { current: rank, next: nextRank } = getRank(st.xp);
  const days = getLast7Days();
  const maxDayGames = Math.max(1, ...days.map((d) => d.games));
  const unlockedCount = st.achievements.length;

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="stats-strip">
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--primary);">${power}%</div>
          <div class="mini-stat-label">Miya quvvati</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--cat-attention);">${st.brainAge ? st.brainAge : '—'}</div>
          <div class="mini-stat-label">Miya yoshi</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value" style="color:var(--cat-reaction);">${st.bestStress}%</div>
          <div class="mini-stat-label">Bosiqlik</div>
        </div>
      </div>

      <div class="chart-card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">Daraja: ${rank.title}</h3>
          <span style="font-size:12px;font-weight:800;color:var(--primary);">${st.xp} XP</span>
        </div>
        <div class="progress-track" style="margin-bottom:6px;">
          <div class="progress-fill" style="width:${nextRank ? Math.min(100, Math.round(((st.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100)) : 100}%;"></div>
        </div>
        <div style="font-size:12px;color:var(--text-muted);font-weight:600;">
          ${nextRank ? `Keyingi daraja («${nextRank.title}») gacha ${nextRank.minXp - st.xp} XP qoldi.` : 'Eng yuqori darajadasiz!'}
        </div>
      </div>

      <div class="chart-card">
        <h3 class="section-title" style="margin-bottom:4px;">Kategoriyalar muvozanati</h3>
        <div class="radar-wrap">${buildRadarSVG(GAMES_META, st.categoryPower)}</div>
      </div>

      <div class="chart-card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">So‘nggi 7 kun</h3>
          <span style="font-size:12px;font-weight:700;color:var(--text-muted);">Mashqlar soni</span>
        </div>
        <div class="bar-chart">
          ${days.map((d) => {
            const h = d.games > 0 ? Math.max(16, Math.round((d.games / maxDayGames) * 90)) : 6;
            return `
              <div class="bar-col">
                <span style="font-size:10px;font-weight:800;color:${d.games > 0 ? 'var(--primary)' : 'transparent'};">${d.games}</span>
                <div class="bar-fill ${d.games > 0 ? 'has-val' : ''}" style="height:${h}px;"></div>
                <span class="bar-day">${d.label}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="section-head">
        <h3 class="section-title">Yutuqlar</h3>
        <span style="font-size:12px;font-weight:800;color:var(--primary);">${unlockedCount}/${ACHIEVEMENTS.length}</span>
      </div>
      <div class="achievements-grid">
        ${ACHIEVEMENTS.map((a) => {
          const ok = st.achievements.includes(a.id);
          return `
            <div class="ach-card ${ok ? 'unlocked' : ''}">
              <div class="ach-badge">${a.icon}</div>
              <div>
                <div class="ach-title">${a.title}</div>
                <div class="ach-desc">${a.desc}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// SETTINGS VIEW
// ============================================================================
function renderSettings() {
  setHeaderMode({ showBack: false, title: 'Sozlamalar', hideNav: false, gameMode: false });
  const st = getState();
  const tgUser = getTelegramUser();

  viewRoot.innerHTML = `
    <div class="fade-in">
      <div class="settings-group">
        <div class="setting-row" style="flex-direction:column;align-items:stretch;">
          <div>
            <div class="setting-title">O‘yinchi ismi</div>
            <div class="setting-desc">${tgUser ? `Telegram profilingizdan olindi: ${escapeHtml(tgUser.firstName)}` : 'O‘yin ichida sizga shu ism bilan murojaat qilinadi'}</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <input type="text" id="input-name" class="text-input" maxlength="28" value="${escapeHtml(st.playerName || tgUser?.firstName || '')}" placeholder="Ismingizni kiriting" />
            <button type="button" class="btn btn-primary" id="btn-save-name" style="padding:10px 14px;">Saqlash</button>
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="setting-row">
          <div>
            <div class="setting-title">Ovoz effektlari</div>
            <div class="setting-desc">To‘g‘ri/xato javob va taymer tovushlari</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="sw-sound" ${st.settings.sound ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-title">Vibratsiya (Haptic)</div>
            <div class="setting-desc">Telegram va telefonda yengil tebranish</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="sw-haptic" ${st.settings.haptics ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
        <div class="setting-row" style="flex-direction:column;align-items:stretch;">
          <div class="setting-title" style="margin-bottom:8px;">Mavzu ko‘rinishi</div>
          <div class="diff-tabs" style="margin:0;">
            ${[
              { id: 'auto', label: 'Avto' },
              { id: 'light', label: 'Yorug‘' },
              { id: 'dark', label: 'Qorong‘i' },
            ].map((t) => `<button type="button" class="diff-tab ${st.settings.theme === t.id ? 'active' : ''}" data-theme-pref="${t.id}">${t.label}</button>`).join('')}
          </div>
        </div>
      </div>

      <div class="settings-group">
        <div class="setting-row">
          <div>
            <div class="setting-title">Natijalarni tozalash</div>
            <div class="setting-desc">Barcha rekordlar va statistikani nolga tushirish</div>
          </div>
          <button type="button" class="btn btn-danger" id="btn-reset" style="padding:10px 14px;font-size:13px;">Tozalash</button>
        </div>
      </div>

      <div style="text-align:center;font-size:12px;color:var(--text-soft);font-weight:600;margin-top:8px;">
        Miya Sinovi v1.0 · ${isTelegramApp() ? 'Telegram Mini App' : 'Brauzer ko‘rinishi'}
      </div>
    </div>
  `;

  viewRoot.querySelector('#btn-save-name').onclick = () => {
    const val = viewRoot.querySelector('#input-name').value;
    setPlayerName(val);
    sfx.tap();
    showToast('Ism saqlandi!');
  };

  viewRoot.querySelector('#sw-sound').onchange = (e) => {
    updateSettings({ sound: e.target.checked });
    applyAudioAndHaptics();
    if (e.target.checked) sfx.tap();
  };

  viewRoot.querySelector('#sw-haptic').onchange = (e) => {
    updateSettings({ haptics: e.target.checked });
    applyAudioAndHaptics();
    haptic('light');
  };

  viewRoot.querySelectorAll('[data-theme-pref]').forEach((btn) => {
    btn.onclick = () => {
      updateSettings({ theme: btn.dataset.themePref });
      applyTheme();
      sfx.tap();
      renderSettings();
    };
  });

  viewRoot.querySelector('#btn-reset').onclick = () => {
    openModal({
      title: 'Natijalarni tozalash',
      text: 'Haqiqatan ham barcha rekordlar, XP, seriya va yutuqlarni o‘chirmoqchimisiz?',
      confirmText: 'Ha, o‘chirish',
      danger: true,
      onConfirm: () => {
        resetState();
        showToast('Barcha natijalar tozalandi');
        renderSettings();
      },
    });
  };
}

// ============================================================================
// UTILITIES
// ============================================================================
function confirmExitGame(onExit) {
  openModal({
    title: 'Mashqdan chiqish',
    text: 'Hozirgi urinish natijasi saqlanmaydi. Chiqishni xohlaysizmi?',
    confirmText: 'Chiqish',
    cancelText: 'Davom etish',
    danger: true,
    onConfirm: () => {
      stopActiveGame();
      onExit();
    },
  });
}

async function handleShare(text) {
  sfx.tap();
  const res = await shareResult(text);
  if (res.ok && res.method === 'clipboard') {
    showToast('Natija nusxalandi! Endi ulashishingiz mumkin.');
  } else if (!res.ok && res.method !== 'cancel') {
    showToast('Ulashish imkoni bo‘lmadi');
  }
}

function notifyAchievements(ids) {
  if (!ids || ids.length === 0) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === ids[0]);
  if (ach) {
    setTimeout(() => showToast(`Yangi yutuq: ${ach.title}!`, 3000), 450);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
function init() {
  initTelegram();
  applyAudioAndHaptics();
  applyTheme();

  btnSound.onclick = () => {
    const next = !getState().settings.sound;
    updateSettings({ sound: next });
    applyAudioAndHaptics();
    if (next) sfx.tap();
    showToast(next ? 'Ovoz yoqildi' : 'Ovoz o‘chirildi', 1400);
  };

  btnTheme.onclick = () => {
    const current = resolveTheme();
    updateSettings({ theme: current === 'dark' ? 'light' : 'dark' });
    applyTheme();
    sfx.tap();
    haptic('select');
  };

  document.querySelectorAll('.nav-tab').forEach((tabBtn) => {
    tabBtn.onclick = () => {
      sfx.tap();
      haptic('select');
      navigateTab(tabBtn.dataset.tab);
    };
  });

  navigateTab('home');
}

init();
