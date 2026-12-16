(() => {
  const E = ENGINE;
  const $ = s => document.querySelector(s);
  const BR = { M: 'Malika B-19', A: 'Abu Saxiy R-22' };
  const BR_SHORT = { M: 'Malika', A: 'Abu Saxiy' };
  const SHOPS = [
    { name: 'Malika B-19', addr: "Malika savdo kompleksi, B-blok, 19-do'kon", tels: ['(97) 430-16-17', '(97) 199-91-92'] },
    { name: 'Abu Saxiy R-22', addr: "Abu Saxiy bozori, R-blok, 22-do'kon", tels: ['(99) 211-11-81', '(93) 574-53-35'] }
  ];
  const telHref = t => 'tel:+998' + t.replace(/\D/g, '');

  /* ---------- Saqlash (ixtiyoriy) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('xtech_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('xtech_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  const seedMeta = { M: { date: '/*DATE_M*/', src: 'XTECH_Malika_B-19_Price_6.xlsx' }, A: { date: '/*DATE_A*/', src: 'Xtech_Computers_price_5.xls' } };
  let prices = store.get('prices', null);
  if (prices && prices.seed !== SEED_DATE) prices = null;
  if (!prices || !Array.isArray(prices.items)) prices = { items: SEED, meta: seedMeta };
  let items = E.withIds(prices.items.map(x => ({ ...x })));

  const S = Object.assign({ tab: 'budget', ramGb: '0', ramSt: '0', cur: 'usd', purpose: 'game', mon: false, kbm: false, branch: 'all', mode: 'wholesale', rate: 12000, markup: '0', ip: '1', fps: '1', ddr: '0', theme: 'purple' }, store.get('settings', {}));
  if (S.v !== 2) { S.mode = 'wholesale'; S.v = 2; try { localStorage.setItem('xtech_settings', JSON.stringify(S)); } catch (e) { } }
  const markup = () => { const v = parseFloat(String(S.markup).replace(',', '.')); return v > 0 ? Math.round(v * 100) / 100 : 0; };
  let current = null; // {mode, parts, budget, purpose, notes, src, missing}
  let sample = null, imgOk = false, imgFile = null;

  const ICONS = {
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    mb: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="6" height="6" rx="1"/><path d="M16 7h2M16 10h2M7 16h11M7 18.5h11"/>',
    ram: '<rect x="2" y="7" width="20" height="9" rx="1.5"/><path d="M6 10v3M10 10v3M14 10v3M18 10v3M5 16v3M19 16v3"/>',
    gpu: '<rect x="2" y="6" width="20" height="11" rx="2"/><circle cx="8" cy="11.5" r="3"/><circle cx="16" cy="11.5" r="3"/><path d="M5 17v3M9 17v3"/>',
    ssd: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 12h4"/><circle cx="17" cy="15" r="1"/>',
    psu: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="10" cy="12" r="4"/><path d="M10 8v8M6 12h8M17 9v6"/>',
    case: '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M9 6h6"/>',
    cooler: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10c0-3 1-5 3-6M14 12c3 0 5 1 6 3M12 14c0 3-1 5-3 6M10 12c-3 0-5-1-6-3"/>',
    monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    kbm: '<rect x="2" y="7" width="15" height="10" rx="2"/><path d="M5 10h1M8 10h1M11 10h1M14 10h0M6 14h7"/><rect x="18" y="9" width="4" height="7" rx="2"/>'
  };
  const icon = (c, sz = 28) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[c] || ''}</svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtUsd = v => '$' + (Math.round(v * 10) / 10).toLocaleString('en-US').replace(/,/g, ' ');
  const fmtUzs = v => Math.round(v / 1000) * 1000 > 0 ? (Math.round(v / 1000) * 1000).toLocaleString('en-US').replace(/,/g, ' ') + " so'm" : "0 so'm";
  const P = x => E.price(x, S.mode);

  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('on'), 2200); }
  function save() { store.set('settings', S); }
  const THEMES = [
    { id: 'purple', name: 'Binafsha', sw: 'linear-gradient(135deg,#7c3aed,#c084fc)', meta: '#0b0716' },
    { id: 'red', name: 'Qora-qizil', sw: 'linear-gradient(135deg,#0b0b0d 45%,#e11d2e 45%)', meta: '#0b0b0d' },
    { id: 'blue', name: "Ko'k", sw: 'linear-gradient(135deg,#1d4ed8,#38bdf8)', meta: '#07101d' },
    { id: 'light', name: "Yorug'", sw: 'linear-gradient(135deg,#ffffff 50%,#7c3aed 50%)', meta: '#f3f2f7' }
  ];
  function applyTheme() {
    const t = THEMES.find(x => x.id === S.theme) || THEMES[0];
    if (t.id === 'purple') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t.id;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.meta;
  }
  applyTheme();

  /* ---------- Kiritish ---------- */
  const bIn = $('#budget');
  function parseBudget() {
    const v = parseFloat(String(bIn.value).replace(/\s/g, '').replace(',', '.'));
    if (!(v > 0)) return 0;
    return S.cur === 'usd' ? v : v / S.rate;
  }
  function fmtInput() {
    const raw = bIn.value.replace(/[^\d.,]/g, '');
    const [i, d] = raw.split(/[.,]/);
    const g = (i || '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    bIn.value = d !== undefined ? g + '.' + d.slice(0, 2) : g;
  }
  function hint() {
    const usd = parseBudget();
    $('#budgetHint').textContent = !usd ? 'Summani kiriting' : S.cur === 'usd' ? `≈ ${fmtUzs(usd * S.rate)} (kurs ${S.rate.toLocaleString('en-US').replace(/,/g, ' ')})` : `≈ ${fmtUsd(usd)}`;
  }
  bIn.addEventListener('input', () => { fmtInput(); hint(); });
  bIn.addEventListener('keydown', e => { if (e.key === 'Enter') { bIn.blur(); run(); } });

  function segInit(id, key, after) {
    const el = $(id);
    el.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === String(S[key]));
      b.onclick = () => { S[key] = b.dataset.v; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); save(); after && after(); };
    });
  }
  segInit('#curSeg', 'cur', () => {
    const usd = current ? current.budget : null;
    if (usd) bIn.value = String(Math.round(S.cur === 'usd' ? usd : usd * S.rate)); fmtInput(); hint();
  });
  segInit('#branchSeg', 'branch', () => rerun());
  function ramSum() {
    const p = [];
    if (S.ramGb !== '0') p.push(S.ramGb + 'GB');
    if (S.ramSt !== '0') p.push(S.ramSt + ' ta planka');
    if (S.ddr !== '0') p.push('DDR' + S.ddr);
    $('#ramSum').textContent = p.length ? p.join(' · ') : 'Avto';
  }
  const ramChanged = () => { ramSum(); if (current && current.mode !== 'spec') run(true); };
  segInit('#ramGbSeg', 'ramGb', ramChanged);
  segInit('#ramStSeg', 'ramSt', ramChanged);
  segInit('#ddrSeg', 'ddr', ramChanged);
  ramSum();
  if (S.ramGb !== '0' || S.ramSt !== '0' || S.ddr !== '0') $('#ramBox').open = true;
  /* Ustama */
  const mkIn = $('#mkIn');
  function syncMk() {
    const v = markup();
    document.querySelectorAll('#mkSeg button').forEach(b => b.classList.toggle('on', +b.dataset.v === v));
    if (document.activeElement !== mkIn) mkIn.value = v && ![10, 20, 30, 50].includes(v) ? String(v) : '';
  }
  function mkChanged() { save(); syncMk(); if (!current) return; if (current.mode === 'spec') render(); else run(true); }
  document.querySelectorAll('#mkSeg button').forEach(b => b.onclick = () => { S.markup = b.dataset.v; mkIn.value = ''; mkChanged(); });
  mkIn.addEventListener('input', () => { S.markup = mkIn.value.replace(/[^\d.,]/g, '') || '0'; mkChanged(); });
  syncMk();
  document.querySelectorAll('#purposes .pur').forEach(b => {
    b.classList.toggle('on', b.dataset.v === S.purpose);
    b.onclick = () => { S.purpose = b.dataset.v; document.querySelectorAll('#purposes .pur').forEach(x => x.classList.toggle('on', x === b)); save(); if (current && current.mode !== 'spec') run(true); };
  });
  function chip(id, key) {
    const el = $(id); el.classList.toggle('on', !!S[key]);
    el.onclick = () => { S[key] = !S[key]; el.classList.toggle('on', S[key]); save(); if (current && current.mode !== 'spec') run(true); };
  }
  chip('#optMon', 'mon'); chip('#optKbm', 'kbm');
  $('#go').onclick = () => S.tab === 'spec' ? runSpec() : run();
  function setTab(t) {
    S.tab = t; save();
    document.querySelectorAll('#modeTabs button').forEach(b => b.classList.toggle('on', b.dataset.v === t));
    $('#specCard').hidden = t !== 'spec'; $('#budgetCard').hidden = t === 'spec';
    $('#go').textContent = t === 'spec' ? 'Aniqlash' : "Yig'ib berish";
    $('#result').hidden = true; current = null;
  }
  document.querySelectorAll('#modeTabs button').forEach(b => b.onclick = () => { if (S.tab !== b.dataset.v) setTab(b.dataset.v); });

  /* ---------- Yig'ish ---------- */
  function run(silent) {
    const budget = parseBudget();
    if (!budget) { if (!silent) { toast('Avval summani kiriting'); bIn.focus(); } return; }
    if (budget - markup() < 60) { toast(markup() ? 'Ustamani hisobga olganda summa juda kichik' : 'Summa juda kichik'); return; }
    const r = E.build(items, { budget: budget - markup(), purpose: S.purpose, mode: S.mode, branch: S.branch, monitor: S.mon, kbm: S.kbm, ramGb: +S.ramGb, ramSticks: +S.ramSt, ddr: +S.ddr });
    if (!r.ok) {
      current = null;
      const el = $('#result'); el.hidden = false;
      el.innerHTML = `<div class="card empty-state">${esc(r.reason)}</div>`;
      return;
    }
    current = { mode: 'budget', parts: r.parts, budget, purpose: S.purpose, notes: r.warnings || [] };
    render();
    if (!silent) setTimeout(() => $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }

  function capability(parts, purpose) {
    const g = parts.gpu ? E.info(parts.gpu).score : 0;
    const c = parts.cpu ? E.info(parts.cpu).score : 0;
    const ram = parts.ram ? E.info(parts.ram).gb : 0;
    if (purpose === 'game' || parts.gpu) {
      if (!parts.gpu || g < 8) return "Yengil o'yinlar (CS 1.6, eski o'yinlar) va kundalik ishlar";
      if (g < 20) return "CS2, Dota 2, GTA V — past/o'rta sozlamalarda";
      if (g < 32) return "Full HD: mashhur o'yinlar o'rta sozlamalarda";
      if (g < 50) return "Full HD: ko'p o'yinlar o'rta-yuqori sozlamalarda";
      if (g < 70) return "Full HD: yuqori sozlamalar, 2K'da o'rta";
      if (g < 95) return "Full HD/2K: yuqori sozlamalar, yangi o'yinlar silliq";
      return "2K/4K: ultra sozlamalar";
    }
    if (purpose === 'work') return c >= 90 && ram >= 32 ? "Montaj va 3D: og'ir loyihalar ham bemalol" : c >= 60 ? "Montaj va dizayn: Full HD loyihalar bemalol" : "Yengil montaj va dizayn";
    return c >= 45 ? "Ofis, internet, 1C, kino — juda tez ishlaydi" : c >= 20 ? "Ofis, internet, kino — bemalol" : "Oddiy ofis ishlari va internet";
  }

  /* ---------- Natijani chizish ---------- */
  const baseCat = (slot, x) => (x && x.c) || String(slot).replace(/\d+$/, '');
  const ordIdx = c => { const i = E.ORDER.indexOf(c); return i < 0 ? 99 : i; };

  function render() {
    const cur = current;
    const { parts } = cur;
    const isSpec = cur.mode === 'spec';
    const partsTotal = E.total(parts, S.mode), mk = markup();
    const total = partsTotal + mk;
    const el = $('#result'); el.hidden = false;
    let rows = '';
    if (isSpec) {
      const keys = Object.keys(parts).sort((a, b) => ordIdx(baseCat(a, parts[a])) - ordIdx(baseCat(b, parts[b])) || a.localeCompare(b));
      for (const k of keys) rows += partRow(k, parts[k], null, null, false, cur.src[k]) + (parts[k].c === 'ram' ? qtyBar(k, parts[k]) : '');
      cur.missing.forEach((m, i) => { rows += missRow(m, i); });
      if (!keys.length && !cur.missing.length) rows = `<div class="card empty-state">Xarakteristikadan kompyuter qismlari topilmadi.</div>`;
    } else {
      for (const k of E.ORDER) {
        const x = parts[k];
        if (x) { rows += partRow(k, x) + (k === 'ram' ? qtyBar(k, x) : ''); continue; }
        if (k === 'psu') { if (parts.case && E.info(parts.case).psu) rows += partRow(k, null, 'Korpus ichida (500W)', 'Alohida blok shart emas'); continue; }
        if (k === 'gpu') { rows += partRow(k, null, 'Ichki grafika', "Videokarta qo'shish uchun bosing", true); continue; }
        if (k === 'monitor' || k === 'kbm') rows += partRow(k, null, k === 'monitor' ? "Monitor qo'shish" : "Klaviatura + sichqoncha qo'shish", 'Bosib tanlang', true);
      }
    }
    const notes = isSpec ? [] : cur.notes;
    const purpose = isSpec ? (parts.gpu ? 'game' : 'office') : cur.purpose;
    const ck = E.checks(parts, purpose);
    const fixes = suggestFixes(parts, ck);
    const ckIcon = { ok: '✓', warn: '!', bad: '✕' };
    const ckHtml = ck.length ? `<div class="checks"><div class="ckh">Moslik tekshiruvi</div>${ck.map((c, i) => `<div class="ck ${c.st}"><span class="ci">${ckIcon[c.st]}</span><div><b>${esc(c.label)}</b><span>${esc(c.text)}</span>${fixes[i] ? `<button class="fix" data-fix="${i}">Tavsiya: ${esc(fixes[i].item.n)} — ${fmtUsd(P(fixes[i].item))}</button>` : ''}</div></div>`).join('')}</div>` : '';
    const capTxt = parts.cpu ? capability(parts, purpose) : '';
    const fe = purpose === 'game' ? FPS.estimate(parts) : null;
    const fpsHtml = fe ? `<div class="fps"><div class="fpsh"><span>🎮 O'yinlarda taxminiy FPS</span><span class="fpsl">${esc(fe.label)}</span></div>
        <div class="seg sm" id="fpsSeg"><button data-v="1" class="${S.fps !== '0' ? 'on' : ''}">FPS bilan</button><button data-v="0" class="${S.fps === '0' ? 'on' : ''}">FPSsiz</button></div>
        ${S.fps !== '0' ? `<div class="fpsg">${fe.rows.map(r => `<span>${esc(r.name)}</span><b class="${r.text === '—' ? 'na' : ''}">${esc(r.text)}</b>`).join('')}</div><div class="fpsn">${esc(fe.note)}</div>` : ''}</div>` : '';
    let badge = '';
    if (!isSpec) {
      const left = cur.budget - total;
      badge = left >= -0.01 ? `<span class="diff ok">${left < 1 ? 'Budjetga mos' : fmtUsd(left) + ' qoldi'}</span>` : `<span class="diff over">${fmtUsd(-left)} oshdi</span>`;
    }
    const nFound = Object.keys(parts).length, nMiss = isSpec ? cur.missing.length : 0;
    const nApprox = isSpec ? Object.values(cur.src).filter(s => s.conf === 'approx').length : 0;
    const showAi = isSpec && sample && cur.via !== 'ai' && (nMiss || nApprox) && cur.text;
    el.innerHTML = `
      <div class="card">
        <div class="sum"><div><div class="t">${fmtUsd(total)}</div><div class="s">${fmtUzs(total * S.rate)}</div>${mk ? `<div class="brk">Qismlar ${fmtUsd(partsTotal)} + ustama ${fmtUsd(mk)}</div>` : `<div class="brk">${S.mode === 'retail' ? 'Yirik qismlarga +$5 bilan' : 'Prays narxida, ustamasiz'}</div>`}</div>${badge}</div>
        ${isSpec ? `<div class="found">Topildi: ${nFound} ta${nApprox ? ` · taxminiy: ${nApprox}` : ''}${nMiss ? ` · praysda yo'q: ${nMiss}` : ''}${cur.via === 'ai' ? ' · AI orqali o\'qildi' : ''}</div>` : ''}
        ${capTxt ? `<div class="cap"><b>Imkoniyati:</b> ${esc(capTxt)}</div>` : ''}
        ${!isSpec && cur.budget - total > cur.budget * 0.25 && cur.budget - total > 60 ? `<div class="note">Praysdagi eng kuchli mos yig'ma shu. Ortgan pulga monitor yoki boshqa qo'shimcha taklif qilishingiz mumkin.</div>` : ''}
        ${ckHtml}
        ${fpsHtml}
        ${notes.length ? `<div class="notes">${notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}</div>` : ''}
        ${showAi ? `<button class="btn2 ai" id="aiBtn">AI bilan aniqroq tekshirish</button>` : ''}
      </div>
      <div class="iprow"><p class="label">Qismlar · almashtirish uchun bosing</p><div class="seg sm" id="ipSeg"><button data-v="1" class="${S.ip !== '0' ? 'on' : ''}">Narx bilan</button><button data-v="0" class="${S.ip === '0' ? 'on' : ''}">Narxsiz</button></div></div>
      <div class="parts">${rows}</div>
      ${isSpec ? `<button class="part empty" data-add="1" style="margin-top:8px"><div class="pimg">${icon('case')}</div><div class="pbody"><div class="pname">Qism qo'shish</div><div class="pspec">Ro'yxatda yo'q qismni qo'lda tanlash</div></div><div class="pright"><span class="tag">+</span></div></button>` : ''}
      <div class="actions">
        <button class="btn2 pri" id="copyBtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>Nusxalash</button>
        <button class="btn2" id="rebuildBtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>${isSpec ? 'Qayta aniqlash' : 'Qaytadan'}</button>
      </div>
      <div class="shops">${SHOPS.map(sh => `<div class="shop"><div class="shn">${esc(sh.name)}</div><div class="sha">${esc(sh.addr)}</div><div class="tels">${sh.tels.map(t => `<a href="${telHref(t)}">${esc(t)}</a>`).join('')}</div></div>`).join('')}</div>`;
    el.querySelectorAll('.part[data-k]').forEach(b => b.onclick = () => openSwap(b.dataset.k));
    el.querySelectorAll('#fpsSeg button').forEach(b => b.onclick = () => { S.fps = b.dataset.v; save(); render(); toast(S.fps === '0' ? 'FPS yashirildi (nusxa matnida ham)' : "FPS ko'rsatiladi va matnga qo'shiladi"); });
    el.querySelectorAll('#ipSeg button').forEach(b => b.onclick = () => { S.ip = b.dataset.v; save(); render(); toast(S.ip === '0' ? 'Qism narxlari yashirildi (nusxa matnida ham)' : "Qism narxlari ko'rsatiladi"); });
    el.querySelectorAll('.qtybar').forEach(q => q.querySelectorAll('button').forEach(b => b.onclick = () => {
      const k = q.dataset.k, x = cur.parts[k]; if (!x) return;
      const n = Math.max(1, Math.min(4, (x.qty || 1) + (+b.dataset.d)));
      cur.parts[k] = E.ramQty(x.base || x, n);
      if (isSpec) cur.src[k] = { q: (cur.src[k] || {}).q || '', conf: 'manual' };
      else cur.notes = [];
      render();
    }));
    el.querySelectorAll('.part[data-miss]').forEach(b => b.onclick = () => openMissing(+b.dataset.miss));
    const add = el.querySelector('.part[data-add]'); if (add) add.onclick = openAddCat;
    $('#copyBtn').onclick = copyText;
    $('#rebuildBtn').onclick = () => isSpec ? runSpec() : run(true);
    const ai = $('#aiBtn'); if (ai) ai.onclick = () => runSpec(true);
    el.querySelectorAll('.fix').forEach(b => b.onclick = () => {
      const f = fixes[+b.dataset.fix]; if (!f) return;
      if (isSpec) { cur.parts[f.slot] = f.item; cur.src[f.slot] = { q: (cur.src[f.slot] || {}).q || '', conf: 'manual' }; }
      else { const r = E.applySwap(items, cur.parts, f.slot, f.item, { mode: S.mode, branch: S.branch }); cur.parts = r.parts; cur.notes = r.notes; }
      render(); toast('Almashtirildi');
    });
  }

  function qtyBar(k, x) {
    const n = x.qty || 1, i = E.info(x), per = E.info(x.base || x);
    return `<div class="qtybar" data-k="${esc(k)}"><span>Planka: <b>${i.sticks} ta</b> × ${per.gb / per.sticks}GB = <b>${i.gb}GB</b></span>
      <div class="stp"><button data-d="-1" aria-label="Kamaytirish" ${n <= 1 ? 'disabled' : ''}>−</button><span>${n}</span><button data-d="1" aria-label="Ko'paytirish" ${n >= 4 ? 'disabled' : ''}>+</button></div></div>`;
  }

  /* Muammoli tekshiruvlar uchun praysdan eng arzon to'g'ri variant */
  function suggestFixes(parts, ck) {
    const pool = items.filter(x => x.p > 0 && (S.branch === 'all' || x.b === S.branch));
    const out = {};
    ck.forEach((c, i) => {
      if (c.st === 'ok') return;
      const { cpu, mb, gpu, ram } = parts;
      let slot = null, item = null;
      if (c.label === 'Blok pitaniya' && cpu) {
        const need = E.psuNeed(cpu, gpu);
        slot = 'psu'; item = E.cheapest(pool.filter(x => x.c === 'psu'), S.mode, x => E.psuOk(x, need));
      } else if (c.label === 'Protsessor ↔ videokarta' && cpu && gpu && E.balance(cpu, gpu) < 0.8) {
        const min = E.info(gpu).score * 0.8, sock = mb ? E.info(mb).socket : E.info(cpu).socket;
        slot = 'cpu'; item = E.cheapest(pool.filter(x => x.c === 'cpu'), S.mode, x => E.info(x).socket === sock && E.info(x).score >= min && (!mb || E.mbOk(mb, x)));
      } else if (c.label === 'Kuler' && cpu) {
        slot = 'cooler'; item = E.cheapest(pool.filter(x => x.c === 'cooler'), S.mode, x => E.info(x).tier >= E.coolerNeed(cpu));
      } else if (c.label === 'Xotira turi' && mb && ram) {
        slot = 'ram'; const gb = E.info(ram).gb;
        item = E.cheapest(E.ramOptions(pool), S.mode, x => E.info(x).ddr === E.info(mb).ddr && E.info(x).gb >= gb);
      } else if (c.label === 'Soket' && cpu && mb) {
        slot = 'mb'; item = E.cheapest(pool.filter(x => x.c === 'mb'), S.mode, x => E.info(x).socket === E.info(cpu).socket && (!ram || E.info(x).ddr === E.info(ram).ddr));
      } else if (c.label === 'Grafika' && cpu) {
        const min = 0; slot = 'gpu'; item = E.cheapest(pool.filter(x => x.c === 'gpu'), S.mode, x => E.info(x).score >= min);
      }
      if (item && slot) out[i] = { slot, item };
    });
    return out;
  }

  function partRow(k, x, altName, altSpec, empty, src) {
    const c = baseCat(k, x);
    const name = x ? (x.qty > 1 ? `${x.qty} × ${x.n}` : x.n) : altName;
    const spec = x ? E.spec(x) : altSpec;
    const used = x && E.info(x).used;
    const conf = src ? (src.conf === 'approx' ? '<span class="tag approx">Taxminiy</span>' : src.conf === 'manual' ? '<span class="tag man">Tanlandi</span>' : '') : '';
    return `<button class="part${empty ? ' empty' : ''}${x && x.c === 'ram' ? ' hasq' : ''}" data-k="${esc(k)}">
      <div class="pimg">${icon(c)}</div>
      <div class="pbody"><div class="pcat">${E.CAT_NAMES[c] || c}</div><div class="pname">${esc(name)}</div>${spec ? `<div class="pspec">${esc(spec)}</div>` : ''}${src && src.q && src.conf !== 'manual' ? `<div class="src">Mijozda: ${esc(src.q)}</div>` : ''}</div>
      <div class="pright">${x ? `${S.ip !== '0' ? `<div class="pprice">${fmtUsd(P(x))}</div>` : ''}<span class="tag">${BR_SHORT[x.b] || ''}</span>${used ? '<span class="tag used">Ishlatilgan</span>' : ''}${conf}` : (empty ? '<span class="tag">+</span>' : '')}</div>
    </button>`;
  }
  const MISS_NAMES = { hdd: 'HDD disk', other: 'Boshqa' };
  function missRow(m, i) {
    const canPick = !!E.CAT_NAMES[m.c];
    return `<button class="part empty" data-miss="${i}">
      <div class="pimg">${icon(E.CAT_NAMES[m.c] ? m.c : 'ssd')}</div>
      <div class="pbody"><div class="pcat">${E.CAT_NAMES[m.c] || MISS_NAMES[m.c] || 'Boshqa'}</div><div class="pname">${esc(m.q)}</div><div class="pspec">${canPick ? "Praysda yo'q — o'xshashini tanlash uchun bosing" : "Praysda yo'q — mavjudligini menejer aniqlaydi"}</div></div>
      <div class="pright"><span class="tag miss">Yo'q</span></div>
    </button>`;
  }

  /* ---------- Almashtirish oynasi ---------- */
  function openSheet(title, head, body) {
    $('#sheetTitle').textContent = title; $('#sheetHead').innerHTML = head || ''; $('#sheetBody').innerHTML = body;
    $('#sheet').classList.add('on'); $('#scrim').classList.add('on');
    $('#sheetBody').scrollTop = 0;
  }
  function closeSheet() { $('#sheet').classList.remove('on'); $('#scrim').classList.remove('on'); }
  $('#scrim').onclick = closeSheet; $('#sheetX').onclick = closeSheet;

  /* umumiy ro'yxat oynasi: list, joriy element, qo'shimcha "yo'q" variantlar, tanlanganda onPick(item|null) */
  function pickerSheet(title, list, cur, extra, onPick, query) {
    const curP = cur ? P(cur) : 0;
    const rowsHtml = (q) => {
      const ql = (q || '').toLowerCase();
      let html = '';
      for (const e of extra) if (!ql) html += `<button class="opt${e.cur ? ' cur' : ''}" data-none="1"><div class="on"><div class="nm">${esc(e.label)}</div></div><div class="pr"><div class="dl ${curP ? 'dn' : ''}">${curP ? '−' + fmtUsd(curP) : ''}</div></div></button>`;
      const shown = ql ? list.filter(x => ql.split(/\s+/).every(w => x.n.toLowerCase().includes(w))) : list;
      for (const x of shown.slice(0, 80)) {
        const d = P(x) - curP;
        const isCur = cur && (x.id === cur.id);
        html += `<button class="opt${isCur ? ' cur' : ''}" data-id="${esc(x.id)}">
          <div class="on"><div class="nm">${esc(x.qty > 1 ? x.qty + ' × ' + x.n : x.n)}</div><div class="sp">${esc([E.spec(x), BR_SHORT[x.b], E.info(x).used ? 'ishlatilgan' : ''].filter(Boolean).join(' · '))}</div></div>
          <div class="pr">${fmtUsd(P(x))}${cur ? `<div class="dl ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${isCur ? 'hozirgi' : (d > 0 ? '+' : d < 0 ? '−' : '') + (Math.abs(d) >= 0.05 ? fmtUsd(Math.abs(d)) : '')}</div>` : ''}</div></button>`;
      }
      return html || '<div class="empty-state">Mos variant topilmadi</div>';
    };
    const head = list.length > 8 ? `<input class="search" id="swapSearch" placeholder="Qidirish…" autocomplete="off">` : '';
    openSheet(title, head, (query ? `<div class="small" style="margin:0 0 10px">Mijozda: <b>${esc(query)}</b> — eng yaqinlari yuqorida</div>` : '') + rowsHtml(''));
    const bind = () => $('#sheetBody').querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const item = b.dataset.none ? null : list.find(x => x.id === b.dataset.id);
      closeSheet(); onPick(item);
    });
    bind();
    const s = $('#swapSearch'); if (s) s.oninput = () => { $('#sheetBody').innerHTML = rowsHtml(s.value); bind(); };
  }

  function openSwap(k) {
    if (!current) return;
    const opts = { mode: S.mode, branch: S.branch };
    const parts = current.parts, cur = parts[k];
    if (current.mode === 'spec') {
      const c = baseCat(k, cur);
      const q = current.src[k] && current.src[k].conf !== 'manual' ? current.src[k].q : '';
      const list = SPEC.rank(items, c, q, opts);
      pickerSheet(E.CAT_NAMES[c] || c, list, cur, [{ label: "Ro'yxatdan olib tashlash" }], item => {
        if (item === null) { delete parts[k]; delete current.src[k]; }
        else { parts[k] = item; current.src[k] = { q: (current.src[k] || {}).q || '', conf: 'manual' }; }
        render();
      }, q);
      return;
    }
    const { list } = E.swapOptions(items, parts, k, opts);
    const extra = [];
    if (k === 'gpu' && parts.cpu && E.info(parts.cpu).igpu) extra.push({ label: 'Videokartasiz (ichki grafika)', cur: !cur });
    if (k === 'monitor' || k === 'kbm') extra.push({ label: 'Kerak emas', cur: !cur });
    pickerSheet(E.CAT_NAMES[k], list, cur, extra, item => {
      const r = E.applySwap(items, parts, k, item, opts);
      current.parts = r.parts; current.notes = r.notes;
      render();
      if (r.notes.length) toast(r.notes[0]);
    });
  }
  function addPart(c, item, q) {
    let slot = c, n = 2;
    while (current.parts[slot]) slot = c + (n++);
    current.parts[slot] = item; current.src[slot] = { q: q || '', conf: 'manual' };
  }
  function openMissing(i) {
    const m = current.missing[i];
    if (!m) return;
    if (!E.CAT_NAMES[m.c]) {
      openSheet(MISS_NAMES[m.c] || 'Boshqa', '', `<div class="meta">«${esc(m.q)}» praysda topilmadi. Bu qism uchun narxni menejer aytadi.</div>
        <button class="btn2 mt" id="pickCat" style="width:100%">Toifani tanlab, praysdan qidirish</button>
        <button class="linkbtn" id="dropMiss">Ro'yxatdan olib tashlash</button>`);
      $('#pickCat').onclick = () => openAddCat(m.q, i);
      $('#dropMiss').onclick = () => { current.missing.splice(i, 1); closeSheet(); render(); };
      return;
    }
    const list = SPEC.rank(items, m.c, m.q, { mode: S.mode, branch: S.branch });
    pickerSheet(E.CAT_NAMES[m.c], list, null, [{ label: "Ro'yxatdan olib tashlash" }], item => {
      current.missing.splice(i, 1);
      if (item) addPart(m.c, item, m.q);
      render();
    }, m.q);
  }
  function openAddCat(q, missIdx) {
    q = typeof q === 'string' ? q : '';
    const body = E.ORDER.map(c => `<button class="opt" data-c="${c}"><div class="pimg" style="flex:0 0 40px;width:40px;height:40px">${icon(c, 22)}</div><div class="on"><div class="nm">${E.CAT_NAMES[c]}</div></div></button>`).join('');
    openSheet("Qaysi qism?", '', body);
    $('#sheetBody').querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const c = b.dataset.c;
      const list = SPEC.rank(items, c, q, { mode: S.mode, branch: S.branch });
      pickerSheet(E.CAT_NAMES[c], list, null, [], item => {
        if (!item) return;
        if (missIdx !== undefined) current.missing.splice(missIdx, 1);
        addPart(c, item, q); render();
      }, q);
    });
  }

  /* ---------- Matn ---------- */
  function buildText() {
    const { parts } = current;
    const isSpec = current.mode === 'spec';
    const mk = markup();
    const total = E.total(parts, S.mode) + mk;
    // ustamani qismlar narxiga ularning ulushiga qarab taqsimlash (jami mos kelishi uchun, butun dollarlarda)
    const add = {};
    if (mk && S.ip !== '0') {
      const ks = Object.keys(parts).filter(k => parts[k]);
      const sum = ks.reduce((a, k) => a + P(parts[k]), 0) || 1;
      let used = 0;
      ks.forEach(k => { add[k] = Math.floor(mk * P(parts[k]) / sum); used += add[k]; });
      const big = ks.slice().sort((a, b) => P(parts[b]) - P(parts[a]));
      let rest = Math.round((mk - used) * 100) / 100, i = 0;
      while (rest >= 1 && big.length) { add[big[i % big.length]] += 1; rest -= 1; i++; }
      if (rest > 0 && big.length) add[big[0]] = Math.round((add[big[0]] + rest) * 100) / 100;
    }
    const L = [];
    L.push(isSpec ? "🖥 XTECH COMPUTERS — siz so'ragan yig'ma" : "🖥 XTECH COMPUTERS — kompyuter yig'masi");
    if (!isSpec) L.push(`🎯 Maqsad: ${E.PURPOSES[current.purpose].label}`);
    L.push('');
    const keys = isSpec ? Object.keys(parts).sort((a, b) => ordIdx(baseCat(a, parts[a])) - ordIdx(baseCat(b, parts[b]))) : E.ORDER;
    for (const k of keys) {
      const x = parts[k];
      if (!x) {
        if (k === 'psu' && parts.case && E.info(parts.case).psu) L.push(`▫️ ${E.CAT_NAMES.psu}: korpus ichida (500W)`);
        if (k === 'gpu' && parts.cpu) L.push(`▫️ ${E.CAT_NAMES.gpu}: ichki grafika`);
        continue;
      }
      const name = x.qty > 1 ? `${x.qty} × ${x.n}` : x.n;
      L.push(`▪️ ${E.CAT_NAMES[baseCat(k, x)]}: ${name}` + (S.ip !== '0' ? ` — ${fmtUsd(P(x) + (add[k] || 0))}` : ''));
    }
    if (isSpec) for (const m of current.missing) L.push(`▫️ ${E.CAT_NAMES[m.c] || MISS_NAMES[m.c] || 'Boshqa'}: ${m.q} — mavjudligini aniqlab beramiz`);
    L.push('━━━━━━━━━━━━');
    L.push(`💰 Jami: ${fmtUsd(total)} (≈ ${fmtUzs(total * S.rate)})`);
    const pp = isSpec ? (parts.gpu ? 'game' : 'office') : current.purpose;
    if (parts.cpu) L.push(`⚡ ${capability(parts, pp)}`);
    if (parts.cpu) {
      const ck = E.checks(parts, pp);
      const need = E.psuNeed(parts.cpu, parts.gpu);
      if (ck.every(c => c.st === 'ok')) L.push(`✅ Barcha qismlar bir-biriga mos (iste'mol ~${need.load}W, blok pitaniya yetarli)`);
    }
    const fe = pp === 'game' && S.fps !== '0' ? FPS.estimate(parts) : null;
    if (fe) {
      L.push('');
      L.push(`🎮 O'yinlarda taxminiy FPS (${fe.label}):`);
      fe.rows.forEach(r => L.push(`${r.name} — ${r.text}`));
      L.push(fe.note);
    }
    L.push('');
    L.push("✅ Kafolat 6 oy · Toshkent bo'ylab Yandex, viloyatlarga BTS orqali yetkazib beramiz");
    for (const sh of SHOPS) { L.push(`📍 ${sh.addr}`); L.push(`📞 ${sh.tels.join(' · ')}`); }
    return L.join('\n');
  }
  async function copyText() {
    const t = buildText();
    try { await navigator.clipboard.writeText(t); toast('Nusxalandi — mijozga yuboring'); }
    catch (e) {
      openSheet('Matnni nusxalang', '', `<textarea class="copy" id="copyArea" readonly>${esc(t)}</textarea><div class="small">Matnni bosib turing va «Nusxalash»ni tanlang.</div>`);
      const a = $('#copyArea'); a.focus(); a.select();
    }
  }

  /* ---------- Xarakteristika rejimi ---------- */
  const specIn = $('#specText');
  specIn.value = store.get('specText', '');
  specIn.addEventListener('input', () => store.set('specText', specIn.value));
  function setImg(f) {
    imgFile = f || null;
    const pv = $('#imgPrev');
    if (pv._url) { URL.revokeObjectURL(pv._url); pv._url = null; }
    if (!imgFile) { pv.innerHTML = ''; return; }
    pv._url = URL.createObjectURL(imgFile);
    pv.innerHTML = `<div class="thumb"><img src="${pv._url}" alt=""><button aria-label="O'chirish">✕</button></div>`;
    pv.querySelector('button').onclick = () => setImg(null);
  }
  $('#imgIn').onchange = e => { const f = e.target.files[0]; if (f) setImg(f); e.target.value = ''; };
  specIn.addEventListener('paste', e => {
    const f = [...(e.clipboardData && e.clipboardData.files || [])].find(x => /^image\//.test(x.type));
    if (f && imgOk) { e.preventDefault(); setImg(f); toast("Rasm qo'shildi"); }
  });
  $('#clearSpec').onclick = () => { specIn.value = ''; store.set('specText', ''); setImg(null); specIn.focus(); };
  function updateImgUI() {
    $('#imgPick').classList.toggle('dis', !imgOk);
    $('#specHint').textContent = imgOk ? "Mijoz yozgan matnni qo'ying yoki skrinshot/rasm qo'shing." : sample
      ? "Mijoz yozgan matnni nusxalab qo'ying."
      : "Mijoz yozgan matnni nusxalab qo'ying. Rasmdan o'qish Claude ilovasi ichida ochilganda ishlaydi.";
  }
  updateImgUI();
  try {
    if (window.claude && claude.use) claude.use('sample').then(async s => {
      sample = s || null;
      if (sample) { const lim = await sample.limits().catch(() => null); imgOk = !!(lim && lim.images); }
      updateImgUI();
    }).catch(() => { });
  } catch (e) { }

  function showLoading(msg) {
    const el = $('#result'); el.hidden = false;
    el.innerHTML = `<div class="card"><div class="loading"><div class="spin"></div><div>${esc(msg)}</div></div></div>`;
    setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  }
  function setSpecResult(list, via, text) {
    const r = SPEC.matchList(items, list, { mode: S.mode, branch: S.branch });
    current = { mode: 'spec', parts: r.parts, src: r.src, missing: r.missing, list, via, text, budget: null, notes: [] };
    render();
  }
  let aiCtl = null;
  async function runSpec(forceAi) {
    const text = specIn.value.trim();
    if (!text && !imgFile) { toast("Matn yoki rasm qo'shing"); specIn.focus(); return; }
    const useAi = sample && (imgFile || forceAi);
    if (!useAi) {
      const list = SPEC.parseText(text);
      setSpecResult(list, 'local', text);
      setTimeout(() => $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      return;
    }
    showLoading(imgFile ? "Rasm o'qilmoqda… 10–40 soniya" : "AI tekshirmoqda…");
    $('#go').disabled = true;
    aiCtl = new AbortController();
    try {
      const prompt = SPEC.AI_PROMPT + (text ? `\n\nText from the seller/customer:\n"""\n${text.slice(0, 6000)}\n"""` : '\n\nThe components are in the attached image.');
      const opt = { signal: aiCtl.signal, modelTier: imgFile ? 'default' : 'quick' };
      if (imgFile) opt.images = [imgFile];
      const res = await sample.json(prompt, opt);
      const list = res && Array.isArray(res.items) ? res.items.filter(x => x && typeof x === 'object').map(x => ({ c: String(x.c || 'other'), q: String(x.q || ''), qty: x.qty })) : [];
      if (!list.length && text) { setSpecResult(SPEC.parseText(text), 'local', text); toast("AI hech narsa topmadi — matn bo'yicha ko'rsatildi"); }
      else setSpecResult(list, 'ai', text);
    } catch (e) {
      const code = e && e.code;
      const msg = code === 'not_granted' || code === 'sampling_disabled' ? "Claude'dan foydalanishga ruxsat berilmadi"
        : code === 'rate_limited' ? "Juda ko'p so'rov — birozdan keyin urinib ko'ring"
          : code === 'image_rejected' ? "Bu rasmni o'qib bo'lmadi — boshqa rasm tanlang"
            : code === 'cancelled' ? "To'xtatildi" : "Aniqlab bo'lmadi — qayta urinib ko'ring";
      if (code === 'not_granted' || code === 'sampling_disabled' || code === 'images_unavailable') { if (code !== 'images_unavailable') sample = null; imgOk = false; updateImgUI(); }
      if (text) { setSpecResult(SPEC.parseText(text), 'local', text); toast(msg); }
      else { const el = $('#result'); el.innerHTML = `<div class="card empty-state">${esc(msg)}</div>`; }
    } finally { $('#go').disabled = false; aiCtl = null; }
  }
  function rerun() {
    if (!current) return;
    if (current.mode === 'spec') setSpecResult(current.list, current.via, current.text);
    else run(true);
  }

  /* ---------- Sozlamalar ---------- */
  function counts(br) {
    const c = {}; items.filter(x => x.b === br).forEach(x => c[x.c] = (c[x.c] || 0) + 1);
    return c;
  }
  function metaLine(br) {
    const m = (prices.meta || {})[br] || {};
    const c = counts(br);
    const n = Object.values(c).reduce((a, b) => a + b, 0);
    const parts = ['cpu', 'gpu', 'mb', 'ram', 'ssd', 'psu', 'case', 'cooler', 'monitor'].map(k => `${E.CAT_NAMES[k]} ${c[k] || 0}`).join(' · ');
    return `<div class="meta"><b>${BR[br]}</b> — ${n} ta mahsulot · ${esc(m.date || '')}${m.src ? ' · ' + esc(m.src) : ''}<br>${parts}</div>`;
  }
  function openSettings() {
    const body = `
      <div class="set"><p class="label">Mavzu</p>
        <div class="themes" id="themeSeg">${THEMES.map(t => `<button class="th${S.theme === t.id ? ' on' : ''}" data-v="${t.id}"><i style="background:${t.sw}"></i>${t.name}</button>`).join('')}</div></div>
      <div class="set"><p class="label">Narx turi</p>
        <div class="seg" id="modeSeg"><button data-v="wholesale">Prays narxi</button><button data-v="retail">Yirik qismlarga +$5</button></div>
        <div class="small">Odatda "Prays narxi" tanlanadi va ustama asosiy ekranda qo'shiladi. "+$5" — protsessor, videokarta, ona plata, xotira, SSD va monitorning har biriga $5 qo'shadi.</div></div>
      <div class="set"><p class="label">Dollar kursi (so'm)</p>
        <input class="field" id="rateIn" inputmode="numeric" value="${S.rate}"></div>
      <div class="set"><p class="label">Yangi prays-list (xlsx)</p>
        <div class="seg" id="upBranch"><button data-v="auto" class="on">Avto</button><button data-v="M">Malika</button><button data-v="A">Abu Saxiy</button></div>
        <label class="upl mt"><input type="file" id="fileIn" accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel">Faylni tanlash</label>
        <div class="small">Filial fayl nomidan aniqlanadi (masalan «XTECH_Malika_B-19_Price…»). Narxi bo'sh mahsulot sotuvda yo'q deb hisoblanadi.</div>
        <div id="upStatus"></div></div>
      <div class="set"><p class="label">Hozirgi prays</p>${metaLine('M')}${metaLine('A')}
        <button class="linkbtn" id="resetBtn">Boshlang'ich narxlarga qaytarish</button></div>`;
    openSheet('Sozlamalar', '', body);
    $('#themeSeg').querySelectorAll('button').forEach(b => b.onclick = () => { S.theme = b.dataset.v; save(); applyTheme(); $('#themeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    const ms = $('#modeSeg');
    ms.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === S.mode);
      b.onclick = () => { S.mode = b.dataset.v; ms.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); save(); rerun(); };
    });
    $('#rateIn').oninput = e => { const v = parseFloat(e.target.value.replace(/\s/g, '')); if (v > 1000) { S.rate = v; save(); hint(); if (current) render(); } };
    let upBr = 'auto';
    $('#upBranch').querySelectorAll('button').forEach(b => b.onclick = () => { upBr = b.dataset.v; $('#upBranch').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#fileIn').onchange = e => { const f = e.target.files[0]; if (f) handleFile(f, upBr); e.target.value = ''; };
    $('#resetBtn').onclick = () => {
      prices = { items: SEED, meta: seedMeta }; items = E.withIds(SEED.map(x => ({ ...x })));
      try { localStorage.removeItem('xtech_prices'); } catch (e) { }
      toast("Boshlang'ich narxlar tiklandi"); closeSheet(); rerun(); renderFoot();
    };
  }
  $('#openSettings').onclick = openSettings;

  function loadXLSX() {
    if (window.XLSX) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = res; s.onerror = () => rej(new Error("Excel o'quvchi yuklanmadi — internetni tekshiring"));
      document.head.appendChild(s);
    });
  }
  async function handleFile(file, upBr) {
    const st = $('#upStatus');
    let br = upBr;
    if (br === 'auto') br = /malika/i.test(file.name) ? 'M' : /abu|saxiy|sahiy|сахий/i.test(file.name) ? 'A' : null;
    if (!br) { st.innerHTML = `<div class="note">Fayl nomidan filial aniqlanmadi. Yuqoridan «Malika» yoki «Abu Saxiy»ni tanlab, faylni qayta yuklang.</div>`; return; }
    st.innerHTML = `<div class="meta">O'qilmoqda…</div>`;
    try {
      await loadXLSX();
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const sheets = wb.SheetNames.map(n => ({ name: n, rows: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }) }));
      const { items: got } = E.parseSheets(sheets, br);
      const c = {}; got.forEach(x => c[x.c] = (c[x.c] || 0) + 1);
      if (got.length < 10 || !c.cpu || !c.mb) {
        st.innerHTML = `<div class="note">Fayldan yetarli mahsulot topilmadi (${got.length} ta). Prays formati o'zgargan bo'lishi mumkin — faylni menga yuboring, moslab beraman.</div>`;
        return;
      }
      const keep = prices.items.filter(x => x.b !== br);
      const today = new Date();
      const d = `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}.${today.getFullYear()}`;
      prices = { seed: SEED_DATE, items: keep.concat(got), meta: { ...(prices.meta || seedMeta), [br]: { date: d, src: file.name } } };
      items = E.withIds(prices.items.map(x => ({ ...x, id: undefined })));
      const saved = store.set('prices', prices);
      st.innerHTML = `<div class="meta"><b>${BR[br]} yangilandi:</b> ${got.length} ta mahsulot<br>${Object.entries(c).map(([k, v]) => `${E.CAT_NAMES[k]} ${v}`).join(' · ')}${saved ? '' : '<br>Diqqat: telefon xotirasiga saqlanmadi, sahifa yopilsa qayta yuklash kerak.'}</div>`;
      toast('Prays yangilandi');
      renderFoot();
      rerun();
    } catch (err) {
      st.innerHTML = `<div class="note">Xatolik: ${esc(err.message || err)}</div>`;
    }
  }

  function renderFoot() {
    const m = prices.meta || {};
    $('#foot').innerHTML = `Prays: Malika ${esc((m.M || {}).date || '—')} · Abu Saxiy ${esc((m.A || {}).date || '—')}<br>Narxlar va mavjudlikni menejer tasdiqlaydi`;
  }
  renderFoot();
  hint();
  setTab(S.tab === 'spec' ? 'spec' : 'budget');

  /* ---------- Kompyuterga (Windows/Mac) dastur sifatida o'rnatish ---------- */
  const APP_ICON = 'data:image/png;base64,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';
  (async () => {
    try {
      if (!(window.claude && claude.use)) return;
      const d = await claude.use('desktop');
      if (!d) return;
      if (d.app && d.app.dock) { d.app.dock.setIcon(APP_ICON).catch(() => { }); return; }
      if (d.install && (await d.install.state()) === 'available') {
        const b = $('#installBtn'); b.hidden = false;
        b.onclick = async () => {
          try {
            const r = await d.install.request();
            if (r === 'installed') { toast("O'rnatilmoqda — dastur alohida oynada ochiladi"); b.hidden = true; }
            else if (r === 'failed' || r === 'unavailable') toast("O'rnatib bo'lmadi");
          } catch (e) { toast("O'rnatib bo'lmadi"); }
        };
      }
    } catch (e) { }
  })();
})();
