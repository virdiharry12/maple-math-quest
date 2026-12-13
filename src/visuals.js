// Interactive visual diagram renderer for Maple Math Quest (PWA)

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const COIN_META = {
  toonie: { label: '$2', name: 'Toonie', cls: 'coin-toonie' },
  loonie: { label: '$1', name: 'Loonie', cls: 'coin-loonie' },
  quarter: { label: '25¢', name: 'Quarter', cls: 'coin-quarter' },
  dime: { label: '10¢', name: 'Dime', cls: 'coin-dime' },
  nickel: { label: '5¢', name: 'Nickel', cls: 'coin-nickel' }
};

export function renderVisual(visual) {
  if (!visual) return '';

  switch (visual.type) {
    case 'placeValue': {
      const h = visual.hundreds || 0;
      const t = visual.tens || 0;
      const o = visual.ones || 0;
      return `
        <div class="visual-box pv-grid" aria-label="Place value chart: ${h} hundreds, ${t} tens, ${o} ones">
          <div class="pv-col">
            <div class="pv-head">Hundreds</div>
            <div class="pv-blocks">${'<span class="pv-hundred">100</span>'.repeat(Math.min(h, 9))}</div>
            <div class="pv-num">${h} (${h * 100})</div>
          </div>
          <div class="pv-col">
            <div class="pv-head">Tens</div>
            <div class="pv-blocks">${'<span class="pv-ten">10</span>'.repeat(Math.min(t, 9))}</div>
            <div class="pv-num">${t} (${t * 10})</div>
          </div>
          <div class="pv-col">
            <div class="pv-head">Ones</div>
            <div class="pv-blocks">${'<span class="pv-one">1</span>'.repeat(Math.min(o, 9))}</div>
            <div class="pv-num">${o} (${o})</div>
          </div>
        </div>
      `;
    }

    case 'numberLine': {
      const { min, max, value, target } = visual;
      const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
      const targetPct = Math.max(0, Math.min(100, ((target - min) / (max - min)) * 100));
      return `
        <div class="visual-box nl-wrap">
          <div class="nl-track">
            <div class="nl-marker nl-target" style="left:${targetPct}%"><span>${target}</span></div>
            <div class="nl-marker nl-value" style="left:${pct}%"><span>${value}</span></div>
          </div>
          <div class="nl-ends">
            <span>${min}</span>
            <span>${Math.round((min + max) / 2)}</span>
            <span>${max}</span>
          </div>
        </div>
      `;
    }

    case 'equationBox':
      return `
        <div class="visual-box eq-box">
          <div class="eq-left">${escapeHtml(visual.left)}</div>
          <div class="eq-arrow">➜</div>
          <div class="eq-right">${escapeHtml(visual.right)}</div>
        </div>
      `;

    case 'array': {
      const rows = [];
      for (let r = 0; r < visual.rows; r++) {
        rows.push(`<div class="array-row">${`<span class="array-item">${escapeHtml(visual.icon || '🍁')}</span>`.repeat(visual.cols)}</div>`);
      }
      return `
        <div class="visual-box array-wrap" aria-label="${visual.rows} rows of ${visual.cols}">
          <div class="array-grid">${rows.join('')}</div>
          <div class="array-caption">${visual.rows} rows × ${visual.cols} in each row</div>
        </div>
      `;
    }

    case 'pattern':
      return `
        <div class="visual-box pattern-wrap">
          <div class="pattern-row">
            ${visual.items.map((item) => `<span class="pattern-chip">${escapeHtml(item)}</span>`).join('<span class="pattern-sep">→</span>')}
          </div>
          <div class="pattern-rule">Rule hint: ${escapeHtml(visual.rule)}</div>
        </div>
      `;

    case 'rectangle': {
      const cells = visual.width * visual.height;
      const showGrid = cells <= 48;
      return `
        <div class="visual-box rect-wrap">
          <div class="rect-top-label">${visual.width} ${escapeHtml(visual.unit)}</div>
          <div class="rect-mid">
            <div class="rect-side-label">${visual.height} ${escapeHtml(visual.unit)}</div>
            <div class="rect-shape" style="grid-template-columns: repeat(${visual.width}, 1fr); width: ${Math.min(240, visual.width * 34)}px; height: ${Math.min(160, visual.height * 34)}px;">
              ${showGrid ? '<div class="rect-cell"></div>'.repeat(cells) : `<div class="rect-fill">${visual.width} × ${visual.height}</div>`}
            </div>
          </div>
        </div>
      `;
    }

    case 'metricTable':
      return `
        <div class="visual-box metric-grid">
          <div class="metric-card"><strong>Length</strong><span>1 m = 100 cm</span><span>1 km = 1,000 m</span></div>
          <div class="metric-card"><strong>Mass</strong><span>1 kg = 1,000 g</span><span>Apple ≈ 150 g</span></div>
          <div class="metric-card"><strong>Capacity</strong><span>1 L = 1,000 mL</span><span>Milk jug ≈ 4 L</span></div>
        </div>
      `;

    case 'coins':
      return `
        <div class="visual-box coins-row">
          ${visual.coins
            .map((c) => {
              const meta = COIN_META[c] || COIN_META.loonie;
              return `
                <div class="coin-item">
                  <div class="coin-disc ${meta.cls}">${meta.label}</div>
                  <div class="coin-name">${meta.name}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

    case 'barChart': {
      const maxVal = Math.max(...visual.values, 1);
      return `
        <div class="visual-box chart-wrap">
          <div class="chart-bars">
            ${visual.labels
              .map((label, idx) => {
                const val = visual.values[idx];
                const hPct = Math.round((val / maxVal) * 100);
                return `
                  <div class="chart-col">
                    <div class="chart-val">${val}</div>
                    <div class="chart-bar-track">
                      <div class="chart-bar" style="height:${hPct}%"></div>
                    </div>
                    <div class="chart-label">${escapeHtml(label)}</div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    case 'fractionBar': {
      const parts = [];
      for (let i = 0; i < visual.denominator; i++) {
        parts.push(`<div class="frac-part ${i < visual.numerator ? 'filled' : ''}"></div>`);
      }
      return `
        <div class="visual-box frac-wrap">
          <div class="frac-bar">${parts.join('')}</div>
          <div class="frac-label">${escapeHtml(visual.label || `${visual.numerator}/${visual.denominator}`)}</div>
        </div>
      `;
    }

    case 'angles':
      return `
        <div class="visual-box angles-row">
          <div class="angle-card">
            <svg viewBox="0 0 90 70" width="90" height="70" aria-hidden="true">
              <line x1="15" y1="55" x2="78" y2="55" stroke="#1D3557" stroke-width="4" stroke-linecap="round"/>
              <line x1="15" y1="55" x2="62" y2="18" stroke="#D62828" stroke-width="4" stroke-linecap="round"/>
              <path d="M 35 55 A 20 20 0 0 0 30 43" fill="none" stroke="#F77F00" stroke-width="3"/>
            </svg>
            <strong>Acute</strong>
            <span>Less than 90°</span>
          </div>
          <div class="angle-card">
            <svg viewBox="0 0 90 70" width="90" height="70" aria-hidden="true">
              <line x1="20" y1="55" x2="78" y2="55" stroke="#1D3557" stroke-width="4" stroke-linecap="round"/>
              <line x1="20" y1="55" x2="20" y2="10" stroke="#2A9D8F" stroke-width="4" stroke-linecap="round"/>
              <rect x="20" y="40" width="15" height="15" fill="none" stroke="#F77F00" stroke-width="3"/>
            </svg>
            <strong>Right</strong>
            <span>Exactly 90°</span>
          </div>
          <div class="angle-card">
            <svg viewBox="0 0 90 70" width="90" height="70" aria-hidden="true">
              <line x1="42" y1="55" x2="82" y2="55" stroke="#1D3557" stroke-width="4" stroke-linecap="round"/>
              <line x1="42" y1="55" x2="10" y2="24" stroke="#6C5CE7" stroke-width="4" stroke-linecap="round"/>
              <path d="M 60 55 A 18 18 0 0 0 29 42" fill="none" stroke="#F77F00" stroke-width="3"/>
            </svg>
            <strong>Obtuse</strong>
            <span>90° to 180°</span>
          </div>
        </div>
      `;

    default:
      return '';
  }
}
