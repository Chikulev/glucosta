(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const el = (id) => document.getElementById(id);

  function svgEl(tag, attrs = {}) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  }

  // Smooth cubic Bezier path through points
  function smoothPath(points) {
    if (points.length < 2) return '';
    let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }

  // 1. 4 Distinct Portal Themes with full localStorage persistence across reloads & pages
  const THEME_KEY = 'glucosta_portal_theme';
  const VALID_THEMES = ['glass', 'graphite', 'summer', 'asphalt'];
  function applyPortalTheme(theme, save = false) {
    const t = VALID_THEMES.includes(theme) ? theme : 'glass';
    document.documentElement.dataset.ltheme = t;
    document.querySelectorAll('.th-pill').forEach((b) => b.classList.toggle('active', b.dataset.lt === t));
    if (save) {
      try { localStorage.setItem(THEME_KEY, t); } catch {}
    }
  }
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) applyPortalTheme(saved, false);
  } catch {}
  document.querySelectorAll('.th-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyPortalTheme(btn.dataset.lt, true));
  });




  // 2. Inline XE Mini-Calculator on article-fchi-he.html (runs before index-only Panorama!)
  const xeW = el('xe-mc-weight');
  const xeC = el('xe-mc-carbs');
  const xeOut = el('xe-mc-out');
  if (xeW && xeC && xeOut) {
    const updXe = () => {
      const w = Math.max(0, Number(xeW.value) || 0);
      const c = Math.max(0, Math.min(100, Number(xeC.value) || 0));
      const gramsCarbs = (w * c) / 100;
      const xe = gramsCarbs / 10;
      xeOut.textContent = `${xe.toFixed(1)} ХЕ (${gramsCarbs.toFixed(1)} г угл.)`;
    };
    xeW.addEventListener('input', updXe);
    xeW.addEventListener('change', updXe);
    xeC.addEventListener('input', updXe);
    xeC.addEventListener('change', updXe);
    updXe();
  }

  // 3. Scroll Reveal Observer
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((node) => io.observe(node));

  if (!el('pan-widget')) return;

  // 4. Hyper-Realistic Hero Scene Switcher (Game / Spreadsheet / Code) + Real Draggable Mini-Window
  const SIMS = {
    normal: {
      val: '6.2', arr: '→', color: '#10B981', badge: '6.2', delta: '+0.1', tir: '94%', fc: '~5.8',
      meta: 'Стабильно · сейчас', stale: false, alert: null,
      path: 'M22,34 C56,31 86,23 122,27 C148,30 166,22 184,25',
      fcPath: 'M184,25 C200,27 216,30 232,32', fcCy: 32
    },
    rising: {
      val: '8.8', arr: '↗', color: '#F59E0B', badge: '8.8', delta: '+0.9', tir: '88%', fc: '~10.2',
      meta: 'Повышение · сейчас', stale: false,
      alert: { kind: 'warn', text: 'Рост глюкозы · 8.8 ↗' },
      path: 'M22,38 C56,36 90,30 124,24 C150,20 168,16 184,15',
      fcPath: 'M184,15 C200,13 216,11 232,10', fcCy: 10
    },
    low: {
      val: '3.5', arr: '↘', color: '#EF4444', badge: '3.5', delta: '-0.8', tir: '91%', fc: '~3.2',
      meta: 'Снижение · сейчас', stale: false,
      alert: { kind: 'danger', text: 'Низкий уровень · 3.5 ↘' },
      path: 'M22,26 C56,28 88,33 122,39 C150,43 168,46 184,48',
      fcPath: 'M184,48 C200,49 216,50 232,51', fcCy: 51
    },
    stale: {
      val: '6.2', arr: '?', color: '#94A3B8', badge: '—', delta: '—', tir: '94%', fc: '—',
      meta: 'Нет сигнала · 24 мин', stale: true,
      alert: { kind: 'warn', text: 'Нет связи с датчиком · 24м' },
      path: 'M22,30 C64,29 104,31 142,30',
      fcPath: '', fcCy: 30
    }
  };

  let heroDark = true;
  function applyHeroStyle() {
    const body = el('hpw-body');
    if (!body) return;
    body.classList.toggle('st-dark', heroDark);
    body.classList.toggle('st-light', !heroDark);
  }

  function applyPanoramaSim(id) {
    const s = SIMS[id] || SIMS.normal;
    if (!el('pan-val')) return;
    el('pan-val').textContent = s.val;
    el('pan-val').classList.toggle('stale', s.stale);
    el('pan-arrow').textContent = s.arr;
    el('pan-arrow').style.color = s.color;
    el('pan-dot').style.background = s.color;
    el('pan-meta').textContent = s.meta;
    el('hpw-delta').textContent = s.delta;
    el('hpw-tir').textContent = s.tir;
    el('hpw-fc').textContent = s.fc;
    el('pan-path').setAttribute('d', s.path);
    el('pan-path').setAttribute('stroke', s.stale ? '#94A3B8' : 'url(#heroZG)');
    el('pan-fc-path').setAttribute('d', s.fcPath);
    el('pan-fc-dot').style.display = s.fcPath ? '' : 'none';
    el('pan-fc-dot').setAttribute('cy', String(s.fcCy));
    el('pan-badge').textContent = s.badge;
    el('pan-badge').style.background = s.color;

    const body = el('hpw-body');
    const ab = el('hpw-alert');
    body.classList.remove('alert-danger', 'alert-warn');
    if (s.alert) {
      ab.className = `hpw-alert ${s.alert.kind}`;
      el('hpw-alert-txt').textContent = s.alert.text;
      body.classList.add(s.alert.kind === 'danger' ? 'alert-danger' : 'alert-warn');
    } else {
      ab.className = 'hpw-alert hidden';
    }
    document.querySelectorAll('.pf-btns .chip-btn').forEach((b) => b.classList.toggle('active', b.dataset.sim === id));
  }

  document.querySelectorAll('.pf-btns .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyPanoramaSim(btn.dataset.sim));
  });

  document.querySelectorAll('#hero-scene-tabs .sc-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = btn.dataset.scene;
      document.querySelectorAll('#hero-scene-tabs .sc-tab').forEach((b) => b.classList.toggle('active', b === btn));
      const cv = el('pan-canvas');
      if (cv) {
        cv.classList.remove('sc-game', 'sc-sheet', 'sc-code');
        cv.classList.add(`sc-${sc}`);
        cv.querySelectorAll('.scene-layer').forEach((l) => l.classList.toggle('hidden', l.dataset.sc !== sc));
      }
      heroDark = sc !== 'sheet';
      applyHeroStyle();
    });
  });

  el('hpw-style-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    heroDark = !heroDark;
    applyHeroStyle();
  });

  // Drag mini-window inside Hero canvas
  const panCanvas = el('pan-canvas');
  const panWidget = el('pan-widget');
  if (panCanvas && panWidget) {
    let dragging = false, ox = 0, oy = 0;
    panWidget.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      panWidget.setPointerCapture(e.pointerId);
      const r = panWidget.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
    });
    panWidget.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const cr = panCanvas.getBoundingClientRect();
      const wr = panWidget.getBoundingClientRect();
      const nx = Math.max(8, Math.min(cr.width - wr.width - 8, e.clientX - cr.left - ox));
      const ny = Math.max(8, Math.min(cr.height - wr.height - 8, e.clientY - cr.top - oy));
      panWidget.style.left = `${nx}px`;
      panWidget.style.top = `${ny}px`;
      panWidget.style.right = 'auto';
      panWidget.style.bottom = 'auto';
    });
    const endDrag = () => { dragging = false; };
    panWidget.addEventListener('pointerup', endDrag);
    panWidget.addEventListener('pointercancel', endDrag);
  }

  // 5. Interactive 36-Combination PiP Lab (v5.0 PiP-First)
  let plLayout = 'classic';
  let plStyle = 'cockpit';

  function buildLabChartSvg(h) {
    return `<svg viewBox="0 0 286 ${h}" style="width:100%;height:100%;display:block;">
      <rect x="28" y="14" width="252" height="${Math.max(24, h - 32)}" rx="4" fill="var(--p-zone)"/>
      <line x1="28" y1="14" x2="280" y2="14" stroke="var(--p-mute)" stroke-opacity="0.25" stroke-dasharray="3,3"/>
      <line x1="28" y1="${h - 18}" x2="280" y2="${h - 18}" stroke="var(--p-mute)" stroke-opacity="0.25" stroke-dasharray="3,3"/>
      <text x="24" y="17" text-anchor="end" fill="var(--p-mute)" font-size="9" font-weight="600">10.0</text>
      <text x="24" y="${h - 15}" text-anchor="end" fill="var(--p-mute)" font-size="9" font-weight="600">3.9</text>
      <path d="M30,${h*0.58} C68,${h*0.52} 96,${h*0.36} 130,${h*0.44} C162,${h*0.50} 188,${h*0.38} 218,${h*0.42}" fill="none" stroke="#10B981" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="218" y1="10" x2="218" y2="${h - 14}" stroke="var(--p-mute)" stroke-opacity="0.4" stroke-dasharray="2,2"/>
      <path d="M218,${h*0.42} C238,${h*0.45} 258,${h*0.49} 276,${h*0.52}" fill="none" stroke="var(--p-fc)" stroke-width="2.2" stroke-dasharray="5,3.5" stroke-linecap="round"/>
      <circle cx="276" cy="${h*0.52}" r="3.2" fill="var(--p-fc)" stroke="#FFFFFF" stroke-width="1.2"/>
      <text x="28" y="${h - 2}" fill="var(--p-mute)" font-size="9" font-weight="600">11:20</text>
      <text x="218" y="${h - 2}" text-anchor="middle" fill="var(--p-mute)" font-size="9" font-weight="600">сейчас</text>
      <text x="280" y="${h - 2}" text-anchor="end" fill="var(--p-mute)" font-size="9" font-weight="600">15:20</text>
    </svg>`;
  }

  function renderPipLab() {
    const stage = el('pip-lab-stage');
    if (!stage) return;
    const btns = '<div class="pl-btns"><span class="pl-ib">+</span><span class="pl-ib">⊞</span><span class="pl-ib">🎨</span><span class="pl-ib">↻</span></div>';
    const foot = (l) => `<div class="pl-foot"><span>${l}</span><strong>GlucoSta.ru</strong></div>`;
    let inner = '';

    if (plLayout === 'zen') {
      inner = `<div class="pl-top"><span class="pl-sub">Δ +0.1/10м · сейчас</span>${btns}</div>
        <div class="pl-zen-mid">
          <div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val zen">6.2</span><span class="pl-arr zen">→</span></div>
          <span class="pl-zen-pill">Прогноз ~5.8 к 15:20 · IOB 1.2</span>
        </div>
        <div class="pl-rbar"><div class="pl-rtr"><div class="pl-rzn"></div><div class="pl-rpn"></div></div><div class="pl-rlb"><span>3.9</span><span>Целевой коридор</span><span>10.0</span></div></div>
        ${foot('В цели 94% · Ср. 6.4')}`;
    } else if (plLayout === 'pro-chart') {
      inner = `<div class="pl-top"><div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val sm">6.2</span><span class="pl-arr">→</span><span class="pl-sub">Δ +0.1</span></div>${btns}</div>
        <div class="pl-cbox">${buildLabChartSvg(136)}</div>
        ${foot('Прогн. ~5.8 · В цели 94%')}`;
    } else if (plLayout === 'metrics') {
      inner = `<div class="pl-top"><div><div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val">6.2</span><span class="pl-arr">→</span></div><div class="pl-sub">Стабильно · сейчас</div></div>${btns}</div>
        <div class="pl-kpis g6">
          <div class="pl-kpi"><span>Δ / 10 мин</span><strong>+0.1</strong></div>
          <div class="pl-kpi"><span>В цели (3ч)</span><strong>94%</strong></div>
          <div class="pl-kpi"><span>Среднее</span><strong>6.4</strong></div>
          <div class="pl-kpi"><span>Мин — Макс</span><strong>4.6–8.9</strong></div>
          <div class="pl-kpi acc"><span>Прогноз</span><strong>~5.8</strong></div>
          <div class="pl-kpi acc"><span>Активный инс.</span><strong>1.2 ед.</strong></div>
        </div>
        ${foot('Коридор 3.9–10.0')}`;
    } else if (plLayout === 'focus-forecast') {
      inner = `<div class="pl-top"><div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val">6.2</span><span class="pl-arr">→</span></div>${btns}</div>
        <div class="pl-fbar"><strong>Прогноз ~5.8 к 15:20</strong><span>IOB 1.2 ед.</span></div>
        <div class="pl-cbox">${buildLabChartSvg(102)}</div>
        ${foot('Δ +0.1 · сейчас · В цели 94%')}`;
    } else if (plLayout === 'strip-range') {
      inner = `<div class="pl-top"><div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val">6.2</span><span class="pl-arr">→</span><span class="pl-sub">сейчас</span></div>${btns}</div>
        <div class="pl-rbar"><div class="pl-rtr"><div class="pl-rzn"></div><div class="pl-rpn"></div></div><div class="pl-rlb"><span>3.9</span><span>Целевой коридор</span><span>10.0</span></div></div>
        <div class="pl-kpis g2"><div class="pl-kpi"><span>Δ / 10 мин</span><strong>+0.1</strong></div><div class="pl-kpi acc"><span>Прогноз (IOB 1.2)</span><strong>~5.8</strong></div></div>
        <div class="pl-cbox">${buildLabChartSvg(64)}</div>
        ${foot('Мин 4.6 · Макс 8.9')}`;
    } else {
      inner = `<div class="pl-top"><div><div class="pl-vrow"><span class="pl-dot"></span><span class="pl-val">6.2</span><span class="pl-arr">→</span></div><div class="pl-sub">Стабильно · сейчас</div></div>${btns}</div>
        <div class="pl-kpis">
          <div class="pl-kpi"><span>Δ / 10 мин</span><strong>+0.1</strong></div>
          <div class="pl-kpi"><span>В цели (3ч)</span><strong>94%</strong></div>
          <div class="pl-kpi acc"><span>IOB 1.2 ед.</span><strong>~5.8</strong></div>
        </div>
        <div class="pl-cbox">${buildLabChartSvg(80)}</div>
        ${foot('Мин 4.6 · Макс 8.9 · Ср. 6.4')}`;
    }
    stage.innerHTML = `<div class="plab-shell ps-${plStyle}">${inner}</div>`;
  }

  document.querySelectorAll('#pl-layouts .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      plLayout = btn.dataset.playout;
      document.querySelectorAll('#pl-layouts .chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderPipLab();
    });
  });
  document.querySelectorAll('#pl-styles .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      plStyle = btn.dataset.pstyle;
      document.querySelectorAll('#pl-styles .chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderPipLab();
    });
  });

  // 6. Clean Smooth Statistics Comparison Chart (Replaces ugly "3.3 (гипо!)" chart!)
  const smoothSeries = [6.3, 6.1, 5.6, 5.0, 4.9, 5.4, 5.9, 6.2, 6.4, 6.1];
  const detailSeries = [6.3, 6.0, 4.7, 3.3, 3.8, 5.2, 6.0, 6.3, 6.4, 6.1];
  const timeLabels = ['13:00', '13:20', '13:45', '14:15', '14:30', '14:50', '15:15', '15:40', '16:00', '16:30'];

  function renderStatsChart(mode) {
    const svg = el('st-svg');
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const W = 860, H = 210, pL = 46, pR = 24, pT = 28, pB = 30;
    const pW = W - pL - pR, pH = H - pT - pB;
    const arr = mode === 'detail' ? detailSeries : smoothSeries;

    const sx = (i) => pL + (i / (arr.length - 1)) * pW;
    const sy = (v) => pT + pH - ((v - 2.4) / 5.8) * pH;
    const coords = arr.map((v, i) => [sx(i), sy(v)]);

    // Gradient fill under curve
    const defs = svgEl('defs');
    const grad = svgEl('linearGradient', { id: 'stAreaGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': mode === 'detail' ? '#10B981' : '#94A3B8', 'stop-opacity': '0.26' }));
    grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': mode === 'detail' ? '#10B981' : '#94A3B8', 'stop-opacity': '0.0' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Subtle target zone corridor (3.9 - 7.8)
    svg.appendChild(svgEl('rect', { x: pL, y: sy(7.8), width: pW, height: sy(3.9) - sy(7.8), fill: 'rgba(16,185,129,0.08)', rx: 6 }));

    // Clean 3.9 threshold line
    svg.appendChild(svgEl('line', { x1: pL, y1: sy(3.9), x2: pL + pW, y2: sy(3.9), stroke: '#EF4444', 'stroke-opacity': 0.55, 'stroke-dasharray': '5,5' }));
    const lbl39 = svgEl('text', { x: pL - 8, y: sy(3.9) + 4, 'text-anchor': 'end', fill: '#EF4444', 'font-size': 11.5, 'font-weight': 600 });
    lbl39.textContent = '3.9';
    svg.appendChild(lbl39);

    const curveD = smoothPath(coords);
    const areaD = `${curveD} L${coords[coords.length - 1][0].toFixed(1)},${(pT + pH).toFixed(1)} L${coords[0][0].toFixed(1)},${(pT + pH).toFixed(1)} Z`;
    svg.appendChild(svgEl('path', { d: areaD, fill: 'url(#stAreaGrad)' }));
    if (mode === 'detail') {
      const zg = svgEl('linearGradient', { id: 'stZoneGrad', gradientUnits: 'userSpaceOnUse', x1: 0, y1: pT, x2: 0, y2: pT + pH });
      const p39 = `${Math.max(0, Math.min(100, ((sy(3.9) - pT) / pH) * 100)).toFixed(2)}%`;
      [['0%', '#10B981'], [p39, '#10B981'], [p39, '#EF4444'], ['100%', '#EF4444']].forEach(([o, c]) => zg.appendChild(svgEl('stop', { offset: o, 'stop-color': c })));
      defs.appendChild(zg);
    }
    svg.appendChild(svgEl('path', { d: curveD, fill: 'none', stroke: mode === 'detail' ? 'url(#stZoneGrad)' : '#94A3B8', 'stroke-width': 3, 'stroke-linecap': 'round' }));

    // Clean minimalist pin + pill callout for the brief dip in detail mode (NO ugly text below dots!)
    if (mode === 'detail') {
      const dipIdx = 3; // 14:15 -> 3.3
      const [dx, dy] = coords[dipIdx];
      svg.appendChild(svgEl('line', { x1: dx, y1: dy - 6, x2: dx, y2: pT + 14, stroke: '#EF4444', 'stroke-width': 1.2, 'stroke-dasharray': '3,3' }));
      svg.appendChild(svgEl('circle', { cx: dx, cy: dy, r: 9, fill: 'rgba(239,68,68,0.22)' }));
      svg.appendChild(svgEl('circle', { cx: dx, cy: dy, r: 4.5, fill: '#EF4444', stroke: '#FFFFFF', 'stroke-width': 1.5 }));

      // Crisp floating badge above the dip
      svg.appendChild(svgEl('rect', { x: dx - 72, y: pT - 12, width: 144, height: 26, rx: 13, fill: '#EF4444' }));
      const badgeTxt = svgEl('text', { x: dx, y: pT + 5, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 11.5, 'font-weight': 700 });
      badgeTxt.textContent = '14:15 · 3.3 ммоль/л';
      svg.appendChild(badgeTxt);
    }

    // Time ticks on X axis
    [0, 3, 6, 9].forEach((idx) => {
      const t = svgEl('text', { x: sx(idx), y: H - 6, 'text-anchor': idx === 0 ? 'start' : idx === 9 ? 'end' : 'middle', fill: '#64748B', 'font-size': 11.5 });
      t.textContent = timeLabels[idx];
      svg.appendChild(t);
    });

    el('st-caption').textContent =
      mode === 'detail'
        ? 'Детальная статистика GlucoSta сохранила кратковременную просадку до 3.3 ммоль/л в 14:15 (до купирования) — эти данные останутся в дневнике и попадут в PDF-отчёт.'
        : 'На усреднённом графике короткая просадка сгладилась до 4.9 ммоль/л. Обе картины полезны: общая динамика показывает тренд, а детальная статистика — реальные пики и провалы.';
  }

  el('st-btn-detail').addEventListener('click', () => {
    el('st-btn-detail').classList.add('active');
    el('st-btn-smooth').classList.remove('active');
    renderStatsChart('detail');
  });
  el('st-btn-smooth').addEventListener('click', () => {
    el('st-btn-smooth').classList.add('active');
    el('st-btn-detail').classList.remove('active');
    renderStatsChart('smooth');
  });

  // 7. Interactive Forecast Calculator (Starts at 6.2 mmol/L!)
  let calcSpeed = 'medium';
  const CARB_PROFILE = {
    fast:   { onset: 5,  dur: 75,  pow: 1.15, label: 'быстрые (пик ~35 мин)' },
    medium: { onset: 15, dur: 165, pow: 1.55, label: 'средние (пик ~75 мин)' },
    slow:   { onset: 40, dur: 240, pow: 1.95, label: 'медленные (хвост до 4.5 ч)' }
  };

  function renderCalc() {
    const cur = Number(el('c-cur').value);
    const ins = Number(el('c-ins').value);
    const xe = Number(el('c-xe').value);
    el('c-cur-v').textContent = `${cur.toFixed(1)} ммоль/л`;
    el('c-ins-v').textContent = `${ins.toFixed(1)} ед.`;
    el('c-xe-v').textContent = `${xe.toFixed(1)} ХЕ`;

    const cp = CARB_PROFILE[calcSpeed] || CARB_PROFILE.medium;
    const pts = [];
    for (let m = 0; m <= 300; m += 10) {
      const fIns = m <= 15 ? 0 : Math.min(1, Math.pow((m - 15) / 225, 1.35));
      const fCarb = m <= cp.onset ? 0 : Math.min(1, Math.pow((m - cp.onset) / cp.dur, cp.pow));
      const rawVal = cur + xe * 2.0 * fCarb - ins * 2.0 * fIns;
      pts.push({ m, rawVal, val: Math.max(1.8, Math.min(30, rawVal)) });
    }

    const rawEnd = cur + xe * 2.0 - ins * 2.0;
    const peakPt = pts.reduce((a, b) => (b.val > a.val ? b : a), pts[0]);
    const minPt = pts.reduce((a, b) => (b.val < a.val ? b : a), pts[0]);

    const verdict = el('c-verdict');
    if (rawEnd < 1.8 || minPt.rawVal < 1.8) {
      verdict.textContent = '⚠️ Внимание: расчётный прогноз < 1.8 ммоль/л (критическое снижение!)';
      verdict.classList.add('danger');
    } else if (rawEnd > 30.0 || peakPt.rawVal > 30.0) {
      verdict.textContent = '⚠️ Внимание: расчётный прогноз > 30.0 ммоль/л (критический рост!)';
      verdict.classList.add('danger');
    } else {
      const midNote = xe > 0
        ? (calcSpeed === 'fast'
            ? ` · пик ~${peakPt.val.toFixed(1)} через ${peakPt.m}м`
            : calcSpeed === 'slow'
              ? ` · мин. ~${minPt.val.toFixed(1)} в ${minPt.m}м`
              : ` · пик ~${peakPt.val.toFixed(1)}`)
        : '';
      verdict.textContent = `Сейчас ${cur.toFixed(1)} → ~${rawEnd.toFixed(1)} через 5 ч${midNote}`;
      verdict.classList.toggle('danger', rawEnd < 3.9 || rawEnd > 13.9 || minPt.val < 3.9);
    }

    const svg = el('c-svg');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const W = 430, H = 210, pL = 38, pR = 16, pT = 18, pB = 26;
    const pW = W - pL - pR, pH = H - pT - pB;

    const yMin = 1.8;
    const yMax = Math.max(14, ...pts.map((p) => p.val)) + 1.4;
    const sx = (m) => pL + (m / 300) * pW;
    const sy = (v) => pT + pH - ((v - yMin) / (yMax - yMin)) * pH;
    const coords = pts.map((p) => [sx(p.m), sy(p.val)]);

    svg.appendChild(svgEl('rect', { x: pL, y: sy(10), width: pW, height: Math.max(2, sy(3.9) - sy(10)), fill: 'rgba(16,185,129,0.13)', rx: 5 }));
    svg.appendChild(svgEl('line', { x1: pL, y1: sy(3.9), x2: pL + pW, y2: sy(3.9), stroke: '#EF4444', 'stroke-opacity': 0.6, 'stroke-dasharray': '4,4' }));
    const l39 = svgEl('text', { x: pL - 6, y: sy(3.9) + 4, 'text-anchor': 'end', fill: '#94A3B8', 'font-size': 11 });
    l39.textContent = '3.9';
    svg.appendChild(l39);

    // Highlight peak / trough point on curve when XE > 0
    if (xe > 0 && peakPt.m > 0 && peakPt.m < 240) {
      const mark = calcSpeed === 'slow' && minPt.val < cur - 0.3 ? minPt : peakPt;
      svg.appendChild(svgEl('circle', { cx: sx(mark.m), cy: sy(mark.val), r: 4.5, fill: '#F59E0B' }));
      const ml = svgEl('text', { x: sx(mark.m), y: Math.max(12, sy(mark.val) - 8), 'text-anchor': 'middle', fill: '#D97706', 'font-size': 11, 'font-weight': '700' });
      ml.textContent = `${mark.val.toFixed(1)}`;
      svg.appendChild(ml);
    }

    const strokeCol = rawEnd < 3.9 || rawEnd > 13.9 ? '#EF4444' : '#38BDF8';
    svg.appendChild(svgEl('path', { d: smoothPath(coords), fill: 'none', stroke: strokeCol, 'stroke-width': 3, 'stroke-dasharray': '6,4', 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('circle', { cx: coords[0][0], cy: coords[0][1], r: 5, fill: '#10B981' }));
    const last = coords[coords.length - 1];
    svg.appendChild(svgEl('circle', { cx: last[0], cy: last[1], r: 5, fill: strokeCol }));

    [0, 60, 120, 180, 240].forEach((m) => {
      const t = svgEl('text', { x: sx(m), y: H - 5, 'text-anchor': m === 0 ? 'start' : m === 240 ? 'end' : 'middle', fill: '#94A3B8', 'font-size': 11 });
      t.textContent = m === 0 ? 'сейчас' : `+${m / 60}ч`;
      svg.appendChild(t);
    });
  }

  ['c-cur', 'c-ins', 'c-xe'].forEach((id) => el(id).addEventListener('input', renderCalc));
  el('calc-speed')?.querySelectorAll('.spd-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      calcSpeed = btn.dataset.spd || 'medium';
      el('calc-speed').querySelectorAll('.spd-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderCalc();
    });
  });
  el('calc-presets').querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el('calc-presets').querySelectorAll('.chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const p = btn.dataset.p;
      if (p === 'lunch') { el('c-cur').value = 6.2; el('c-ins').value = 4.0; el('c-xe').value = 4.0; }
      if (p === 'chips') { el('c-cur').value = 6.2; el('c-ins').value = 2.0; el('c-xe').value = 3.5; }
      if (p === 'corr') { el('c-cur').value = 9.4; el('c-ins').value = 2.0; el('c-xe').value = 0; }
      if (p === 'extreme') { el('c-cur').value = 6.2; el('c-ins').value = 14.0; el('c-xe').value = 0; }
      renderCalc();
    });
  });


  // Interactive Dwina Medallion + Editorial Lookbook + Promo Copy + Lightbox
  const DWINA_GALLERY = {
    '1': [
      { src: 'assets/dwina/sd1-1.jpg', pose: 'В полный рост', alt: 'Кулон-жетон диабетика Dwina — 1 тип, в полный рост' },
      { src: 'assets/dwina/sd1-2.jpg', pose: 'Сидя в студии', alt: 'Кулон-жетон диабетика Dwina — 1 тип, сидя в студии' },
    ],
    '2': [
      { src: 'assets/dwina/sd2-1.jpg', pose: 'В полный рост', alt: 'Кулон-жетон диабетика Dwina — 2 тип, в полный рост' },
      { src: 'assets/dwina/sd2-2.jpg', pose: 'Портрет', alt: 'Кулон-жетон диабетика Dwina — 2 тип, портрет' },
      { src: 'assets/dwina/sd2-3.jpg', pose: 'Сидя в студии', alt: 'Кулон-жетон диабетика Dwina — 2 тип, сидя в студии' },
    ],
  };
  let dwinaType = '1';
  let dwinaIdx = 0;

  const dlbMainImg = el('dlb-main-img');
  const dlbThumbs = el('dlb-thumbs');
  const dlbCounter = el('dlb-counter');
  const dlbTypeBadge = el('dlb-type-badge');
  const dlbPoseLabel = el('dlb-pose-label');
  const dlbLightbox = el('dlb-lightbox');
  const dlbLbImg = el('dlb-lb-img');
  const dlbLbCap = el('dlb-lb-caption');
  const dlbLbCount = el('dlb-lb-count');

  function syncLightbox() {
    if (!dlbLightbox || dlbLightbox.hidden) return;
    const list = DWINA_GALLERY[dwinaType];
    const item = list[dwinaIdx] || list[0];
    if (dlbLbImg) { dlbLbImg.src = item.src; dlbLbImg.alt = item.alt; }
    if (dlbLbCap) dlbLbCap.textContent = `ДИАБЕТ · ТИП ${dwinaType} — ${item.pose}`;
    if (dlbLbCount) dlbLbCount.textContent = `0${dwinaIdx + 1} / 0${list.length}`;
  }

  function renderDwinaLookbook(animate) {
    const list = DWINA_GALLERY[dwinaType] || DWINA_GALLERY['1'];
    if (dwinaIdx >= list.length) dwinaIdx = 0;
    const item = list[dwinaIdx];

    if (dlbTypeBadge) dlbTypeBadge.textContent = `ДИАБЕТ · ТИП ${dwinaType}`;
    if (dlbCounter) dlbCounter.textContent = `0${dwinaIdx + 1} / 0${list.length}`;
    if (dlbPoseLabel) dlbPoseLabel.textContent = item.pose;

    if (dlbMainImg) {
      if (animate) {
        dlbMainImg.classList.add('is-fading');
        setTimeout(() => {
          dlbMainImg.src = item.src;
          dlbMainImg.alt = item.alt;
          dlbMainImg.classList.remove('is-fading');
        }, 120);
      } else {
        dlbMainImg.src = item.src;
        dlbMainImg.alt = item.alt;
      }
    }

    if (dlbThumbs) {
      dlbThumbs.innerHTML = list.map((it, i) => `
        <button type="button" class="dlb-thumb${i === dwinaIdx ? ' active' : ''}" role="tab" aria-selected="${i === dwinaIdx}" data-dlb-idx="${i}">
          <img src="${it.src}" alt="${it.alt}" loading="lazy" decoding="async">
          <span>${it.pose}</span>
        </button>
      `).join('');
      dlbThumbs.querySelectorAll('[data-dlb-idx]').forEach((tb) => {
        tb.addEventListener('click', () => {
          const next = Number(tb.dataset.dlbIdx);
          if (next !== dwinaIdx) {
            dwinaIdx = next;
            renderDwinaLookbook(true);
          }
        });
      });
    }
    syncLightbox();
  }

  function setDwinaType(nextType) {
    dwinaType = nextType === '2' ? '2' : '1';
    dwinaIdx = 0;
    document.querySelectorAll('[data-med]').forEach((b) => {
      const isActive = b.dataset.med === dwinaType;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-pressed', String(isActive));
    });
    const svgType = el('med-svg-type');
    if (svgType) svgType.textContent = dwinaType === '1' ? 'ТИП 1' : 'ТИП 2';
    renderDwinaLookbook(true);
  }

  function stepDwina(delta) {
    const list = DWINA_GALLERY[dwinaType];
    dwinaIdx = (dwinaIdx + delta + list.length) % list.length;
    renderDwinaLookbook(true);
  }

  document.querySelectorAll('[data-med]').forEach((btn) => {
    btn.addEventListener('click', () => setDwinaType(btn.dataset.med));
  });

  if (el('dlb-prev')) el('dlb-prev').addEventListener('click', () => stepDwina(-1));
  if (el('dlb-next')) el('dlb-next').addEventListener('click', () => stepDwina(1));
  if (el('dlb-lb-prev')) el('dlb-lb-prev').addEventListener('click', () => stepDwina(-1));
  if (el('dlb-lb-next')) el('dlb-lb-next').addEventListener('click', () => stepDwina(1));

  function openLightbox() {
    if (!dlbLightbox) return;
    dlbLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    syncLightbox();
  }
  function closeLightbox() {
    if (!dlbLightbox || dlbLightbox.hidden) return;
    dlbLightbox.hidden = true;
    document.body.style.overflow = '';
  }
  if (el('dlb-open-lb')) el('dlb-open-lb').addEventListener('click', openLightbox);
  document.querySelectorAll('[data-lb-close]').forEach((c) => c.addEventListener('click', closeLightbox));
  document.addEventListener('keydown', (e) => {
    if (!dlbLightbox || dlbLightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepDwina(-1);
    if (e.key === 'ArrowRight') stepDwina(1);
  });

  // Touch swipe support on lookbook stage & lightbox
  function attachSwipe(targetEl) {
    if (!targetEl) return;
    let startX = 0;
    let startY = 0;
    targetEl.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches.length) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    targetEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        stepDwina(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }
  attachSwipe(el('dwina-lookbook') ? el('dwina-lookbook').querySelector('.dlb-stage') : null);
  attachSwipe(dlbLightbox);

  // Smart preload of all 5 lookbook photos when section enters viewport
  let dlbPreloaded = false;
  function preloadDwina() {
    if (dlbPreloaded) return;
    dlbPreloaded = true;
    Object.values(DWINA_GALLERY).flat().forEach((item) => {
      const im = new Image();
      im.src = item.src;
    });
  }
  const dlbRoot = el('dwina-lookbook');
  if (dlbRoot && 'IntersectionObserver' in window) {
    const preObs = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        preloadDwina();
        preObs.disconnect();
      }
    }, { rootMargin: '250px' });
    preObs.observe(dlbRoot);
  }

  // Initial lookbook render
  renderDwinaLookbook(false);

  // One-click Promo Copy (GLUCOSTA)
  function copyTextSafe(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt));
    }
    return fallbackCopy(txt);
  }
  function fallbackCopy(txt) {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return Promise.resolve();
  }
  document.querySelectorAll('[data-copy-promo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.copyPromo || 'GLUCOSTA';
      copyTextSafe(code).then(() => {
        btn.classList.add('copied');
        const actEl = btn.querySelector('.dlb-code-act');
        const offEl = btn.querySelector('.epp-off');
        if (actEl) {
          const prev = actEl.textContent;
          actEl.textContent = 'Скопировано ✓';
          setTimeout(() => { actEl.textContent = prev; btn.classList.remove('copied'); }, 2200);
        } else if (offEl) {
          const prev = offEl.textContent;
          offEl.textContent = 'Скопировано ✓';
          setTimeout(() => { offEl.textContent = prev; btn.classList.remove('copied'); }, 2200);
        }
      });
    });
  });

  // Interactive Skvorling Live Demo
  let skvOn = true;
  const skvBtn = el('skv-toggle');
  const skvTip = el('skv-tooltip');
  const skvWords = Array.from(document.querySelectorAll('.skv-w'));
  function renderSkv() {
    skvBtn.classList.toggle('active', skvOn);
    skvBtn.setAttribute('aria-pressed', String(skvOn));
    skvBtn.textContent = skvOn ? 'Вкл' : 'Выкл';
    skvWords.forEach((w) => {
      w.textContent = skvOn ? w.dataset.en : w.dataset.ru;
      w.classList.toggle('off', !skvOn);
      w.classList.remove('active');
    });
    skvTip.textContent = skvOn
      ? 'Наведите или нажмите на подсвеченное слово'
      : 'Обычный русский текст — включите Скворлинг, чтобы увидеть магию';
  }
  if (skvBtn) {
    skvBtn.addEventListener('click', () => { skvOn = !skvOn; renderSkv(); });
    skvWords.forEach((w) => {
      const show = () => {
        if (!skvOn) return;
        skvWords.forEach((x) => x.classList.toggle('active', x === w));
        skvTip.textContent = `Перевод: ${w.dataset.tr}`;
      };
      w.addEventListener('mouseenter', show);
      w.addEventListener('click', show);
    });
  }


  // "Ещё нагляднее" — mirror selected Widget Lab design straight into bottom-right screen corner
  let cornerActive = false;
  function syncCornerDemo() {
    const host = el('wl-live-corner');
    const slot = el('wl-corner-slot');
    const btn = el('wl-btn-corner');
    if (!host || !slot || !btn) return;
    host.classList.toggle('hidden', !cornerActive);
    btn.classList.toggle('active', cornerActive);
    btn.textContent = cornerActive
      ? 'Убрать виджет из угла экрана'
      : 'Ещё нагляднее — поставить в угол экрана';
    if (!cornerActive) return;
    const clone = el('wl-widget').cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    slot.replaceChildren(clone);
  }
  el('wl-btn-corner')?.addEventListener('click', () => {
    cornerActive = !cornerActive;
    syncCornerDemo();
  });
  el('wl-corner-close')?.addEventListener('click', () => {
    cornerActive = false;
    syncCornerDemo();
  });


  // Elegant collapsible changelog toggle
  const clBtn = el('btn-cl-toggle');
  const clExtra = el('cl-extra');
  if (clBtn && clExtra) {
    const collapsedLbl = clBtn.textContent;
    clBtn.addEventListener('click', () => {
      const opening = clExtra.classList.contains('hidden');
      clExtra.classList.toggle('hidden', !opening);
      clBtn.setAttribute('aria-expanded', String(opening));
      clBtn.textContent = opening ? 'Свернуть историю обновлений ↑' : collapsedLbl;
    });
  }

  // Init
  applyPanoramaSim('normal');
  renderPipLab();
  renderStatsChart('detail');
  renderCalc();
})();
