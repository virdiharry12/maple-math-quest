import {
  GRADES,
  PASS_THRESHOLD,
  getGradeById,
  getLevelById,
  isLevelUnlocked,
  evaluateKnowledgeCheck
} from './curriculum.js';
import {
  HEROES,
  SHOP_ITEMS,
  getHeroById,
  getRankForXp
} from './game-engine.js';
import { mountCanvasGame } from './canvas-game.js';
import { renderVisual } from './visuals.js';
import {
  playCorrect,
  playCoin,
  playWrong,
  playShopBuy,
  playUnlockFanfare,
  isMuted,
  setMuted
} from './audio.js';
import { launchConfetti } from './confetti.js';

const STORAGE_KEY = 'maple-math-quest-progress-v2';

const BOSSES = [
  { name: 'Timber Grizzly', emoji: '🐻' },
  { name: 'Frost Yeti', emoji: '❄️' },
  { name: 'Captain Moose', emoji: '🫎' },
  { name: 'Riddle Owl', emoji: '🦉' },
  { name: 'Glacier Wolf', emoji: '🐺' },
  { name: 'Loonie Dragon', emoji: '🐉' }
];

let unmountActiveCanvas = null;

const state = {
  gradeId: 'grade3',
  screen: 'map', // 'map' | 'learn' | 'play-canvas' | 'arcade-end' | 'quiz' | 'result'
  levelId: null,
  gameMode: 'runner', // 'runner' | 'catcher'
  lessonStep: 0,
  practiceAnswered: false,
  practiceSelected: null,
  showHint: false,

  // Live canvas end summary
  arcadeResult: null,

  // RPG Boss Knowledge Check state
  quizQuestions: [],
  quizIndex: 0,
  quizAnswers: [],
  bossHp: 5,
  heroHp: 5,
  bossAnim: null, // null | 'hit-boss' | 'hit-hero'
  bossLocked: false,
  lastResult: null,

  modal: null, // null | 'parent' | 'shop' | 'hero'
  progress: loadProgress()
};

