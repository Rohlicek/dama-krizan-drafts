/* Shared page content that follows each cinematic intro.
   Fills every [data-content] element. Styled per variant via body.theme-light | theme-dark | theme-plan. */
(function () {
  const phone = '0905 394 699';
  const tel = 'tel:+421905394699';
  const ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
  const P = 'pathLength="1"';

  /* ---------- line drawings for the service sheets ---------- */
  const grass = Array.from({ length: 14 }, (_, i) => `M${14 + i * 15} 70 l${i % 2 ? 3 : -2} -${7 + (i % 3) * 2}`).join(' ');
  const drawIrrig = `<svg viewBox="0 0 240 160" aria-hidden="true">
    <path ${P} d="M8 70 H232"/><path ${P} d="${grass}"/>
    <path ${P} d="M100 70 V130 H140 V70"/><path ${P} d="M108 70 V42 H132 V70"/><path ${P} d="M103 42 H137 V31 H103 Z"/>
    <path ${P} d="M8 112 H100 M8 124 H100"/>
    <path ${P} d="M150 86 l16 16 M166 86 l16 16 M182 86 l16 16 M60 82 l14 14 M40 82 l14 14 M150 112 l14 14 M170 112 l14 14"/>
    <path class="aq" d="M137 35 Q176 -2 220 62" stroke-dasharray="5 5"/><path class="aq" d="M103 35 Q64 -2 20 62" stroke-dasharray="5 5"/>
    <path ${P} d="M150 31 h10 M155 31 V70 M150 70 h10"/>
  </svg>`;
  const drawTree = `<svg viewBox="0 0 240 160" aria-hidden="true">
    <path ${P} d="M120 14 C108 38 100 70 102 100 C103 112 108 118 120 120 C132 118 137 112 138 100 C140 70 132 38 120 14 Z"/>
    <path ${P} d="M110 50 q5 -4 10 0 q5 -4 10 0 M106 74 q7 -5 14 0 q7 -5 14 0 M105 98 q7 -5 15 0 q7 -5 15 0"/>
    <path ${P} d="M95 120 L100 152 H140 L145 120 Z"/>
    <path ${P} d="M172 14 h10 M177 14 V152 M172 152 h10"/>
    <path ${P} d="M60 92 L96 104"/><path ${P} d="M24 80 h36 v26 h-36 z"/><circle ${P} cx="54" cy="86" r="2.5"/>
    <path class="gr" d="M30 96 h22 M30 101 h14"/>
    <path ${P} d="M8 152 H232"/>
  </svg>`;
  const hedgeArcs = Array.from({ length: 16 }, () => 'q6 -8 12 0').join(' ');
  const drawPlan = `<svg viewBox="0 0 240 160" aria-hidden="true">
    <rect class="st" x="12" y="10" width="216" height="140" stroke-dasharray="7 5"/>
    <path ${P} d="M82 18 H160 V58 H82 Z"/><path ${P} d="M82 30 L94 18 M82 44 L108 18 M82 58 L122 18 M96 58 L136 18 M110 58 L150 18 M124 58 L160 22 M138 58 L160 36"/>
    <circle ${P} cx="46" cy="62" r="17"/><path ${P} d="M38 62 h16 M46 54 v16"/>
    <circle ${P} cx="196" cy="98" r="13"/><path ${P} d="M190 98 h12 M196 92 v12"/>
    <path ${P} d="M22 142 ${hedgeArcs}"/>
    <circle class="aq" cx="96" cy="112" r="24" stroke-dasharray="4 4"/><circle class="aq" cx="148" cy="112" r="24" stroke-dasharray="4 4"/>
    <path ${P} d="M118 140 v-8 m6 -10 v-8 m-4 -12 v-8"/>
  </svg>`;

  /* ---------- small elevation drawings for nursery tags ---------- */
  const elev = {
    col: '<path d="M40 8 C30 30 26 60 28 88 C30 96 50 96 52 88 C54 60 50 30 40 8Z"/><path d="M34 40 q6 -4 12 0 M32 62 q8 -5 16 0"/><path d="M40 96 V104"/>',
    col2: '<path d="M40 6 C24 30 18 62 22 90 C26 98 54 98 58 90 C62 62 56 30 40 6Z"/><path d="M32 44 q8 -5 16 0 M28 68 q12 -6 24 0"/><path d="M40 97 V104"/>',
    shrub: '<path d="M16 94 C6 82 12 60 27 58 C29 44 51 42 56 55 C71 53 77 73 67 85 C67 95 40 99 16 94Z"/><path d="M30 72 q5 -4 10 0 M44 66 q5 -4 10 0"/>',
    hedge: '<path d="M12 96 V46 Q40 38 68 46 V96 Z"/><path d="M22 52 V92 M33 49 V92 M44 49 V92 M55 50 V92"/>',
    cone: '<path d="M40 6 L64 92 H16 Z"/><path d="M30 40 H50 M23 66 H57"/><path d="M40 92 V104"/>',
    birch: '<path d="M40 104 V48"/><path d="M37 82 H43 M37 68 H43 M37 92 H43"/><path d="M40 8 C20 14 16 50 30 62 C36 66 44 66 50 62 C64 50 60 14 40 8Z"/>',
    globe: '<path d="M40 104 V60"/><circle cx="40" cy="36" r="25"/><path d="M28 30 q6 -5 12 0 M40 44 q6 -5 12 0"/>',
    apple: '<path d="M40 104 V66"/><path d="M16 50 C10 30 30 14 42 20 C58 12 74 32 64 52 C60 66 22 68 16 50Z"/><circle cx="30" cy="42" r="2.6"/><circle cx="50" cy="34" r="2.6"/><circle cx="54" cy="52" r="2.6"/><circle cx="36" cy="56" r="2.6"/>',
  };
  const trees = [
    ['Thuja occidentalis', "'Smaragd'", 'Tuja západná', '80–180 cm · 3 ks/bm', '11,90 €', 'col'],
    ['Thuja occidentalis', "'Brabant'", 'Tuja západná', '40–250 cm · 2,5 ks/bm', '5,99 €', 'col2'],
    ['Prunus laurocerasus', "'Novita'", 'Vavrínovec lekársky', '60–125 cm · 2 ks/bm', '16,90 €', 'shrub'],
    ['Carpinus betulus', '', 'Hrab obyčajný', '40–200 cm · 4 ks/bm', '4,49 €', 'hedge'],
    ['Picea pungens', "'Glauca'", 'Smrek pichľavý', '80–180 cm', '24,00 €', 'cone'],
    ['Betula utilis', "'Doorenbos'", 'Breza himalájska', '250–500 cm', '221,40 €', 'birch'],
    ['Acer platanoides', "'Globosum'", 'Javor mliečny', '240–380 cm', '160,00 €', 'globe'],
    ['Malus domestica', "'Topaz'", 'Jabloň', '60–140 cm', '13,90 €', 'apple'],
  ];

  /* ---------- hedge calculator data (prices from the live site, "od" = lowest price per piece) ---------- */
  const species = [
    { id: 'smaragd', lat: 'Thuja occidentalis', cv: "'Smaragd'", sk: 'Tuja Smaragd', den: 3, from: 11.9, shape: 'point', h: 74 },
    { id: 'brabant', lat: 'Thuja occidentalis', cv: "'Brabant'", sk: 'Tuja Brabant', den: 2.5, from: 5.99, shape: 'point', h: 92 },
    { id: 'novita', lat: 'Prunus laurocerasus', cv: "'Novita'", sk: 'Vavrínovec', den: 2, from: 16.9, shape: 'round', h: 56 },
    { id: 'hrab', lat: 'Carpinus betulus', cv: '', sk: 'Hrab', den: 4, from: 4.49, shape: 'flat', h: 66 },
  ];

  const html = `
  <section class="section sec-services" id="sluzby">
    <div class="sec-head" data-reveal>
      <span class="mono">Služby · 3 výkresy</span>
      <h2>Tri veci robíme<br>naozaj dobre.</h2>
      <p>Cenu za bežný meter alebo za celú zákazku vám povieme vopred, ešte pred začatím prác.</p>
    </div>
    <div class="sheets">
      ${[
        ['01', 'Závlahy', 'M 1 : 10', drawIrrig, 'Návrh rozvodov po zónach, výkop rýh, výsuvné postrekovače pre trávnik a kvapková závlaha k živým plotom a stromom. Záhrada sa polieva sama.', 'Cena na vyžiadanie', 'Podľa plochy a zón, s DPH'],
        ['02', 'Predaj stromov', 'M 1 : 20', drawTree, 'Dreviny z vlastnej škôlky v Kráľovej pri Senci – tuje, vavrínovce, hraby, solitéry aj ovocné stromy. Dovezieme, vysadíme a zalejeme.', 'Ceny na visačke', 'Za kus podľa výšky, s DPH'],
        ['03', 'Realizácie záhrad', 'M 1 : 200', drawPlan, 'Celá záhrada od jedného dodávateľa: terén, závlaha, trávnik, živé ploty aj stromy. Jeden termín, jedna faktúra.', 'Cena na vyžiadanie', 'Paušálne za zákazku, s DPH'],
      ].map(([n, t, m, svg, txt, pr, unit], i) => `
      <article class="sheet" data-reveal data-d="${i + 1}">
        <div class="sh-top"><span>Výkres ${n}</span><span>${m}</span></div>
        <div class="sh-art">${svg}</div>
        <div class="sh-body"><h3>${t}</h3><p>${txt}</p></div>
        <div class="sh-foot"><div><small>Cena</small>${pr}</div><div><small>Účtujeme</small>${unit}</div></div>
      </article>`).join('')}
    </div>
  </section>

  <section class="section sec-calc" id="kalkulacka">
    <div class="sec-head" data-reveal>
      <span class="mono">Kalkulačka · ceny s DPH</span>
      <h2>Koľko rastlín<br>na váš plot?</h2>
      <p>Potiahnite kótu alebo použite šípky ← →. Orientačná cena len za rastliny, bez výsadby a dopravy.</p>
    </div>
    <div class="calc-sheet" data-reveal>
      <div class="sp-pick" role="radiogroup" aria-label="Drevina">
        ${species.map((s, i) => `<label class="sp"><input type="radio" name="sp" value="${s.id}" ${i === 0 ? 'checked' : ''}><span><em class="latin">${s.lat} <b>${s.cv}</b></em><small>${s.den.toString().replace('.', ',')} ks/bm · od ${s.from.toFixed(2).replace('.', ',')} €</small></span></label>`).join('')}
      </div>
      <div class="strip" id="strip">
        <svg id="hedgeSvg" viewBox="0 0 1000 190" aria-hidden="true">
          <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="hatch-line"/></pattern></defs>
          <g id="hTicks"></g>
          <path id="hRest" class="rest" d=""/>
          <path id="hBody" class="body" d=""/>
          <g id="hDim"><path id="hDimLine" class="dimline" d=""/><rect id="hDimBg" class="dimbg" x="0" y="14" width="96" height="22" rx="3"/><text id="hDimTxt" class="dimtxt" x="0" y="30" text-anchor="middle">40,00 m</text></g>
          <g id="hHandle"><line id="hHandleLine" class="handle-line" x1="0" y1="25" x2="0" y2="168"/><circle id="hHandleDot" class="handle" cx="0" cy="25" r="10"/></g>
          <text id="hRestTxt" class="resttxt" x="0" y="160" text-anchor="middle">ZATIAĽ NEVYSADENÉ</text>
        </svg>
        <input id="hLen" class="sr-range" type="range" min="1" max="100" step="0.5" value="40" aria-label="Dĺžka živého plota v metroch">
      </div>
      <div class="calc-out">
        <div><small>Dĺžka</small><b id="oLen">40,00 m</b></div>
        <div><small>Hustota</small><b id="oDen">3 ks/bm</b></div>
        <div class="hl"><small>Rastlín</small><b id="oCnt">120 ks</b></div>
        <div class="hl"><small>Orientačne od</small><b id="oPrice">1 428 €</b></div>
      </div>
      <p class="fine" id="oFine"></p>
      <div class="calc-acts"><a class="btn solid" href="${tel}">${ico} Zavolať ${phone}</a><a class="btn" href="#kontakt">Chcem cenovú ponuku</a></div>
    </div>
  </section>

  <section class="section sec-trees" id="dreviny">
    <div class="sec-head" data-reveal>
      <span class="mono">Zo škôlky</span>
      <h2>Dreviny s cenou<br>na visačke</h2>
      <p>Ceny s DPH za kus podľa výšky. Celý sortiment nájdete v katalógu.</p>
    </div>
    <div class="catalog">
      ${trees.map((t, i) => `
      <div class="tag-card" data-reveal data-d="${(i % 4)}">
        <svg class="elev" viewBox="0 0 80 108" aria-hidden="true">${elev[t[5]]}<path d="M6 104 H74"/></svg>
        <div class="nm">${t[0]} <b>${t[1]}</b></div>
        <div class="sk">${t[2]} ${t[1]}</div>
        <div class="meta">${t[3]} · na vyžiadanie</div>
        <div class="pr">od ${t[4]}<small>ZA KS S DPH</small></div>
      </div>`).join('')}
    </div>
  </section>

  <section class="section sec-steps" id="postup">
    <div class="sec-head" data-reveal>
      <span class="mono">Ako to prebieha</span>
      <h2>Od telefonátu<br>po hotovú záhradu</h2>
      <p>Žiadne prekvapenia na faktúre – rozsah aj cenu dohodneme pred začatím prác.</p>
    </div>
    <ol class="steps-row">
      ${[
        ['Zavoláte', `Na ${phone} poviete, čo potrebujete – závlahu, stromy, plot alebo celú záhradu.`],
        ['Obhliadka', 'Prídeme na pozemok, zameriame ho a poradíme s výberom drevín aj rozvodov.'],
        ['Cena vopred', 'Dostanete cenovú ponuku s DPH. Pracovať začneme až po vašom súhlase.'],
        ['Realizácia', 'Pripravíme terén, položíme závlahu, vysadíme a zalejeme. Ukážeme, ako všetko ovládať.'],
      ].map(([h, p], i) => `<li data-reveal data-d="${i}"><span class="n">0${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}
    </ol>
  </section>

  <section class="section sec-faq" id="otazky">
    <div class="sec-head" data-reveal>
      <span class="mono">Otázky pred telefonátom</span>
      <h2>Záruka, doprava,<br>výsadba, DPH</h2>
      <p>Ak tu odpoveď nenájdete, zavolajte na ${phone}.</p>
    </div>
    <div class="faq" data-reveal>
      <details><summary>Dávate na rastliny záruku?</summary><p>Podmienky záruky vám povieme vopred, pri telefonáte alebo v cenovej ponuke – závisia od dreviny, výšky a od toho, či sadíme my.</p></details>
      <details><summary>Dovezete rastliny až k nám?</summary><p>Áno. Cenu dopravy vám povieme vopred podľa miesta a množstva rastlín.</p></details>
      <details><summary>Vysadíte ich aj za nás?</summary><p>Áno. Vykopeme rýhu, rastliny vysadíme a na želanie doplníme kvapkovú závlahu a mulč. Výslednú cenu potvrdíme po obhliadke pozemku.</p></details>
      <details><summary>Postavíte závlahu aj do hotovej záhrady?</summary><p>Áno. Rozvody vedieme tak, aby sme čo najmenej zasiahli do trávnika a výsadby. Rozsah a cenu potvrdíme po obhliadke.</p></details>
      <details><summary>Sú ceny s DPH?</summary><p>Áno. Sme platiteľom DPH od 1. 5. 2022 (IČ DPH SK2121387598), takže každá cena na webe je s DPH.</p></details>
    </div>
  </section>

  <footer class="tblock" id="kontakt">
    <div class="tb-grid" data-reveal>
      <div class="tb-call"><small>Zavolajte, poradíme</small><a class="tb-phone" href="${tel}">${phone}</a>
        <div class="tb-acts"><a class="btn solid" href="${tel}">${ico} Zavolať</a><a class="btn" href="#kalkulacka">Vypočítať živý plot</a></div></div>
      <div><small>Zhotoviteľ</small>DAMA Križan</div>
      <div><small>Sídlo</small>Kráľová pri Senci 515</div>
      <div><small>IČO</small>53484886</div>
      <div><small>IČ DPH</small>SK2121387598</div>
      <div><small>Pôsobíme</small>Kráľová pri Senci, Senec, Bernolákovo, Bratislava</div>
      <div><small>Sadíme od roku</small>2020</div>
    </div>
    <div class="tb-legal"><span>© DAMA Križan · Škôlka drevín, závlahy a realizácie záhrad</span><span>Ceny s DPH · Ukážkový návrh webu</span></div>
  </footer>`;

  document.querySelectorAll('[data-content]').forEach((el) => { el.innerHTML = html; });
  window.KRIZAN_PHONE_ICON = ico;

  /* ---------- header: backdrop past the film + nav ---------- */
  const film = document.getElementById('film');
  if (film) { const tick = () => document.body.classList.toggle('past-film', film.getBoundingClientRect().bottom < 90); addEventListener('scroll', tick, { passive: true }); tick(); }
  const actions = document.querySelector('.site-head .head-actions');
  if (actions && !document.querySelector('.site-nav')) {
    const nav = document.createElement('nav'); nav.className = 'site-nav';
    nav.innerHTML = '<a href="#sluzby">Služby</a><a href="#kalkulacka">Kalkulačka</a><a href="#dreviny">Dreviny</a><a href="#kontakt">Kontakt</a>';
    actions.before(nav);
    nav.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return;
      const target = document.querySelector(a.getAttribute('href')); if (!target) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(target, { offset: -70, duration: 1.6 }); else target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- hedge calculator ---------- */
  const svg = document.getElementById('hedgeSvg');
  if (!svg) return;
  const X0 = 40, X1 = 960, BASE = 168, MAXM = 100;
  const $ = (id) => document.getElementById(id);
  const range = $('hLen'), strip = $('strip');
  const fmtM = (m) => m.toLocaleString('sk-SK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m';
  const fmtE = (e) => Math.round(e).toLocaleString('sk-SK') + ' €';
  const xOf = (m) => X0 + (m / MAXM) * (X1 - X0);
  let len = 40, sp = species[0];

  // static meter ticks
  $('hTicks').innerHTML = Array.from({ length: 11 }, (_, i) => {
    const x = xOf(i * 10);
    return `<line class="tick" x1="${x}" y1="${BASE}" x2="${x}" y2="${BASE + 6}"/><text class="ticktxt" x="${x}" y="${BASE + 19}" text-anchor="middle">${i * 10}</text>`;
  }).join('');

  function body(x2) {
    const w = Math.max(8, (X1 - X0) / MAXM / sp.den * Math.ceil(7 / ((X1 - X0) / MAXM / sp.den)));
    const top = BASE - sp.h;
    let d = `M${X0} ${BASE} L${X0} ${top + 14}`;
    let x = X0, i = 0;
    while (x < x2 - 0.5) {
      const nx = Math.min(x2, x + w), mid = (x + nx) / 2, jig = ((i * 37) % 7) - 3;
      if (sp.shape === 'point') d += ` L${mid} ${top + jig} L${nx} ${top + 14}`;
      else if (sp.shape === 'round') d += ` Q${mid} ${top - 10 + jig} ${nx} ${top + 8}`;
      else d += ` L${mid} ${top + 4 + (i % 2) * 3} L${nx} ${top + 3}`;
      x = nx; i++;
    }
    return d + ` L${x2} ${BASE} Z`;
  }
  function render() {
    const x2 = xOf(len);
    $('hBody').setAttribute('d', body(x2));
    $('hRest').setAttribute('d', `M${x2} ${BASE} H${X1} V${BASE - sp.h + 10} H${x2}`);
    $('hDimLine').setAttribute('d', `M${X0} 25 H${x2} M${X0} 18 V32 M${x2} 18 V32`);
    const cx = Math.max(X0 + 50, Math.min(x2 - 50, (X0 + x2) / 2));
    $('hDimBg').setAttribute('x', cx - 48); $('hDimTxt').setAttribute('x', cx); $('hDimTxt').textContent = fmtM(len);
    $('hHandleLine').setAttribute('x1', x2); $('hHandleLine').setAttribute('x2', x2); $('hHandleDot').setAttribute('cx', x2);
    const rt = $('hRestTxt'); rt.setAttribute('x', (x2 + X1) / 2); rt.style.opacity = X1 - x2 > 180 ? 1 : 0;
    const cnt = Math.ceil(len * sp.den - 1e-9);
    $('oLen').textContent = fmtM(len);
    $('oDen').textContent = sp.den.toString().replace('.', ',') + ' ks/bm';
    $('oCnt').textContent = cnt.toLocaleString('sk-SK') + ' ks';
    $('oPrice').textContent = fmtE(cnt * sp.from);
    $('oFine').innerHTML = `<em class="latin">${sp.lat} ${sp.cv}</em> · ${fmtM(len)} × ${sp.den.toString().replace('.', ',')} ks/bm = ${cnt} ks × od ${sp.from.toFixed(2).replace('.', ',')} € · cena s DPH, len rastliny. Presnú cenu potvrdíme po obhliadke.`;
    range.value = len;
    range.setAttribute('aria-valuetext', fmtM(len));
  }
  const setFromClient = (clientX) => {
    const r = svg.getBoundingClientRect();
    const vx = ((clientX - r.left) / r.width) * 1000;
    len = Math.max(1, Math.min(MAXM, Math.round(((vx - X0) / (X1 - X0)) * MAXM * 2) / 2));
    render();
  };
  let dragging = false;
  strip.addEventListener('pointerdown', (e) => { dragging = true; strip.setPointerCapture(e.pointerId); setFromClient(e.clientX); range.focus({ preventScroll: true }); });
  strip.addEventListener('pointermove', (e) => { if (dragging) setFromClient(e.clientX); });
  strip.addEventListener('pointerup', () => { dragging = false; });
  strip.addEventListener('pointercancel', () => { dragging = false; });
  range.addEventListener('input', () => { len = +range.value; render(); });
  range.addEventListener('keydown', (e) => {
    if (!e.shiftKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault(); len = Math.max(1, Math.min(MAXM, len + (e.key === 'ArrowRight' ? 5 : -5))); render();
  });
  document.querySelectorAll('input[name="sp"]').forEach((r) => r.addEventListener('change', () => { sp = species.find((s) => s.id === r.value); render(); }));
  render();
})();
