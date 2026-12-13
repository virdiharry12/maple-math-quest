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
  getRankForXp,
  generateArcadeQuestion
} from './game-engine.js';
import { renderVisual } from './visuals.js';
import {
  playCorrect,
  playCoin,
  playStreak,
  playWrong,
  playShopBuy,
  playUnlockFanfare,
  isMuted,
  setMuted
} from './audio.js';
import { launchConfetti } from './confetti.js';

const STORAGE_KEY = 'maple-math-quest-progress-v2';
const ARCADE_GOAL = 6; // Reach 6 trail checkpoints to win the arcade dash!

const state = {
  gradeId: 'grade3',
  screen: 'map', // 'map' | 'learn' | 'arcade' | 'arcade-end' | 'quiz' | 'result'
  levelId: null,
  lessonStep: 0,
  practiceAnswered: false,
  practiceSelected: null,
  showHint: false,

  // Arcade Dash game state
  arcade: null,

  // Boss Knowledge Check state
  quizQuestions: [],
  quizIndex: 0,
  quizAnswers: [],
  lastResult: null,

  // Modals
  modal: null, // null | 'parent' | 'shop' | 'hero'
  progress: loadProgress()
};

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
    coins: 20, // Welcome bonus coins!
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
  state.levelId = levelId;
  state.screen = 'learn';
  state.lessonStep = 0;
  state.practiceAnswered = false;
  state.practiceSelected = null;
  state.showHint = false;
  render();
}

function startArcade(levelId) {
  state.levelId = levelId;
  state.screen = 'arcade';
  state.arcade = {
    step: 0,
    hearts: 3,
    score: 0,
    streak: 0,
    bestStreak: 0,
    coinsEarned: 0,
    question: generateArcadeQuestion(levelId),
    answered: false,
    selected: null,
    lastCorrect: null,
    bannerText: 'Answer right to move along the Canadian trail!'
  };
  render();
}

function handleArcadeAnswer(idx) {
  const arc = state.arcade;
  if (!arc || arc.answered) return;
  const q = arc.question;
  const isCorrect = idx === q.answerIndex;

  arc.answered = true;
  arc.selected = idx;
  arc.lastCorrect = isCorrect;

  if (isCorrect) {
    arc.streak += 1;
    arc.bestStreak = Math.max(arc.bestStreak, arc.streak);
    const mult = arc.streak >= 4 ? 3 : arc.streak >= 2 ? 2 : 1;
    const pts = 100 * mult;
    const coins = 5 * mult;
    arc.score += pts;
    arc.coinsEarned += coins;
    arc.step += 1;
    arc.bannerText = arc.streak >= 2 ? `🔥 ${arc.streak}x STREAK! +${pts} pts & +${coins} Loonie Coins!` : `✨ Awesome! +${pts} pts & +${coins} Loonie Coins!`;
    if (arc.streak >= 2) playStreak(arc.streak);
    else playCoin();
  } else {
    arc.streak = 0;
    arc.hearts -= 1;
    arc.bannerText = `Oops! Lost a heart — read the quick tip and keep going!`;
    playWrong();
  }
  render();
}

function advanceArcade() {
  const arc = state.arcade;
  if (!arc) return;

  if (arc.step >= ARCADE_GOAL || arc.hearts <= 0) {
    const won = arc.step >= ARCADE_GOAL;
    const bonusCoins = won ? 25 : 5;
    const xpGain = Math.round(arc.score / 10) + (won ? 30 : 10);
    arc.coinsEarned += bonusCoins;
    arc.won = won;
    arc.xpGain = xpGain;

    state.progress.coins += arc.coinsEarned;
    state.progress.xp += xpGain;
    const prevBest = state.progress.arcadeBest[state.levelId] || 0;
    state.progress.arcadeBest[state.levelId] = Math.max(prevBest, arc.score);
    saveProgress();

    state.screen = 'arcade-end';
    if (won) {
      playUnlockFanfare();
      launchConfetti(85);
    }
    render();
    return;
  }

  arc.question = generateArcadeQuestion(state.levelId);
  arc.answered = false;
  arc.selected = null;
  arc.lastCorrect = null;
  arc.bannerText = 'Keep dashing to the finish cabin!';
  render();
}