function cleanupCanvas() {
  if (unmountActiveCanvas) {
    unmountActiveCanvas();
    unmountActiveCanvas = null;
  }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('maple-math-quest-progress-v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: parsed.xp || 0,
        coins: parsed.coins || 20,
        heroId: parsed.heroId || 'beaver',
        ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
        equippedItem: parsed.equippedItem || null,
        arcadeBest: parsed.arcadeBest || {},
        levels: parsed.levels || {}
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    xp: 0,
    coins: 20,
    heroId: 'beaver',
    ownedItems: [],
    equippedItem: null,
    arcadeBest: {},
    levels: {}
  };
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch {
    // ignore storage errors
  }
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function totalStarsForGrade(gradeId) {
  const grade = getGradeById(gradeId);
  let earned = 0;
  for (const lvl of grade.levels) {
    earned += state.progress.levels[lvl.id]?.stars || 0;
  }
  return { earned, possible: grade.levels.length * 3 };
}

function openLearnLevel(levelId) {
  cleanupCanvas();
  state.levelId = levelId;
  state.screen = 'learn';
  state.lessonStep = 0;
  state.practiceAnswered = false;
  state.practiceSelected = null;
  state.showHint = false;
  render();
}

function startCanvasGame(levelId, mode = 'runner') {
  cleanupCanvas();
  state.levelId = levelId;
  state.gameMode = mode;
  state.screen = 'play-canvas';
  render();
}

function startKnowledgeCheck(levelId) {
  cleanupCanvas();
  const level = getLevelById(state.gradeId, levelId);
  state.levelId = levelId;
  state.screen = 'quiz';
  state.quizQuestions = shuffle(level.quiz);
  state.quizIndex = 0;
  state.quizAnswers = [];
  state.bossHp = level.quiz.length;
  state.heroHp = level.quiz.length;
  state.bossAnim = null;
  state.bossLocked = false;
  render();
}

function submitQuizAnswer(optionIdx) {
  if (state.bossLocked) return;
  state.bossLocked = true;

  const q = state.quizQuestions[state.quizIndex];
  const isCorrect = optionIdx === q.answerIndex;
  state.quizAnswers.push({
    question: q,
    selectedIndex: optionIdx,
    isCorrect
  });

  if (isCorrect) {
    state.bossHp = Math.max(0, state.bossHp - 1);
    state.bossAnim = 'hit-boss';
    playCorrect();
  } else {
    state.heroHp = Math.max(0, state.heroHp - 1);
    state.bossAnim = 'hit-hero';
    playWrong();
  }
  render();

  setTimeout(() => {
    state.bossAnim = null;
    state.bossLocked = false;
    if (state.quizIndex + 1 < state.quizQuestions.length) {
      state.quizIndex += 1;
      render();
    } else {
      finishKnowledgeCheck();
    }
  }, 620);
}

function finishKnowledgeCheck() {
  const score = state.quizAnswers.filter((a) => a.isCorrect).length;
  const total = state.quizQuestions.length;
  const evaluation = evaluateKnowledgeCheck(score, total);
  const prev = state.progress.levels[state.levelId] || { passed: false, bestScore: 0, stars: 0, attempts: 0 };

  const newlyUnlocked = evaluation.passed && !prev.passed;
  const coinsEarned = score * 6 + (evaluation.passed ? 35 : 0);

  state.progress.xp += evaluation.xpEarned;
  state.progress.coins += coinsEarned;
  state.progress.levels[state.levelId] = {
    passed: prev.passed || evaluation.passed,
    bestScore: Math.max(prev.bestScore, evaluation.percent),
    stars: Math.max(prev.stars, evaluation.stars),
    attempts: prev.attempts + 1
  };
  saveProgress();

  state.lastResult = {
    ...evaluation,
    coinsEarned,
    newlyUnlocked,
    answers: [...state.quizAnswers]
  };
  state.screen = 'result';
  if (evaluation.passed) {
    playUnlockFanfare();
    launchConfetti(120);
  }
  render();
}

function renderTopBar() {
  const grade = getGradeById(state.gradeId);
  const stars = totalStarsForGrade(state.gradeId);
  const hero = getHeroById(state.progress.heroId);
  const equipped = SHOP_ITEMS.find((i) => i.id === state.progress.equippedItem);

  return `
    <header class="topbar">
      <div class="brand" data-action="go-map" role="button" tabindex="0">
        <span class="brand-leaf">🍁</span>
        <div>
          <div class="brand-title">Maple Math Quest</div>
          <div class="brand-sub">Canadian Grade 3 & 4 Game</div>
        </div>
      </div>

      <div class="grade-tabs" role="tablist" aria-label="Select Grade">
        ${GRADES.map(
          (g) => `
            <button class="grade-tab ${g.id === state.gradeId ? 'active' : ''}" data-action="switch-grade" data-grade="${g.id}" role="tab" aria-selected="${g.id === state.gradeId}">
              <span>${g.mascot}</span> ${g.title}
            </button>
          `
        ).join('')}
      </div>

      <div class="topbar-stats">
        <button class="hero-chip" data-action="open-hero" title="Change Hero">
          <span class="hero-chip-emoji">${hero.emoji}${equipped ? equipped.emoji : ''}</span>
          <span>${escapeHtml(hero.name.split(' ')[0])}</span>
        </button>
        <button class="stat-pill coin-pill" data-action="open-shop" title="Open Loonie Camp Shop">🪙 ${state.progress.coins}</button>
        <div class="stat-pill" title="Stars">⭐ ${stars.earned}/${stars.possible}</div>
        <button class="icon-btn" data-action="toggle-mute" aria-label="Toggle Sound">${isMuted() ? '🔇' : '🔊'}</button>
        <button class="icon-btn" data-action="open-parent" aria-label="Parent Progress">📊</button>
      </div>
    </header>
  `;
}

function renderMapScreen() {
  const grade = getGradeById(state.gradeId);
  const hero = getHeroById(state.progress.heroId);
  const rank = getRankForXp(state.progress.xp);
  const equipped = SHOP_ITEMS.find((i) => i.id === state.progress.equippedItem);
  const completedCount = grade.levels.filter((l) => state.progress.levels[l.id]?.passed).length;

  const nextActiveIdx = grade.levels.findIndex(
    (l, idx) => isLevelUnlocked(state.gradeId, idx, state.progress.levels) && !state.progress.levels[l.id]?.passed
  );

  return `
    <section class="hero-banner" style="--grade-color:${grade.themeColor}; --grade-accent:${grade.accentColor};">
      <div class="hero-avatar-stage" data-action="open-hero" role="button" title="Tap to change your animal hero">
        <div class="avatar-bubble">${hero.emoji}</div>
        ${equipped ? `<div class="avatar-gear">${equipped.emoji}</div>` : ''}
      </div>
      <div class="hero-text">
        <div class="hero-badge">${rank.icon} ${rank.title} • ${state.progress.xp} XP • ${grade.title} Canadian Math</div>
        <h1>Play Live Math Games with ${escapeHtml(hero.name)}!</h1>
        <p>Dash through portals in <strong>River Runner</strong>, pop crates in <strong>Sky Catcher</strong>, then battle each World's <strong>Boss (80%+)</strong> to unlock the next world!</p>
        <div class="hero-quick-btns">
          <button class="btn btn-light" data-action="open-shop">🛍️ Loonie Camp Shop (${state.progress.coins} 🪙)</button>
          <button class="btn btn-light-outline" data-action="open-hero">🐾 Switch Hero</button>
        </div>
      </div>
      <div class="hero-progress">
        <div class="progress-ring-label">🗺️ ${completedCount} / ${grade.levels.length} Worlds Conquered</div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${Math.round((completedCount / grade.levels.length) * 100)}%"></div>
        </div>
      </div>
    </section>

    <section class="levels-grid" aria-label="${grade.title} Adventure Map">
      ${grade.levels
        .map((lvl, idx) => {
          const unlocked = isLevelUnlocked(state.gradeId, idx, state.progress.levels);
          const rec = state.progress.levels[lvl.id];
          const passed = Boolean(rec?.passed);
          const stars = rec?.stars || 0;
          const bestArcade = state.progress.arcadeBest[lvl.id] || 0;
          const isNextUp = idx === nextActiveIdx;

          return `
            <article class="level-card ${unlocked ? 'unlocked' : 'locked'} ${passed ? 'mastered' : ''} ${isNextUp ? 'next-up' : ''}">
              ${isNextUp ? `<div class="next-ribbon">PLAY NEXT!</div>` : ''}
              <div class="level-top">
                <span class="level-num">World ${lvl.number}</span>
                <span class="level-strand">${escapeHtml(lvl.strand)}</span>
              </div>
              <div class="level-icon-row">
                <div class="level-icon">${unlocked ? lvl.icon : '🔒'}</div>
                ${bestArcade > 0 ? `<div class="hi-score-chip">🎮 Best: ${bestArcade}</div>` : ''}
              </div>
              <h2 class="level-title">${escapeHtml(lvl.title)}</h2>
              <p class="level-outcome">${escapeHtml(lvl.outcome)}</p>

              <div class="level-stars" aria-label="${stars} out of 3 stars">
                ${[1, 2, 3].map((s) => `<span class="star ${s <= stars ? 'earned' : ''}">★</span>`).join('')}
                ${rec ? `<span class="best-score">Boss: ${rec.bestScore}%</span>` : ''}
              </div>

              <div class="level-actions">
                ${
                  unlocked
                    ? `
                      <button class="btn btn-arcade" data-action="start-runner" data-level="${lvl.id}">🏃 River Runner</button>
                      <button class="btn btn-catcher" data-action="start-catcher" data-level="${lvl.id}">🪂 Sky Catcher</button>
                      <button class="btn btn-secondary" data-action="open-learn" data-level="${lvl.id}">📖 Learn</button>
                      <button class="btn btn-primary" data-action="start-quiz" data-level="${lvl.id}">⚔️ Boss Battle</button>
                    `
                    : `<div class="lock-msg">🔒 Defeat World ${idx} Boss (80%+) to unlock!</div>`
                }
              </div>
            </article>
          `;
        })
        .join('')}
    </section>
  `;
}

function renderCanvasScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const modeName = state.gameMode === 'runner' ? '🏃 Maple River Runner' : '🪂 Sky Math Catcher';
  const otherMode = state.gameMode === 'runner' ? 'catcher' : 'runner';
  const otherLabel = state.gameMode === 'runner' ? 'Switch to 🪂 Sky Catcher' : 'Switch to 🏃 River Runner';

  return `
    <div class="sub-header">
      <button class="btn btn-ghost" data-action="go-map">← Map</button>
      <div class="sub-title">${modeName} • World ${level.number}</div>
      <div class="arcade-hud" id="live-hud">
        <span class="hud-hearts" id="hud-hearts">❤️❤️❤️</span>
        <span class="hud-score" id="hud-score">Score: 0</span>
        <span class="hud-coins" id="hud-coins">🪙 +0</span>
        <span class="hud-score" id="hud-goal">0/7</span>
      </div>
    </div>

    <div class="canvas-stage-wrap">
      <div id="canvas-mount" class="canvas-mount"></div>
    </div>

    <div class="canvas-footer-bar">
      <span class="controls-tip">
        ${
          state.gameMode === 'runner'
            ? '👆 Tap any lane (or press 1–4 / ↑↓) to move your hero into the right portal! Grab spinning $1 coins!'
            : '👆 Tap the right falling parachute crate directly (or slide your hero) before it hits the snow!'
        }
      </span>
      <button class="btn btn-ghost" data-action="switch-game-mode" data-mode="${otherMode}">${otherLabel}</button>
    </div>
  `;
}

