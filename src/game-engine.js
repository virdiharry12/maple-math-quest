// Maple Math Quest - Game Engine: Heroes, Ranks, Loonie Shop, and Procedural Arcade Question Generator
// Generates fresh Canadian Grade 3 & 4 math rounds for every level so kids can replay infinitely!

export const HEROES = [
  { id: 'beaver', name: 'Barnaby Beaver', emoji: '🦫', cheer: 'Dam good math!' },
  { id: 'moose', name: 'Maple Moose', emoji: '🫎', cheer: 'Moose-tacular job!' },
  { id: 'puffin', name: 'Pippin Puffin', emoji: '🐧', cheer: 'Flying high!' },
  { id: 'bear', name: 'Boreal Bear', emoji: '🐻', cheer: 'Un-bear-lievable!' },
  { id: 'fox', name: 'Arctic Fox', emoji: '🦊', cheer: 'Super sharp thinking!' }
];

export const SHOP_ITEMS = [
  { id: 'crown', name: 'Maple Crown', emoji: '👑', cost: 40, desc: 'Royal crown for math champions' },
  { id: 'hockey', name: 'Hockey Stick', emoji: '🏒', cost: 50, desc: 'Score big math goals' },
  { id: 'canoe', name: 'Red Canoe', emoji: '🛶', cost: 60, desc: 'Paddle across Canadian lakes' },
  { id: 'campfire', name: 'Cozy Campfire', emoji: '🔥', cost: 70, desc: 'Warm up your streak bonus' },
  { id: 'syrup', name: 'Maple Syrup', emoji: '🥞', cost: 80, desc: 'Sweetest reward in Canada' },
  { id: 'aurora', name: 'Northern Lights', emoji: '🌌', cost: 100, desc: 'Rare Arctic sky badge' },
  { id: 'rocket', name: 'Canadarm Rocket', emoji: '🚀', cost: 120, desc: 'Blast off to Grade 4 mastery' },
  { id: 'trophy', name: 'Golden Loonie Trophy', emoji: '🏆', cost: 150, desc: 'Ultimate Math Legend prize' }
];

export const RANKS = [
  { minXp: 0, title: 'Trail Rookie', icon: '🌱' },
  { minXp: 150, title: 'Camp Scout', icon: '⛺' },
  { minXp: 350, title: 'Maple Ranger', icon: '🍁' },
  { minXp: 650, title: 'Northern Explorer', icon: '🧭' },
  { minXp: 1000, title: 'Math Champion', icon: '🏅' },
  { minXp: 1500, title: 'Grand Math Legend', icon: '👑' }
];

export function getHeroById(heroId) {
  return HEROES.find((h) => h.id === heroId) || HEROES[0];
}

export function getRankForXp(xp) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function buildOptions(correctValue, distractors, formatter = (v) => String(v)) {
  const correctStr = formatter(correctValue);
  const set = new Set([correctStr]);
  for (const d of distractors) {
    const s = formatter(d);
    if (s !== correctStr) set.add(s);
    if (set.size === 4) break;
  }
  let bump = 1;
  while (set.size < 4) {
    const fallback = typeof correctValue === 'number' ? formatter(correctValue + bump * 2) : `${correctStr} (${bump})`;
    set.add(fallback);
    bump += 1;
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    options,
    answerIndex: options.indexOf(correctStr)
  };
}

