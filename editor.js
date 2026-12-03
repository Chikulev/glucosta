(() => {
  const PASS = 'glucosta'; // Поменяйте на свой пароль при желании
  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function unlock() {
    if ((el('ed-pass').value || '').trim() === PASS) {
      el('ed-gate').classList.add('hidden');
      el('ed-app').classList.remove('hidden');
      el('ed-err').classList.add('hidden');
    } else {
      el('ed-err').classList.remove('hidden');
    }
  }
  el('ed-unlock').addEventListener('click', unlock);
  el('ed-pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(); });

  const THUMBS = {
    ring: `<svg viewBox="0 0 148 112" width="148" height="112"><circle cx="74" cy="56" r="30" fill="none" stroke="rgba(10,143,107,0.20)" stroke-width="7"/><circle cx="74" cy="56" r="30" fill="none" stroke="#0A8F6B" stroke-width="7" stroke-dasharray="154 40" stroke-linecap="round" transform="rotate(-90 74 56)"/><text x="74" y="61" text-anchor="middle" fill="#0A8F6B" font-size="14" font-weight="800" font-family="ui-monospace,monospace">TIR</text></svg>`,
    waves: `<svg viewBox="0 0 148 112" width="148" height="112"><rect x="14" y="34" width="120" height="44" rx="6" fill="rgba(16,185,129,0.12)"/><path d="M14,74 C30,70 40,22 54,24 C70,26 84,64 134,74" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round"/><path d="M14,74 C40,72 58,44 80,46 C104,48 118,68 134,73" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    sliders: `<svg viewBox="0 0 148 112" width="148" height="112"><line x1="22" y1="36" x2="126" y2="36" stroke="rgba(100,116,139,0.35)" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="36" r="8" fill="#0A8F6B"/><line x1="22" y1="64" x2="126" y2="64" stroke="rgba(100,116,139,0.35)" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="64" r="8" fill="#0284C7"/></svg>`,
    pulse: `<svg viewBox="0 0 148 112" width="148" height="112"><path d="M14,60 L44,60 L56,30 L72,82 L88,46 L100,60 L134,60" fill="none" stroke="#0A8F6B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  function parseMarkdownLite(raw) {
    const lines = String(raw || '').split('\n');
    const toc = [];
    const out = [];
    let inList = false;
    let secIdx = 0;

    const closeList = () => { if (inList) { out.push('</ul>'); inList = false; } };
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) { closeList(); continue; }
      if (line.startsWith('## ')) {
        closeList();
        secIdx++;
        const title = line.slice(3).trim();
        const id = `sec-${secIdx}`;
        toc.push({ id, title });
        out.push(`<section id="${id}" class="art-sec"><h2>${esc(title)}</h2></section>`);
      } else if (line.startsWith('- ')) {
        if (!inList) { out.push('<ul class="art-list">'); inList = true; }
        out.push(`<li>${esc(line.slice(2).trim())}</li>`);
      } else if (line.startsWith('> ')) {
        closeList();
        out.push(`<div class="doc-note">${esc(line.slice(2).trim())}</div>`);
      } else {
        closeList();
        out.push(`<p>${esc(line)}</p>`);
      }
    }
    closeList();
    return { toc, bodyHtml: out.join('\n        ') };
  }

  function buildBundle() {
    const title = el('f-title').value.trim() || 'Новая статья GlucoSta';
    const slug = (el('f-slug').value.trim() || 'new-article').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const cat = el('f-cat').value.trim() || 'Практика';
    const readTime = el('f-read').value.trim() || '5 мин чтения';
    const desc = el('f-desc').value.trim() || title;
    const kw = el('f-kw').value.trim() || 'диабет, мониторинг глюкозы, GlucoSta';
    const iconSvg = THUMBS[el('f-icon').value] || THUMBS.ring;
    const { toc, bodyHtml } = parseMarkdownLite(el('f-body').value);
    const filename = `article-${slug}.html`;
    const today = new Date().toISOString().slice(0, 10);

    const tocHtml = toc.map((t) => `<a href="#${t.id}">${esc(t.title)}</a>`).join('\n        ');
    const fullHtml = `<!DOCTYPE html>
<html lang="ru" data-ltheme="glass">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} — GlucoSta.ru</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="keywords" content="${esc(kw)}">
  <link rel="canonical" href="https://glucosta.ru/${filename}">
  <link rel="icon" type="image/png" href="assets/favicon.png">
  <meta property="og:type" content="article">
  <meta property="og:url" content="https://glucosta.ru/${filename}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="https://glucosta.ru/assets/og-card.png?v=420">
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"Article","headline":${JSON.stringify(title)},"description":${JSON.stringify(desc)},"inLanguage":"ru","datePublished":"${today}","publisher":{"@type":"Organization","name":"GlucoSta.ru","url":"https://glucosta.ru"}}
  </script>
  <link rel="stylesheet" href="styles.css?v=420">
</head>
<body>
  <header class="portal-header">
    <div class="ph-inner">
      <a href="index.html" class="brand"><img src="assets/favicon.png?v=420" alt="GlucoSta" class="brand-img" width="28" height="28"><span>Gluco<span class="brand-sta">Sta</span><span class="brand-ru">.ru</span></span></a>
      <nav class="portal-nav"><a href="index.html">Обзор</a><a href="guides.html">Инструкции</a><a href="articles.html" class="active">Статьи</a></nav>
      <div class="theme-bar" role="group" aria-label="Тема портала">
        <button type="button" class="th-pill active" data-lt="glass" title="Фарфор">○</button>
        <button type="button" class="th-pill" data-lt="graphite" title="Графит">■</button>
        <button type="button" class="th-pill" data-lt="summer" title="Тёплая">▲</button>
        <button type="button" class="th-pill" data-lt="asphalt" title="Асфальт">◆</button>
      </div>
    </div>
  </header>

  <main class="container docs-layout">
    <aside class="docs-toc"><div class="toc-title">В этой статье</div><nav>${tocHtml}</nav></aside>
    <article class="docs-main">
      <div class="doc-article article-body">
        <div class="art-meta-row">
          <a href="articles.html" class="foot-link" style="text-decoration:none;">← Все статьи</a>
          <span class="eco-tag">${esc(cat)}</span>
          <span class="ac-read">${esc(readTime)}</span>
        </div>
        <h1>${esc(title)}</h1>
        <p class="hero-lead" style="margin-bottom:22px; max-width:none;">${esc(desc)}</p>
        ${bodyHtml}
        <div class="native-cta">
          <div>
            <strong>Используйте GlucoSta.ru бесплатно</strong>
            <p style="margin:4px 0 0; font-size:13.5px; color:var(--ink-2);">Баланс и статистика глюкозы с вашего датчика прямо в браузере на ПК.</p>
          </div>
          <a href="downloads/glucosta-v4.2.0.zip" download class="btn-primary">Скачать v4.2.0 ↓</a>
        </div>
      </div>
    </article>
  </main>

  <footer class="portal-footer">
    <div class="pf-inner">
      <div><strong>GlucoSta.ru</strong> — Статус и Статистика Вашей Глюкозы · <a href="index.html" class="foot-link">Главная</a> · <a href="articles.html" class="foot-link">Статьи</a> · <a href="guides.html" class="foot-link">Инструкции</a></div>
      <span>Автор: <a href="https://chikulev.ru" target="_blank" rel="noopener noreferrer" class="foot-link">chikulev.ru</a></span>
    </div>
  </footer>
  <script src="app.js?v=420"></script>
</body>
</html>`;

    const cardHtml = `      <a href="${filename}" class="art-item">
        <div class="art-thumb" aria-hidden="true">${iconSvg}</div>
        <div>
          <div class="art-meta-row"><span class="eco-tag">${esc(cat)}</span><span class="ac-read">${esc(readTime)}</span></div>
          <h2>${esc(title)}</h2>
          <p>${esc(desc)}</p>
          <span class="cell-link">Читать статью →</span>
        </div>
      </a>`;

    const sitemapLine = `  <url><loc>https://glucosta.ru/${filename}</loc><priority>0.85</priority></url>`;
    return { filename, fullHtml, cardHtml, sitemapLine };
  }

  function showCode(andDownload) {
    const b = buildBundle();
    el('out-card').value = b.cardHtml;
    el('out-sitemap').value = b.sitemapLine;
    el('out-html').value = b.fullHtml;
    el('ed-out-wrap').classList.remove('hidden');
    if (andDownload) {
      const blob = new Blob([b.fullHtml], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = b.filename;
      a.click();
    }
  }

  el('btn-gen-dl').addEventListener('click', () => showCode(true));
  el('btn-gen-code').addEventListener('click', () => showCode(false));
})();