function mountLiveCanvasIfActive() {
  if (state.screen !== 'play-canvas') return;
  const mount = document.getElementById('canvas-mount');
  if (!mount) return;
  const level = getLevelById(state.gradeId, state.levelId);

  unmountActiveCanvas = mountCanvasGame({
    container: mount,
    mode: state.gameMode,
    levelId: level.id,
    levelTitle: `World ${level.number}: ${level.title}`,
    heroId: state.progress.heroId,
    onHudUpdate(hud) {
      const hEl = document.getElementById('hud-hearts');
      const sEl = document.getElementById('hud-score');
      const cEl = document.getElementById('hud-coins');
      const gEl = document.getElementById('hud-goal');
      if (hEl) hEl.textContent = '❤️'.repeat(Math.max(0, hud.hearts)) + '🤍'.repeat(Math.max(0, 3 - hud.hearts));
      if (sEl) sEl.textContent = hud.streak >= 2 ? `Score: ${hud.score} 🔥${hud.streak}x` : `Score: ${hud.score}`;
      if (cEl) cEl.textContent = `🪙 +${hud.coins}`;
      if (gEl) gEl.textContent = `${hud.cleared}/${hud.goal}`;
    },
    onFinish(result) {
      unmountActiveCanvas = null;
      state.progress.coins += result.coinsEarned;
      state.progress.xp += result.xpGain;
      const prevBest = state.progress.arcadeBest[level.id] || 0;
      state.progress.arcadeBest[level.id] = Math.max(prevBest, result.score);
      saveProgress();
      state.arcadeResult = result;
      state.screen = 'arcade-end';
      render();
    }
  });
}

function renderArcadeEndScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const hero = getHeroById(state.progress.heroId);
  const res = state.arcadeResult;

  return `
    <div class="activity-card result-card pop-in">
      <div class="result-emoji">${res.won ? '🏆' : '💪'}</div>
      <h2>${res.won ? `${hero.name} Won the Game!` : 'Awesome Run — Play Again!'}</h2>
      <p class="result-summary">
        World ${level.number}: ${escapeHtml(level.title)} • Score: <strong>${res.score}</strong> • Gates Cleared: <strong>${res.cleared}/${res.goal}</strong> • Best Streak: <strong>${res.bestStreak}🔥</strong>
      </p>

      <div class="result-rewards">
        <div class="reward-pill">🪙 +${res.coinsEarned} Loonie Coins</div>
        <div class="reward-pill">🍁 +${res.xpGain} XP</div>
      </div>

      <div class="unlock-banner">
        ${
          res.won
            ? 'You are warmed up and ready! Challenge the <strong>World Boss Battle</strong> to unlock the next world!'
            : 'Try another quick round to beat your high score, or challenge the World Boss!'
        }
      </div>

      <div class="nav-row center-row">
        <button class="btn btn-ghost" data-action="go-map">🗺️ Map</button>
        <button class="btn btn-arcade" data-action="start-runner" data-level="${level.id}">🏃 River Runner</button>
        <button class="btn btn-catcher" data-action="start-catcher" data-level="${level.id}">🪂 Sky Catcher</button>
        <button class="btn btn-success btn-lg" data-action="start-quiz" data-level="${level.id}">⚔️ Boss Battle</button>
      </div>
    </div>
  `;
}

function renderLearnScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const hero = getHeroById(state.progress.heroId);
  const totalLessonCards = level.lessonCards.length;
  const totalSteps = totalLessonCards + level.practice.length;
  const isLessonCard = state.lessonStep < totalLessonCards;
  const stepPct = Math.round(((state.lessonStep + 1) / totalSteps) * 100);

  let bodyHtml = '';
  if (isLessonCard) {
    const card = level.lessonCards[state.lessonStep];
    bodyHtml = `
      <div class="activity-card">
        <div class="pill-tag">Story Lesson ${state.lessonStep + 1} of ${totalLessonCards}</div>
        <h2>${escapeHtml(card.title)}</h2>
        <p class="lesson-body">${escapeHtml(card.body)}</p>
        ${renderVisual(card.visual)}
        <div class="tip-banner">${hero.emoji} <strong>${escapeHtml(hero.name)} says:</strong> ${escapeHtml(card.tip)}</div>
        <div class="nav-row">
          ${state.lessonStep > 0 ? `<button class="btn btn-ghost" data-action="learn-prev">← Back</button>` : '<span></span>'}
          <button class="btn btn-primary btn-lg" data-action="learn-next">
            ${state.lessonStep + 1 < totalLessonCards ? 'Next Lesson Card →' : 'Try Practice →'}
          </button>
        </div>
      </div>
    `;
  } else {
    const pIdx = state.lessonStep - totalLessonCards;
    const item = level.practice[pIdx];
    const isCorrect = state.practiceSelected === item.answerIndex;

    bodyHtml = `
      <div class="activity-card">
        <div class="pill-tag practice-tag">Guided Practice ${pIdx + 1} of ${level.practice.length}</div>
        <h2 class="question-prompt">${escapeHtml(item.prompt)}</h2>
        ${renderVisual(item.visual)}

        <div class="options-grid">
          ${item.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (state.practiceAnswered) {
                if (idx === item.answerIndex) cls += ' correct';
                else if (idx === state.practiceSelected) cls += ' wrong';
              }
              return `<button class="${cls}" data-action="practice-answer" data-index="${idx}" ${state.practiceAnswered ? 'disabled' : ''}>
                <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                <span>${escapeHtml(opt)}</span>
              </button>`;
            })
            .join('')}
        </div>

        ${
          !state.practiceAnswered
            ? `
              <div class="hint-row">
                <button class="btn btn-ghost" data-action="toggle-hint">💡 ${state.showHint ? 'Hide Hint' : 'Ask ' + escapeHtml(hero.name.split(' ')[0]) + ' for a Hint'}</button>
                ${state.showHint ? `<div class="hint-box">${hero.emoji} ${escapeHtml(item.hint)}</div>` : ''}
              </div>
            `
            : `
              <div class="feedback-box ${isCorrect ? 'fb-correct' : 'fb-wrong'} pop-in">
                <strong>${isCorrect ? `🎉 ${hero.cheer} (+5 🪙)` : '👍 Good try! Let’s learn why:'}</strong>
                <p>${escapeHtml(item.explanation)}</p>
              </div>
              <div class="nav-row">
                <button class="btn btn-ghost" data-action="practice-retry">Try Again</button>
                ${
                  state.lessonStep + 1 < totalSteps
                    ? `<button class="btn btn-primary btn-lg" data-action="learn-next">Next Question →</button>`
                    : `<div class="nav-group">
                        <button class="btn btn-arcade btn-lg" data-action="start-runner" data-level="${level.id}">🏃 Play River Runner</button>
                        <button class="btn btn-success btn-lg" data-action="start-quiz" data-level="${level.id}">⚔️ Boss Battle</button>
                      </div>`
                }
              </div>
            `
        }
      </div>
    `;
  }

  return `
    <div class="sub-header">
      <button class="btn btn-ghost" data-action="go-map">← Quest Map</button>
      <div class="sub-title">${level.icon} World ${level.number}: ${escapeHtml(level.title)}</div>
      <button class="btn btn-arcade" data-action="start-runner" data-level="${level.id}">🏃 Play Game</button>
    </div>
    <div class="step-progress-wrap">
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${stepPct}%"></div></div>
      <span>Step ${state.lessonStep + 1} of ${totalSteps}</span>
    </div>
    ${bodyHtml}
  `;
}

function renderQuizScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const hero = getHeroById(state.progress.heroId);
  const boss = BOSSES[(level.number - 1) % BOSSES.length];
  const q = state.quizQuestions[state.quizIndex];

  return `
    <div class="sub-header">
      <button class="btn btn-ghost" data-action="go-map">✕ Retreat</button>
      <div class="sub-title">⚔️ Boss Knowledge Check • World ${level.number}</div>
      <div class="pill-tag quiz-tag">Land 4/5 Hits (80%+) to Unlock Next World!</div>
    </div>

    <div class="boss-arena">
      <div class="fighter-card ${state.bossAnim === 'hit-hero' ? 'shake-anim hit-flash' : ''}">
        <div class="fighter-emoji">${hero.emoji}</div>
        <div class="fighter-name">${escapeHtml(hero.name)}</div>
        <div class="hp-bar">${'❤️'.repeat(state.heroHp)}${'🤍'.repeat(Math.max(0, 5 - state.heroHp))}</div>
      </div>

      <div class="arena-vs">
        ${state.bossAnim === 'hit-boss' ? '<div class="spell-fx pop-in">✨🍁 ZAP! -1 HP</div>' : state.bossAnim === 'hit-hero' ? '<div class="spell-fx spell-bad pop-in">❄️ BRR!</div>' : '<div class="vs-badge">VS</div>'}
        <div class="turn-label">Spell ${state.quizIndex + 1} / ${state.quizQuestions.length}</div>
      </div>

      <div class="fighter-card boss-card ${state.bossAnim === 'hit-boss' ? 'shake-anim hit-flash' : ''}">
        <div class="fighter-emoji">${boss.emoji}</div>
        <div class="fighter-name">${escapeHtml(boss.name)}</div>
        <div class="hp-bar">${'💜'.repeat(state.bossHp)}${'🤍'.repeat(Math.max(0, 5 - state.bossHp))}</div>
      </div>
    </div>

    <div class="activity-card">
      <h2 class="question-prompt">${escapeHtml(q.prompt)}</h2>
      ${renderVisual(q.visual)}
      <div class="options-grid">
        ${q.options
          .map(
            (opt, idx) => `
              <button class="option-btn" data-action="quiz-answer" data-index="${idx}" ${state.bossLocked ? 'disabled' : ''}>
                <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderResultScreen() {
  const grade = getGradeById(state.gradeId);
  const level = getLevelById(state.gradeId, state.levelId);
  const levelIdx = grade.levels.findIndex((l) => l.id === level.id);
  const nextLevel = grade.levels[levelIdx + 1];
  const res = state.lastResult;

  return `
    <div class="activity-card result-card pop-in ${res.passed ? 'result-pass' : 'result-retry'}">
      <div class="result-emoji">${res.passed ? '🏆' : '💪'}</div>
      <h2>${res.passed ? 'Boss Defeated! World Conquered!' : 'Boss Escaped! Power Up & Rematch!'}</h2>
      <p class="result-summary">
        You landed <strong>${res.score} out of ${res.total} spells (${res.percent}%)</strong> in World ${level.number}: ${escapeHtml(level.title)}.
      </p>

      <div class="result-rewards">
        <div class="reward-pill">🪙 +${res.coinsEarned} Coins</div>
        <div class="reward-pill">🍁 +${res.xpEarned} XP</div>
        <div class="reward-pill">
          ${[1, 2, 3].map((s) => `<span class="star ${s <= res.stars ? 'earned' : ''}">★</span>`).join('')}
        </div>
      </div>

      ${
        res.passed && nextLevel
          ? `<div class="unlock-banner">🔓 <strong>New World Unlocked:</strong> World ${nextLevel.number} — ${escapeHtml(nextLevel.title)}!</div>`
          : res.passed && !nextLevel
          ? `<div class="unlock-banner">🎓 <strong>Legendary!</strong> You conquered every world in ${grade.title}!</div>`
          : `<div class="retry-banner">Land at least <strong>${Math.round(PASS_THRESHOLD * 100)}%</strong> (4/5 spells) to unlock the next world. Play River Runner to warm up, then rematch!</div>`
      }

      <div class="nav-row center-row">
        <button class="btn btn-ghost" data-action="go-map">🗺️ Quest Map</button>
        ${!res.passed ? `<button class="btn btn-arcade" data-action="start-runner" data-level="${level.id}">🏃 Practice in River Runner</button>` : ''}
        <button class="btn btn-secondary" data-action="start-quiz" data-level="${level.id}">⚔️ Rematch Boss</button>
        ${res.passed && nextLevel ? `<button class="btn btn-success btn-lg" data-action="start-runner" data-level="${nextLevel.id}">Play World ${nextLevel.number} →</button>` : ''}
      </div>

      <div class="review-list">
        <h3>Battle Spell Review</h3>
        ${res.answers
          .map(
            (a, i) => `
              <div class="review-item ${a.isCorrect ? 'rev-ok' : 'rev-no'}">
                <div class="rev-head">
                  <span>${a.isCorrect ? '✅' : '❌'} Q${i + 1}: ${escapeHtml(a.question.prompt)}</span>
                </div>
                <div class="rev-body">
                  Your answer: <strong>${escapeHtml(a.question.options[a.selectedIndex])}</strong>
                  ${!a.isCorrect ? ` • Correct answer: <strong>${escapeHtml(a.question.options[a.question.answerIndex])}</strong>` : ''}
                  <div class="rev-exp">${escapeHtml(a.question.explanation)}</div>
                </div>
              </div>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderModal() {
  if (!state.modal) return '';

  if (state.modal === 'hero') {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Choose Your Hero">
          <div class="modal-head">
            <h2>🐾 Choose Your Canadian Math Hero</h2>
            <button class="icon-btn" data-action="close-modal">✕</button>
          </div>
          <p class="modal-sub">Pick an animal friend to run, catch crates, and battle bosses!</p>
          <div class="shop-grid">
            ${HEROES.map((h) => {
              const selected = state.progress.heroId === h.id;
              return `
                <button class="shop-card ${selected ? 'equipped' : ''}" data-action="select-hero" data-hero="${h.id}">
                  <div class="shop-emoji">${h.emoji}</div>
                  <strong>${escapeHtml(h.name)}</strong>
                  <small>"${escapeHtml(h.cheer)}"</small>
                  <span class="shop-badge">${selected ? '✅ Active Hero' : 'Choose'}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === 'shop') {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Loonie Camp Shop">
          <div class="modal-head">
            <h2>🛍️ Loonie Camp Shop</h2>
            <button class="icon-btn" data-action="close-modal">✕</button>
          </div>
          <p class="modal-sub">You have <strong>🪙 ${state.progress.coins} Loonie Coins</strong>. Earn more in River Runner, Sky Catcher & Boss Battles!</p>
          <div class="shop-grid">
            ${SHOP_ITEMS.map((item) => {
              const owned = state.progress.ownedItems.includes(item.id);
              const equipped = state.progress.equippedItem === item.id;
              const canAfford = state.progress.coins >= item.cost;
              return `
                <button class="shop-card ${equipped ? 'equipped' : ''}" data-action="buy-or-equip" data-item="${item.id}" ${!owned && !canAfford ? 'disabled' : ''}>
                  <div class="shop-emoji">${item.emoji}</div>
                  <strong>${escapeHtml(item.name)}</strong>
                  <small>${escapeHtml(item.desc)}</small>
                  <span class="shop-badge">
                    ${equipped ? '⭐ Wearing' : owned ? 'Tap to Wear' : `🪙 ${item.cost} Coins`}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === 'parent') {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Parent and Teacher Progress Summary">
          <div class="modal-head">
            <h2>📊 Parent & Teacher Progress Report</h2>
            <button class="icon-btn" data-action="close-modal">✕</button>
          </div>
          <p class="modal-sub">Aligned to the Ontario Grade 3 & 4 Mathematics Curriculum (2020): Number, Algebra, Data, Spatial Sense, and Financial Literacy.</p>
          ${GRADES.map((g) => {
            const passed = g.levels.filter((l) => state.progress.levels[l.id]?.passed).length;
            return `
              <div class="report-grade">
                <h3>${g.mascot} ${g.title} (${passed}/${g.levels.length} Worlds Mastered)</h3>
                <div class="report-rows">
                  ${g.levels
                    .map((l) => {
                      const r = state.progress.levels[l.id];
                      const hi = state.progress.arcadeBest[l.id] || 0;
                      return `
                        <div class="report-row">
                          <span>W${l.number}: ${escapeHtml(l.title)} <small>(${escapeHtml(l.strand)})</small></span>
                          <strong>${r?.passed ? `✅ ${r.bestScore}%` : r ? `${r.bestScore}%` : 'Not started'}${hi ? ` • 🎮 ${hi}` : ''}</strong>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          }).join('')}
          <div class="modal-footer">
            <button class="btn btn-danger" data-action="reset-progress">Reset All Progress</button>
            <button class="btn btn-primary" data-action="close-modal">Done</button>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  cleanupCanvas();

  let mainHtml = '';
  if (state.screen === 'map') mainHtml = renderMapScreen();
  else if (state.screen === 'learn') mainHtml = renderLearnScreen();
  else if (state.screen === 'play-canvas') mainHtml = renderCanvasScreen();
  else if (state.screen === 'arcade-end') mainHtml = renderArcadeEndScreen();
  else if (state.screen === 'quiz') mainHtml = renderQuizScreen();
  else if (state.screen === 'result') mainHtml = renderResultScreen();

  root.innerHTML = `
    <div class="app-shell">
      ${renderTopBar()}
      <main class="main-content">${mainHtml}</main>
      ${renderModal()}
    </div>
  `;

  if (state.screen === 'play-canvas') {
    mountLiveCanvasIfActive();
  }
}

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'close-modal' && e.target !== target && target.classList.contains('modal-backdrop')) {
    return;
  }

  switch (action) {
    case 'go-map':
      state.screen = 'map';
      render();
      break;
    case 'switch-grade':
      state.gradeId = target.dataset.grade;
      state.screen = 'map';
      render();
      break;
    case 'toggle-mute':
      setMuted(!isMuted());
      render();
      break;
    case 'open-parent':
      state.modal = 'parent';
      render();
      break;
    case 'open-shop':
      state.modal = 'shop';
      render();
      break;
    case 'open-hero':
      state.modal = 'hero';
      render();
      break;
    case 'close-modal':
      state.modal = null;
      render();
      break;
    case 'select-hero':
      state.progress.heroId = target.dataset.hero;
      saveProgress();
      playCoin();
      state.modal = null;
      render();
      break;
    case 'buy-or-equip': {
      const id = target.dataset.item;
      const item = SHOP_ITEMS.find((i) => i.id === id);
      if (!item) break;
      if (state.progress.ownedItems.includes(id)) {
        state.progress.equippedItem = id;
        playCoin();
        saveProgress();
        render();
      } else if (state.progress.coins >= item.cost) {
        state.progress.coins -= item.cost;
        state.progress.ownedItems.push(id);
        state.progress.equippedItem = id;
        playShopBuy();
        launchConfetti(55);
        saveProgress();
        render();
      }
      break;
    }
    case 'reset-progress':
      if (window.confirm('Reset all stars, Loonie Coins, shop items, and unlocked worlds?')) {
        state.progress = {
          xp: 0,
          coins: 20,
          heroId: 'beaver',
          ownedItems: [],
          equippedItem: null,
          arcadeBest: {},
          levels: {}
        };
        saveProgress();
        state.modal = null;
        state.screen = 'map';
        render();
      }
      break;
    case 'open-learn':
      openLearnLevel(target.dataset.level);
      break;
    case 'start-runner':
      startCanvasGame(target.dataset.level, 'runner');
      break;
    case 'start-catcher':
      startCanvasGame(target.dataset.level, 'catcher');
      break;
    case 'switch-game-mode':
      startCanvasGame(state.levelId, target.dataset.mode);
      break;
    case 'start-quiz':
      startKnowledgeCheck(target.dataset.level);
      break;
    case 'learn-prev':
      state.lessonStep = Math.max(0, state.lessonStep - 1);
      state.practiceAnswered = false;
      state.practiceSelected = null;
      state.showHint = false;
      render();
      break;
    case 'learn-next':
      state.lessonStep += 1;
      state.practiceAnswered = false;
      state.practiceSelected = null;
      state.showHint = false;
      render();
      break;
    case 'toggle-hint':
      state.showHint = !state.showHint;
      render();
      break;
    case 'practice-answer': {
      const idx = Number(target.dataset.index);
      const level = getLevelById(state.gradeId, state.levelId);
      const item = level.practice[state.lessonStep - level.lessonCards.length];
      state.practiceSelected = idx;
      state.practiceAnswered = true;
      if (idx === item.answerIndex) {
        playCoin();
        state.progress.xp += 10;
        state.progress.coins += 5;
        saveProgress();
      } else {
        playWrong();
      }
      render();
      break;
    }
    case 'practice-retry':
      state.practiceAnswered = false;
      state.practiceSelected = null;
      render();
      break;
    case 'quiz-answer':
      submitQuizAnswer(Number(target.dataset.index));
      break;
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