function startKnowledgeCheck(levelId) {
  const level = getLevelById(state.gradeId, levelId);
  state.levelId = levelId;
  state.screen = 'quiz';
  state.quizQuestions = shuffle(level.quiz);
  state.quizIndex = 0;
  state.quizAnswers = [];
  render();
}

function submitQuizAnswer(optionIdx) {
  const q = state.quizQuestions[state.quizIndex];
  const isCorrect = optionIdx === q.answerIndex;
  state.quizAnswers.push({
    question: q,
    selectedIndex: optionIdx,
    isCorrect
  });
  if (isCorrect) {
    playCorrect();
  } else {
    playWrong();
  }

  if (state.quizIndex + 1 < state.quizQuestions.length) {
    state.quizIndex += 1;
    render();
  } else {
    finishKnowledgeCheck();
  }
}

function finishKnowledgeCheck() {
  const score = state.quizAnswers.filter((a) => a.isCorrect).length;
  const total = state.quizQuestions.length;
  const evaluation = evaluateKnowledgeCheck(score, total);
  const prev = state.progress.levels[state.levelId] || { passed: false, bestScore: 0, stars: 0, attempts: 0 };

  const newlyUnlocked = evaluation.passed && !prev.passed;
  const coinsEarned = score * 6 + (evaluation.passed ? 30 : 0);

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
    launchConfetti(110);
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
          <div class="brand-sub">Canadian Grade 3 & 4 Adventure</div>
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

  // Find the next active unmastered level to highlight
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
        <h1>Hi! Ready to Play with ${escapeHtml(hero.name)}?</h1>
        <p>Play the <strong>Arcade Dash</strong> to collect Loonie Coins, learn cool tricks, and beat each <strong>Boss Check (80%+)</strong> to unlock the next world!</p>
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
                ${bestArcade > 0 ? `<div class="hi-score-chip">🎮 High: ${bestArcade}</div>` : ''}
              </div>
              <h2 class="level-title">${escapeHtml(lvl.title)}</h2>
              <p class="level-outcome">${escapeHtml(lvl.outcome)}</p>

              <div class="level-stars" aria-label="${stars} out of 3 stars">
                ${[1, 2, 3].map((s) => `<span class="star ${s <= stars ? 'earned' : ''}">★</span>`).join('')}
                ${rec ? `<span class="best-score">Boss Best: ${rec.bestScore}%</span>` : ''}
              </div>

              <div class="level-actions">
                ${
                  unlocked
                    ? `
                      <button class="btn btn-arcade" data-action="start-arcade" data-level="${lvl.id}">🎮 Play Arcade</button>
                      <button class="btn btn-secondary" data-action="open-learn" data-level="${lvl.id}">📖 Learn</button>
                      <button class="btn btn-primary" data-action="start-quiz" data-level="${lvl.id}">
                        ${passed ? '🔁 Boss Check' : '🏆 Boss Check'}
                      </button>
                    `
                    : `<div class="lock-msg">🔒 Beat World ${idx} Boss Check (80%+) to unlock!</div>`
                }
              </div>
            </article>
          `;
        })
        .join('')}
    </section>
  `;
}

function renderArcadeScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const hero = getHeroById(state.progress.heroId);
  const arc = state.arcade;
  const q = arc.question;
  const trackNodes = ['🌲', '🌉', '⛺', '🛶', '🔥', '🏔️', '🏆'];

  return `
    <div class="sub-header">
      <button class="btn btn-ghost" data-action="go-map">← Map</button>
      <div class="sub-title">🎮 Maple Dash • World ${level.number}: ${escapeHtml(level.title)}</div>
      <div class="arcade-hud">
        <span class="hud-hearts" aria-label="${arc.hearts} hearts left">${'❤️'.repeat(Math.max(0, arc.hearts))}${'🤍'.repeat(Math.max(0, 3 - arc.hearts))}</span>
        <span class="hud-score">Score: ${arc.score}</span>
        ${arc.streak >= 2 ? `<span class="hud-streak pop-in">🔥 ${arc.streak}x</span>` : ''}
        <span class="hud-coins">🪙 +${arc.coinsEarned}</span>
      </div>
    </div>

    <div class="trail-board">
      <div class="trail-nodes">
        ${trackNodes
          .map((icon, i) => {
            const isHeroHere = i === Math.min(arc.step, ARCADE_GOAL);
            const isPassed = i < arc.step;
            return `
              <div class="trail-node ${isPassed ? 'passed' : ''} ${isHeroHere ? 'current' : ''}">
                <div class="node-icon">${isHeroHere ? hero.emoji : icon}</div>
                <div class="node-dot"></div>
              </div>
            `;
          })
          .join('')}
      </div>
      <div class="trail-status">${escapeHtml(arc.bannerText)}</div>
    </div>

    <div class="activity-card arcade-card ${arc.answered && !arc.lastCorrect ? 'shake-anim' : ''}">
      <div class="pill-tag arcade-tag">Checkpoint ${Math.min(arc.step + 1, ARCADE_GOAL)} of ${ARCADE_GOAL}</div>
      <h2 class="question-prompt">${escapeHtml(q.prompt)}</h2>
      ${renderVisual(q.visual)}

      <div class="options-grid">
        ${q.options
          .map((opt, idx) => {
            let cls = 'option-btn';
            if (arc.answered) {
              if (idx === q.answerIndex) cls += ' correct';
              else if (idx === arc.selected) cls += ' wrong';
            }
            return `
              <button class="${cls}" data-action="arcade-answer" data-index="${idx}" ${arc.answered ? 'disabled' : ''}>
                <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        arc.answered
          ? `
            <div class="feedback-box ${arc.lastCorrect ? 'fb-correct' : 'fb-wrong'} pop-in">
              <strong>${arc.lastCorrect ? `${hero.emoji} ${hero.cheer}` : `${hero.emoji} Good try!`}</strong>
              <p>${escapeHtml(q.explanation)}</p>
            </div>
            <div class="nav-row center-row">
              <button class="btn btn-arcade btn-lg" data-action="arcade-next">
                ${arc.step >= ARCADE_GOAL ? '🏆 Claim Finish Trophy!' : arc.hearts <= 0 ? 'See Arcade Results →' : 'Dash Forward →'}
              </button>
            </div>
          `
          : ''
      }
    </div>
  `;
}

function renderArcadeEndScreen() {
  const level = getLevelById(state.gradeId, state.levelId);
  const hero = getHeroById(state.progress.heroId);
  const arc = state.arcade;

  return `
    <div class="activity-card result-card pop-in">
      <div class="result-emoji">${arc.won ? '🎉' : '💪'}</div>
      <h2>${arc.won ? `${hero.name} Reached the Cabin!` : 'Out of Hearts — Great Practice!'}</h2>
      <p class="result-summary">
        World ${level.number}: ${escapeHtml(level.title)} • Final Score: <strong>${arc.score}</strong> • Best Streak: <strong>${arc.bestStreak}🔥</strong>
      </p>

      <div class="result-rewards">
        <div class="reward-pill">🪙 +${arc.coinsEarned} Loonie Coins</div>
        <div class="reward-pill">🍁 +${arc.xpGain} XP</div>
      </div>

      <div class="unlock-banner">
        ${
          arc.won
            ? 'Ready to unlock the next world? Take the <strong>Boss Knowledge Check</strong> now!'
            : 'Play another quick round or review the lesson, then crush the Boss Knowledge Check!'
        }
      </div>

      <div class="nav-row center-row">
        <button class="btn btn-ghost" data-action="go-map">🗺️ Map</button>
        <button class="btn btn-arcade" data-action="start-arcade" data-level="${level.id}">🎮 Play Again</button>
        <button class="btn btn-secondary" data-action="open-shop">🛍️ Spend Coins</button>
        <button class="btn btn-success btn-lg" data-action="start-quiz" data-level="${level.id}">🏆 Boss Knowledge Check</button>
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
                        <button class="btn btn-arcade btn-lg" data-action="start-arcade" data-level="${level.id}">🎮 Play Arcade!</button>
                        <button class="btn btn-success btn-lg" data-action="start-quiz" data-level="${level.id}">🏆 Boss Check</button>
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
      <button class="btn btn-arcade" data-action="start-arcade" data-level="${level.id}">🎮 Play Arcade</button>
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
  const q = state.quizQuestions[state.quizIndex];
  const pct = Math.round(((state.quizIndex + 1) / state.quizQuestions.length) * 100);

  return `
    <div class="sub-header">
      <button class="btn btn-ghost" data-action="go-map">✕ Exit Boss</button>
      <div class="sub-title">🏆 Boss Knowledge Check • World ${level.number}</div>
      <div class="pill-tag quiz-tag">Score ${Math.round(PASS_THRESHOLD * 100)}%+ to Unlock Next World</div>
    </div>
    <div class="step-progress-wrap">
      <div class="progress-bar-bg"><div class="progress-bar-fill quiz-fill" style="width:${pct}%"></div></div>
      <span>Boss Question ${state.quizIndex + 1} of ${state.quizQuestions.length}</span>
    </div>
    <div class="activity-card">
      <h2 class="question-prompt">${escapeHtml(q.prompt)}</h2>
      ${renderVisual(q.visual)}
      <div class="options-grid">
        ${q.options
          .map(
            (opt, idx) => `
              <button class="option-btn" data-action="quiz-answer" data-index="${idx}">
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
      <h2>${res.passed ? 'Boss Defeated! World Mastered!' : 'So Close! Power Up and Try Again!'}</h2>
      <p class="result-summary">
        You scored <strong>${res.score} out of ${res.total} (${res.percent}%)</strong> on World ${level.number}: ${escapeHtml(level.title)}.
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
          : `<div class="retry-banner">Score at least <strong>${Math.round(PASS_THRESHOLD * 100)}%</strong> (4/5) to unlock the next world. Play Arcade Dash to warm up, then try again!</div>`
      }

      <div class="nav-row center-row">
        <button class="btn btn-ghost" data-action="go-map">🗺️ Quest Map</button>
        ${!res.passed ? `<button class="btn btn-arcade" data-action="start-arcade" data-level="${level.id}">🎮 Warm Up in Arcade</button>` : ''}
        <button class="btn btn-secondary" data-action="start-quiz" data-level="${level.id}">🔁 Retake Boss</button>
        ${res.passed && nextLevel ? `<button class="btn btn-success btn-lg" data-action="start-arcade" data-level="${nextLevel.id}">Play World ${nextLevel.number} →</button>` : ''}
      </div>

      <div class="review-list">
        <h3>Answer Review</h3>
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
          <p class="modal-sub">Pick an animal friend to dash along the trail and cheer you on!</p>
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
          <p class="modal-sub">You have <strong>🪙 ${state.progress.coins} Loonie Coins</strong>. Earn more by solving math in Arcade Dash & Boss Checks!</p>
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

  let mainHtml = '';
  if (state.screen === 'map') mainHtml = renderMapScreen();
  else if (state.screen === 'learn') mainHtml = renderLearnScreen();
  else if (state.screen === 'arcade') mainHtml = renderArcadeScreen();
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
        launchConfetti(50);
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
    case 'start-arcade':
      startArcade(target.dataset.level);
      break;
    case 'arcade-answer':
      handleArcadeAnswer(Number(target.dataset.index));
      break;
    case 'arcade-next':
      advanceArcade();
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