export function generateArcadeQuestion(levelId) {
  switch (levelId) {
    case 'g3-l1': {
      // Place value & rounding up to 1,000
      if (Math.random() < 0.5) {
        const h = randInt(1, 9);
        const t = randInt(1, 9);
        const o = randInt(1, 9);
        const num = h * 100 + t * 10 + o;
        const place = pick(['hundreds', 'tens', 'ones']);
        const digit = place === 'hundreds' ? h : place === 'tens' ? t : o;
        const val = place === 'hundreds' ? h * 100 : place === 'tens' ? t * 10 : o;
        const { options, answerIndex } = buildOptions(val, [digit, digit * 10, digit * 100, val + 10]);
        return {
          prompt: `What is the value of the digit ${digit} in ${num}?`,
          options,
          answerIndex,
          visual: { type: 'placeValue', hundreds: h, tens: t, ones: o },
          explanation: `In ${num}, ${digit} is in the ${place} place, so its value is ${val}.`
        };
      } else {
        const num = randInt(112, 888);
        const rounded = Math.round(num / 10) * 10;
        const { options, answerIndex } = buildOptions(rounded, [rounded - 10, rounded + 10, Math.round(num / 100) * 100]);
        return {
          prompt: `Round ${num} to the nearest ten!`,
          options,
          answerIndex,
          explanation: `Look at the ones digit (${num % 10}): ${num} rounds to ${rounded}.`
        };
      }
    }

    case 'g3-l2': {
      // Addition & subtraction up to 1,000
      if (Math.random() < 0.55) {
        const a = randInt(115, 480);
        const b = randInt(110, 420);
        const ans = a + b;
        const { options, answerIndex } = buildOptions(ans, [ans - 10, ans + 10, ans + 100, ans - 2]);
        return {
          prompt: `Trail Sum! What is ${a} + ${b}?`,
          options,
          answerIndex,
          explanation: `${a} + ${b} = ${ans}.`
        };
      } else {
        const a = randInt(350, 900);
        const b = randInt(115, a - 50);
        const ans = a - b;
        const { options, answerIndex } = buildOptions(ans, [ans + 10, ans - 10, ans + 100, ans + 5]);
        return {
          prompt: `Trail Difference! What is ${a} - ${b}?`,
          options,
          answerIndex,
          explanation: `${a} - ${b} = ${ans}.`
        };
      }
    }

    case 'g3-l3': {
      // Multiplication & division up to 7x7
      const a = randInt(2, 7);
      const b = randInt(2, 7);
      const prod = a * b;
      if (Math.random() < 0.6) {
        const { options, answerIndex } = buildOptions(prod, [prod + a, Math.max(2, prod - b), a + b, prod + 2]);
        return {
          prompt: `Campfire Multiply: ${a} × ${b} = ?`,
          options,
          answerIndex,
          visual: { type: 'array', rows: a, cols: b, icon: '🍁' },
          explanation: `${a} rows of ${b} equals ${prod}.`
        };
      } else {
        const { options, answerIndex } = buildOptions(b, [b + 1, Math.max(1, b - 1), a + 1, b + 2]);
        return {
          prompt: `Fair Share Divide: ${prod} ÷ ${a} = ?`,
          options,
          answerIndex,
          explanation: `Because ${a} × ${b} = ${prod}, ${prod} ÷ ${a} = ${b}.`
        };
      }
    }

    case 'g3-l4': {
      // Patterns & missing numbers
      if (Math.random() < 0.5) {
        const start = randInt(4, 25);
        const step = randInt(3, 9);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const ans = start + step * 4;
        const { options, answerIndex } = buildOptions(ans, [ans - 2, ans + 2, ans + step, ans - step + 1]);
        return {
          prompt: `What comes next? ${seq.join(', ')}, ___`,
          options,
          answerIndex,
          visual: { type: 'pattern', items: [...seq.map(String), '?'], rule: `Find the jump!` },
          explanation: `The pattern adds ${step} each time: ${seq[3]} + ${step} = ${ans}.`
        };
      } else {
        const a = randInt(8, 28);
        const missing = randInt(5, 19);
        const total = a + missing;
        const { options, answerIndex } = buildOptions(missing, [missing + 2, Math.max(1, missing - 2), missing + 5, total]);
        return {
          prompt: `Balance the seesaw! ${a} + ___ = ${total}`,
          options,
          answerIndex,
          explanation: `${a} + ${missing} = ${total}.`
        };
      }
    }

    case 'g3-l5': {
      // Perimeter, area & Canadian metric units
      const w = randInt(3, 7);
      const h = randInt(2, 5);
      if (Math.random() < 0.5) {
        const perim = 2 * (w + h);
        const { options, answerIndex } = buildOptions(perim, [w + h, w * h, perim + 2, perim - 2], (v) => `${v} cm`);
        return {
          prompt: `Find the PERIMETER of this ${w} cm by ${h} cm rectangle!`,
          options,
          answerIndex,
          visual: { type: 'rectangle', width: w, height: h, unit: 'cm' },
          explanation: `Perimeter = ${w} + ${h} + ${w} + ${h} = ${perim} cm.`
        };
      } else {
        const metres = randInt(2, 9);
        const cm = metres * 100;
        const { options, answerIndex } = buildOptions(cm, [metres * 10, metres * 1000, cm + 100, cm - 50], (v) => `${v} cm`);
        return {
          prompt: `Metric Converter! How many centimetres are in ${metres} metres?`,
          options,
          answerIndex,
          explanation: `1 m = 100 cm, so ${metres} m = ${cm} cm.`
        };
      }
    }

    case 'g3-l6': {
      // Canadian coins (no pennies!)
      const toonies = randInt(1, 3);
      const loonies = randInt(0, 2);
      const quarters = randInt(1, 3);
      const totalCents = toonies * 200 + loonies * 100 + quarters * 25;
      const fmt = (c) => `$${(c / 100).toFixed(2)}`;
      const { options, answerIndex } = buildOptions(
        totalCents,
        [totalCents + 25, totalCents - 25, totalCents + 100, Math.max(25, totalCents - 100)],
        fmt
      );
      const coins = [
        ...Array(toonies).fill('toonie'),
        ...Array(loonies).fill('loonie'),
        ...Array(quarters).fill('quarter')
      ];
      return {
        prompt: `Count the Canadian coins! How much money is here?`,
        options,
        answerIndex,
        visual: { type: 'coins', coins },
        explanation: `${toonies} toonie(s) + ${loonies} loonie(s) + ${quarters} quarter(s) = ${fmt(totalCents)}.`
      };
    }

    case 'g4-l1': {
      // Rounding to nearest 1,000 or decimal tenths addition
      if (Math.random() < 0.5) {
        const num = randInt(1200, 8800);
        const rounded = Math.round(num / 1000) * 1000;
        const { options, answerIndex } = buildOptions(rounded, [rounded + 1000, Math.max(1000, rounded - 1000), Math.round(num / 100) * 100], (v) => v.toLocaleString('en-CA'));
        return {
          prompt: `Mountain Peak Round: Round ${num.toLocaleString('en-CA')} to the nearest thousand!`,
          options,
          answerIndex,
          explanation: `${num.toLocaleString('en-CA')} rounds to ${rounded.toLocaleString('en-CA')}.`
        };
      } else {
        const a = randInt(11, 45);
        const b = randInt(11, 34);
        const sum = a + b;
        const fmt = (v) => (v / 10).toFixed(1);
        const { options, answerIndex } = buildOptions(sum, [sum + 1, sum - 1, sum + 10, sum - 10], fmt);
        return {
          prompt: `Decimal Dash: ${fmt(a)} + ${fmt(b)} = ?`,
          options,
          answerIndex,
          explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`
        };
      }
    }

    case 'g4-l2': {
      // Grade 4 multiplication up to 10x10 and 2-digit x 1-digit
      if (Math.random() < 0.5) {
        const a = randInt(6, 10);
        const b = randInt(6, 10);
        const ans = a * b;
        const { options, answerIndex } = buildOptions(ans, [ans + a, ans - b, ans + 4, ans - 2]);
        return {
          prompt: `Lightning Facts: ${a} × ${b} = ?`,
          options,
          answerIndex,
          explanation: `${a} × ${b} = ${ans}.`
        };
      } else {
        const a = randInt(12, 34);
        const b = randInt(2, 5);
        const ans = a * b;
        const { options, answerIndex } = buildOptions(ans, [ans + 10, ans - 10, ans + b, ans - b]);
        return {
          prompt: `Power Multiply: ${a} × ${b} = ?`,
          options,
          answerIndex,
          explanation: `Split ${a} into tens and ones: ${a} × ${b} = ${ans}.`
        };
      }
    }

    case 'g4-l3': {
      // Fractions & tenths
      const n = randInt(1, 9);
      const { options, answerIndex } = buildOptions(n, [n === 9 ? 8 : n + 1, n === 1 ? 2 : n - 1, 10 - n], (v) => `0.${v}`);
      return {
        prompt: `Fraction Bridge: Write ${n}/10 as a decimal!`,
        options,
        answerIndex,
        visual: { type: 'fractionBar', numerator: n, denominator: 10, label: `${n}/10` },
        explanation: `${n} tenths is written as 0.${n}.`
      };
    }

    case 'g4-l4': {
      // Algebra variables & input-output
      const mult = randInt(2, 6);
      const add = randInt(1, 5);
      const input = randInt(2, 8);
      const out = input * mult + add;
      const { options, answerIndex } = buildOptions(out, [out + mult, Math.max(1, out - add), input + mult + add, out + 2]);
      return {
        prompt: `Function Machine: Rule is "× ${mult}, then + ${add}". Input is ${input}. What is the output?`,
        options,
        answerIndex,
        visual: { type: 'pattern', items: [`In: ${input}`, `× ${mult}`, `+ ${add}`, 'Out: ?'], rule: `× ${mult} + ${add}` },
        explanation: `${input} × ${mult} = ${input * mult}, then + ${add} = ${out}.`
      };
    }

    case 'g4-l5': {
      // Rectangle area & metric conversions
      if (Math.random() < 0.5) {
        const w = randInt(4, 11);
        const h = randInt(3, 8);
        const area = w * h;
        const { options, answerIndex } = buildOptions(area, [2 * (w + h), w + h, area + w, area - h], (v) => `${v} m²`);
        return {
          prompt: `Rink Builder! What is the AREA of a ${w} m × ${h} m rectangle?`,
          options,
          answerIndex,
          visual: { type: 'rectangle', width: w, height: h, unit: 'm' },
          explanation: `Area = length × width = ${w} × ${h} = ${area} m².`
        };
      } else {
        const kg = randInt(2, 9);
        const g = kg * 1000;
        const { options, answerIndex } = buildOptions(g, [kg * 100, kg * 10, g + 1000, g - 500], (v) => `${v.toLocaleString('en-CA')} g`);
        return {
          prompt: `Metric Lab: How many grams are in ${kg} kilograms?`,
          options,
          answerIndex,
          explanation: `1 kg = 1,000 g, so ${kg} kg = ${g.toLocaleString('en-CA')} g.`
        };
      }
    }

    case 'g4-l6':
    default: {
      // Canadian budget change & mean
      if (Math.random() < 0.5) {
        const costCents = pick([325, 450, 675, 725, 850, 1150, 1275, 1425]);
        const change = 2000 - costCents;
        const fmt = (c) => `$${(c / 100).toFixed(2)}`;
        const { options, answerIndex } = buildOptions(change, [change + 50, change - 50, change + 100, change - 25], fmt);
        return {
          prompt: `Lodge Cashier! Item costs ${fmt(costCents)}. Paid with $20.00. What is the change?`,
          options,
          answerIndex,
          explanation: `$20.00 - ${fmt(costCents)} = ${fmt(change)}.`
        };
      } else {
        const mid = randInt(5, 14);
        const nums = [mid - 4, mid - 2, mid, mid + 2, mid + 4];
        const { options, answerIndex } = buildOptions(mid, [mid - 2, mid + 2, mid + 4, mid - 1]);
        return {
          prompt: `Data Lodge: Find the MEAN (average) of ${nums.join(', ')}!`,
          options,
          answerIndex,
          explanation: `Sum = ${mid * 5}, and ${mid * 5} ÷ 5 = ${mid}.`
        };
      }
    }
  }
}
