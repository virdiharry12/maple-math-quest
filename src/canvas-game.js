// Maple Math Quest - Live 60 FPS Canvas 2D Game Engine
// Modes:
//   1. 'runner'  - Maple River Runner: move hero between 4 lanes to dash through the right math portal!
//   2. 'catcher' - Sky Math Catcher: tap falling parachute crates or move your hero to catch the right answer!

import { generateArcadeQuestion, getHeroById } from './game-engine.js';
import { playCoin, playStreak, playWrong, playUnlockFanfare } from './audio.js';
import { launchConfetti } from './confetti.js';

const GOAL_GATES = 7;

export function mountCanvasGame({
  container,
  mode = 'runner',
  levelId,
  levelTitle,
  heroId,
  onHudUpdate,
  onFinish
}) {
  const hero = getHeroById(heroId);
  const canvas = document.createElement('canvas');
  canvas.className = 'game-canvas';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = 800;
  let height = 460;
  let rafId = null;
  let destroyed = false;

  // Game state
  const g = {
    mode,
    score: 0,
    coins: 0,
    hearts: 3,
    streak: 0,
    bestStreak: 0,
    cleared: 0,
    time: 0,
    shake: 0,
    turbo: false,
    question: null,
    feedback: null, // { text, good, timer }
    particles: [],
    popups: [],
    // Runner specific
    lane: 1, // 0..3
    heroY: 0,
    targetY: 0,
    gateX: 0,
    gateSpeed: 105,
    gateResolved: false,
    scrollX: 0,
    bonusCoins: [],
    // Catcher specific
    heroX: 400,
    crates: [],
    waveResolved: false
  };

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width || 800));
    height = Math.max(380, Math.min(520, Math.floor(width * 0.58)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.heroY = laneCenterY(g.lane);
    g.targetY = g.heroY;
    if (g.heroX > width - 40) g.heroX = width / 2;
  }

  function laneTop() {
    return 104;
  }

  function laneHeight() {
    return (height - laneTop() - 24) / 4;
  }

  function laneCenterY(laneIdx) {
    return laneTop() + laneHeight() * laneIdx + laneHeight() / 2;
  }

  function spawnParticles(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 6;
      g.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 4 + Math.random() * 6,
        color,
        life: 1
      });
    }
  }

  function addPopup(x, y, text, color = '#FFB703') {
    g.popups.push({ x, y, text, color, life: 1 });
  }

  function emitHud() {
    if (onHudUpdate) {
      onHudUpdate({
        score: g.score,
        coins: g.coins,
        hearts: g.hearts,
        streak: g.streak,
        cleared: g.cleared,
        goal: GOAL_GATES,
        turbo: g.turbo,
        prompt: g.question ? g.question.prompt : ''
      });
    }
  }

  function spawnNextRound() {
    if (g.cleared >= GOAL_GATES || g.hearts <= 0) {
      finishGame();
      return;
    }

    g.question = generateArcadeQuestion(levelId);
    g.gateResolved = false;
    g.waveResolved = false;

    if (g.mode === 'runner') {
      g.gateX = width + 90;
      g.gateSpeed = Math.min(180, 108 + g.cleared * 10 + (g.turbo ? 22 : 0));
      // Spawn 3 collectible bonus coins along the path
      g.bonusCoins = [0, 1, 2].map((i) => ({
        x: width * 0.45 + i * 110,
        lane: Math.floor(Math.random() * 4),
        collected: false
      }));
    } else {
      // Catcher: spawn 4 gently falling parachute crates spaced across the screen
      const pad = 64;
      const usable = Math.max(200, width - pad * 2);
      const step = usable / 3;
      g.crates = g.question.options.map((opt, idx) => ({
        index: idx,
        label: opt,
        x: pad + idx * step,
        y: 96 + (idx % 2) * 26,
        vy: 38 + g.cleared * 4 + Math.random() * 8,
        swayOffset: Math.random() * Math.PI * 2,
        popped: false
      }));
    }
    emitHud();
  }

  function handleAnswerResult(isCorrect, hitX, hitY) {
    if (isCorrect) {
      g.streak += 1;
      g.bestStreak = Math.max(g.bestStreak, g.streak);
      g.turbo = g.streak >= 3;
      const mult = g.streak >= 4 ? 3 : g.streak >= 2 ? 2 : 1;
      const pts = 120 * mult;
      const coinGain = 6 * mult;
      g.score += pts;
      g.coins += coinGain;
      g.cleared += 1;
      spawnParticles(hitX, hitY, '#FFB703', 26);
      spawnParticles(hitX, hitY, '#2B9348', 14);
      addPopup(hitX, hitY - 18, `+${pts}  +${coinGain}🪙`, '#2B9348');
      g.feedback = {
        text: g.turbo ? `🔥 TURBO STREAK ${g.streak}x! ${hero.cheer}` : `✨ ${hero.cheer}`,
        good: true,
        timer: 1.0
      };
      if (g.streak >= 2) playStreak(g.streak);
      else playCoin();
    } else {
      g.streak = 0;
      g.turbo = false;
      g.hearts -= 1;
      g.shake = 12;
      spawnParticles(hitX, hitY, '#D62828', 22);
      addPopup(hitX, hitY - 18, 'Ouch! -1 ❤️', '#D62828');
      const correctAns = g.question.options[g.question.answerIndex];
      g.feedback = {
        text: `Answer was ${correctAns} — ${g.question.explanation}`,
        good: false,
        timer: 1.8
      };
      playWrong();
    }
    emitHud();
  }

  function finishGame() {
    if (destroyed) return;
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    const won = g.cleared >= GOAL_GATES;
    const bonusCoins = won ? 30 : 8;
    const xpGain = Math.round(g.score / 8) + (won ? 40 : 12);
    if (won) {
      playUnlockFanfare();
      launchConfetti(95);
    }
    if (onFinish) {
      onFinish({
        won,
        mode: g.mode,
        score: g.score,
        coinsEarned: g.coins + bonusCoins,
        xpGain,
        bestStreak: g.bestStreak,
        cleared: g.cleared,
        goal: GOAL_GATES
      });
    }
  }

  // Pointer & touch handling directly on the canvas (iPad-friendly!)
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function onPointerDown(e) {
    e.preventDefault();
    const { x, y } = getCanvasCoords(e);

    if (g.mode === 'runner') {
      const idx = Math.floor((y - laneTop()) / laneHeight());
      if (idx >= 0 && idx < 4) {
        g.lane = idx;
        g.targetY = laneCenterY(idx);
        // If user taps directly on a portal gate when it's visible, dash into it immediately!
        if (!g.gateResolved && x >= g.gateX - 75 && x <= g.gateX + 95) {
          g.gateX = 128; // Snap hero dash right into the portal!
        }
      }
    } else if (g.mode === 'catcher' && !g.waveResolved) {
      g.heroX = Math.max(44, Math.min(width - 44, x));
      // Check if kid tapped directly on one of the falling parachute crates!
      for (const c of g.crates) {
        if (!c.popped && Math.abs(x - c.x) <= 56 && Math.abs(y - c.y) <= 46) {
          c.popped = true;
          g.waveResolved = true;
          handleAnswerResult(c.index === g.question.answerIndex, c.x, c.y);
          setTimeout(() => {
            if (!destroyed) spawnNextRound();
          }, c.index === g.question.answerIndex ? 650 : 1500);
          return;
        }
      }
    }
  }

  function onPointerMove(e) {
    if (g.mode !== 'catcher') return;
    if (e.buttons === 0 && !e.touches) return;
    const { x } = getCanvasCoords(e);
    g.heroX = Math.max(44, Math.min(width - 44, x));
  }

  function onKeyDown(e) {
    if (destroyed) return;
    if (g.mode === 'runner') {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        g.lane = Math.max(0, g.lane - 1);
        g.targetY = laneCenterY(g.lane);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        g.lane = Math.min(3, g.lane + 1);
        g.targetY = laneCenterY(g.lane);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        g.lane = Number(e.key) - 1;
        g.targetY = laneCenterY(g.lane);
      }
    } else if (g.mode === 'catcher') {
      if (e.key === 'ArrowLeft' || e.key === 'a') g.heroX = Math.max(44, g.heroX - 42);
      if (e.key === 'ArrowRight' || e.key === 'd') g.heroX = Math.min(width - 44, g.heroX + 42);
    }
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCanadianBackdrop() {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (g.mode === 'runner') {
      sky.addColorStop(0, '#8ECAE6');
      sky.addColorStop(0.45, '#DFF6FF');
      sky.addColorStop(1, '#B7E4C7');
    } else {
      sky.addColorStop(0, '#1D3557');
      sky.addColorStop(0.55, '#457B9D');
      sky.addColorStop(1, '#E8F4FA');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Parallax Rocky Mountains
    const mOffset = (g.scrollX * 0.15) % 240;
    ctx.fillStyle = g.mode === 'runner' ? '#6D9DC5' : '#2C4D75';
    for (let x = -240; x < width + 240; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x - mOffset, height);
      ctx.lineTo(x - mOffset + 120, 120);
      ctx.lineTo(x - mOffset + 240, height);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(x - mOffset + 120, 120);
      ctx.lineTo(x - mOffset + 88, 175);
      ctx.lineTo(x - mOffset + 152, 175);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = g.mode === 'runner' ? '#6D9DC5' : '#2C4D75';
    }

    // Parallax Pine Trees
    const tOffset = (g.scrollX * 0.45) % 90;
    ctx.fillStyle = g.mode === 'runner' ? '#2D6A4F' : '#1B4332';
    for (let x = -90; x < width + 90; x += 90) {
      const tx = x - tOffset;
      ctx.beginPath();
      ctx.moveTo(tx + 24, height - 86);
      ctx.lineTo(tx, height - 22);
      ctx.lineTo(tx + 48, height - 22);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawQuestionHeader() {
    if (!g.question) return;
    ctx.save();
    drawRoundedRect(16, 12, width - 32, 74, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = g.turbo ? '#FF6B35' : '#1D3557';
    ctx.stroke();

    ctx.fillStyle = '#D62828';
    ctx.font = '800 13px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    const sub = g.mode === 'runner'
      ? `TAP A LANE TO DASH THROUGH THE RIGHT ANSWER • ${levelTitle}`
      : `TAP THE RIGHT PARACHUTE CRATE BEFORE IT LANDS! • ${levelTitle}`;
    ctx.fillText(sub.toUpperCase(), width / 2, 33);

    ctx.fillStyle = '#1D3557';
    const fontSize = g.question.prompt.length > 48 ? 17 : 21;
    ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.fillText(g.question.prompt, width / 2, 66, width - 56);
    ctx.restore();
  }

  function drawRunner(dt) {
    g.scrollX += (g.turbo ? 210 : 145) * dt;
    g.heroY += (g.targetY - g.heroY) * Math.min(1, dt * 16);

    // Draw 4 interactive Canadian river/trail lanes
    const lh = laneHeight();
    for (let i = 0; i < 4; i++) {
      const y = laneTop() + i * lh;
      ctx.fillStyle = i === g.lane ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.18)';
      drawRoundedRect(14, y + 4, width - 28, lh - 8, 14);
      ctx.fill();
      if (i === g.lane) {
        ctx.strokeStyle = g.turbo ? '#FF6B35' : '#2A9D8F';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    // Bonus Loonie Coins along the lanes
    const heroX = 96;
    for (const bc of g.bonusCoins) {
      if (bc.collected) continue;
      bc.x -= g.gateSpeed * 0.9 * dt;
      const cy = laneCenterY(bc.lane);
      // Draw coin
      ctx.beginPath();
      ctx.arc(bc.x, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#FFB703';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#9C5C00';
      ctx.stroke();
      ctx.fillStyle = '#5C3400';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$1', bc.x, cy + 4);

      if (Math.abs(bc.x - heroX) < 34 && Math.abs(cy - g.heroY) < 32) {
        bc.collected = true;
        g.coins += 2;
        g.score += 25;
        playCoin();
        spawnParticles(bc.x, cy, '#FFB703', 10);
        addPopup(bc.x, cy - 12, '+2🪙', '#B56B00');
        emitHud();
      }
    }

    // Move & draw the 4 Answer Portals
    if (!g.gateResolved && g.question) {
      g.gateX -= g.gateSpeed * dt;
      const gateW = Math.min(168, Math.max(115, width * 0.22));
      const gateH = lh - 16;

      for (let i = 0; i < 4; i++) {
        const cy = laneCenterY(i);
        const gx = g.gateX - gateW / 2;
        const gy = cy - gateH / 2;

        drawRoundedRect(gx, gy, gateW, gateH, 16);
        ctx.fillStyle = i === g.lane ? '#1D3557' : '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = i === g.lane ? '#FFB703' : '#1D3557';
        ctx.stroke();

        ctx.fillStyle = i === g.lane ? '#FFFFFF' : '#1D3557';
        ctx.font = '900 18px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(g.question.options[i]), g.gateX, cy + 7, gateW - 16);
      }

      // Collision check with hero
      if (g.gateX <= heroX + 42) {
        g.gateResolved = true;
        const isCorrect = g.lane === g.question.answerIndex;
        handleAnswerResult(isCorrect, heroX + 24, g.heroY);
        setTimeout(() => {
          if (!destroyed) spawnNextRound();
        }, isCorrect ? 650 : 1550);
      }
    }

    // Draw Hero with animated hop + Turbo aura
    const hop = Math.sin(g.time * 12) * 4;
    if (g.turbo) {
      ctx.beginPath();
      ctx.arc(heroX, g.heroY + hop, 34, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 183, 3, 0.35)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(heroX, g.heroY + hop, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = g.turbo ? '#FF6B35' : '#D62828';
    ctx.stroke();

    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hero.emoji, heroX, g.heroY + hop + 12);
  }

  function drawCatcher(dt) {
    // Snowy ground
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, height - 54, width, 54);
    ctx.fillStyle = '#D8ECF8';
    ctx.fillRect(0, height - 54, width, 6);

    // Draw falling parachute answer crates
    if (!g.waveResolved && g.question) {
      let missedCorrect = false;
      for (const c of g.crates) {
        if (c.popped) continue;
        c.y += c.vy * dt;
        const swayX = c.x + Math.sin(g.time * 2.5 + c.swayOffset) * 14;

        // Parachute canopy
        ctx.beginPath();
        ctx.arc(swayX, c.y - 26, 26, Math.PI, 0);
        ctx.fillStyle = c.index % 2 === 0 ? '#D62828' : '#2A9D8F';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(swayX - 22, c.y - 26);
        ctx.lineTo(swayX - 16, c.y - 8);
        ctx.moveTo(swayX + 22, c.y - 26);
        ctx.lineTo(swayX + 16, c.y - 8);
        ctx.stroke();

        // Answer crate
        const cw = Math.min(130, Math.max(84, width * 0.2));
        drawRoundedRect(swayX - cw / 2, c.y - 12, cw, 42, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#1D3557';
        ctx.stroke();

        ctx.fillStyle = '#1D3557';
        ctx.font = '900 17px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(c.label), swayX, c.y + 15, cw - 12);

        // Hero basket catch collision
        if (Math.abs(swayX - g.heroX) < 52 && c.y >= height - 92 && c.y <= height - 38) {
          c.popped = true;
          g.waveResolved = true;
          const isCorrect = c.index === g.question.answerIndex;
          handleAnswerResult(isCorrect, swayX, c.y);
          setTimeout(() => {
            if (!destroyed) spawnNextRound();
          }, isCorrect ? 650 : 1500);
          break;
        }

        if (c.y > height - 20 && c.index === g.question.answerIndex) {
          missedCorrect = true;
        }
      }

      if (missedCorrect && !g.waveResolved) {
        g.waveResolved = true;
        handleAnswerResult(false, width / 2, height - 60);
        setTimeout(() => {
          if (!destroyed) spawnNextRound();
        }, 1550);
      }
    }

    // Draw Hero on sled at bottom
    const hy = height - 48;
    ctx.beginPath();
    ctx.arc(g.heroX, hy, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = g.turbo ? '#FF6B35' : '#1D3557';
    ctx.stroke();
    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hero.emoji, g.heroX, hy + 12);
  }

  function drawEffects(dt) {
    // Particles
    for (let i = g.particles.length - 1; i >= 0; i--) {
      const p = g.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2;
      p.life -= dt * 1.6;
      if (p.life <= 0) {
        g.particles.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }
    }

    // Floating score popups
    for (let i = g.popups.length - 1; i >= 0; i--) {
      const pop = g.popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt * 1.2;
      if (pop.life <= 0) {
        g.popups.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = pop.life;
        ctx.font = '900 19px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }

    // Feedback toast inside canvas
    if (g.feedback) {
      g.feedback.timer -= dt;
      if (g.feedback.timer <= 0) {
        g.feedback = null;
      } else {
        ctx.save();
        drawRoundedRect(width / 2 - Math.min(280, width * 0.44), height - 56, Math.min(560, width * 0.88), 42, 14);
        ctx.fillStyle = g.feedback.good ? 'rgba(43, 147, 72, 0.94)' : 'rgba(193, 18, 31, 0.94)';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 15px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(g.feedback.text, width / 2, height - 30, Math.min(530, width * 0.84));
        ctx.restore();
      }
    }
  }

  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    g.time += dt;

    ctx.save();
    if (g.shake > 0) {
      ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      g.shake = Math.max(0, g.shake - dt * 36);
    }

    drawCanadianBackdrop();
    if (g.mode === 'runner') drawRunner(dt);
    else drawCatcher(dt);
    drawQuestionHeader();
    drawEffects(dt);

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', resize);

  resize();
  spawnNextRound();
  rafId = requestAnimationFrame(loop);

  return function unmount() {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', resize);
  };
}
