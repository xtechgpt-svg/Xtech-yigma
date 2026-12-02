/* XTECH — tayyor xarakteristikani (matn yoki rasm) praysdan topish */
const SPEC = (() => {
  const E = ENGINE, info = E.info;

  const LABELS = [
    ['cpu', /процессор|проц([^а-я]|$)|protsessor|\bcpu\b|processor/],
    ['mb', /материн|мат\.?\s?плата|мать|ona\s?plata|motherboard|\bmb\b|\bmobo\b|плата/],
    ['ram', /озу|оператив|\bram\b|памят|xotira(?!\s?qurilma)|operativ/],
    ['gpu', /видео|видюх|\bgpu\b|video\s?karta|grafik|graphics|\bvga\b/],
    ['ssd', /\bssd\b|nvme|накопит|\bdisk\b|диск|ssd|\bm\.2\b|xotira qurilma/],
    ['hdd', /\bhdd\b|жестк|винчестер/],
    ['psu', /блок\s?пит|(^|[^а-я])бп([^а-я]|$)|\bpsu\b|power|pitaniya|quvvat/],
    ['case', /корпус|\bcase\b|keys|korpus/],
    ['cooler', /кулер|cooler|kuler|охлажд|sovut|водян|vodyanka/],
    ['monitor', /монитор|monitor|ekran/],
    ['kbm', /клавиат|klaviatura|мыш|sichqoncha|mouse|keyboard/]
  ];
  const labelCat = s => { const t = s.toLowerCase(); for (const [c, re] of LABELS) if (re.test(t)) return c; return null; };

  /* ---- Matnni bo'laklash ---- */
  function splitSpec(text) {
    let lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 1 && (lines[0].match(/,/g) || []).length >= 2) lines = lines[0].split(/\s*,\s*/);
    const segs = [];
    for (let line of lines) {
      line = line.replace(/^[\s\-–—•*·▪▫◾◽➤►✓✔✅🔹🔸🔻⚡💻🖥️]+/u, '').replace(/^\d{1,2}[.)]\s+/, '').trim();
      if (!line) continue;
      const slashes = (line.match(/\//g) || []).length;
      let parts = [line];
      if (/\s[|;+]\s|\s\+\s|[|;]/.test(line)) parts = line.split(/\s*[|;]\s*|\s\+\s/);
      else if (slashes >= 2 && !/mb\/s|гб\/с|мб\/с/i.test(line)) parts = line.split(/\s*\/\s*/);
      for (const p of parts) if (p.trim()) segs.push(p.trim());
    }
    return segs;
  }

  function guessCat(q) {
    const s = q.toLowerCase();
    let c = E.classifyName(s);
    if (c) return c;
    if (/\b(10[5-8]0|16[56]0|20[6-8]0|30[5-9]0|40[5-9]0|50[5-9]0)\s?(ti|super|s)?\b/.test(s) && !/ddr|ssd|nvme/.test(s)) return 'gpu';
    if (/\bhdd\b|жестк/.test(s)) return 'hdd';
    if (/\b\d{3,4}\s?(w|вт|watt)\b/.test(s)) return 'psu';
    const gb = s.match(/\b(\d{1,4})\s?(gb|гб|tb|тб)\b/);
    if (gb) {
      if (/ssd|nvme|m\.2|sata|накоп|disk|диск/.test(s)) return 'ssd';
      if (/ddr|ram|озу|памят|xotira/.test(s)) return 'ram';
      const v = +gb[1] * (/t/.test(gb[2]) ? 1000 : 1);
      return v <= 64 ? 'ram' : 'ssd';
    }
    if (/\bssd\b|nvme/.test(s)) return 'ssd';
    return null;
  }

  /* Matndan qismlar ro'yxati: [{c, q, qty, raw}] */
  function parseText(text) {
    const out = [];
    for (const seg of splitSpec(text)) {
      let c = null, q = seg;
      const m = seg.match(/^([^\d:]{2,28}?)\s*(?::|\s[-–—]\s|[-–—]\s)\s*(.+)$/);
      if (m && labelCat(m[1])) { c = labelCat(m[1]); q = m[2].trim(); }
      if (!c) {
        const m2 = seg.match(/^([a-zа-яё'ʻ‘’.\s]{2,25}?)\s+(?=\S*\d)(.+)$/i);
        if (m2 && labelCat(m2[1])) { c = labelCat(m2[1]); q = m2[2].trim(); }
      }
      if (!c) c = guessCat(q);
      if (!c) {
        // "Protsessor i5 12400" kabi yorliq va qiymat bir qatorda
        const lc = labelCat(seg);
        if (lc && /\d/.test(seg)) { c = lc; q = seg; }
      }
      if (!c) { if (/\d/.test(seg) && seg.length < 80 && !/(цена|narx|price|сум|so'm|\$|итого|jami)/i.test(seg)) out.push({ c: 'other', q: seg, qty: 1, raw: seg }); continue; }
      let qty = 1;
      const qm = q.match(/^(\d)\s*(?:x|х|×|\*|шт|ta|dona)\s+(?=\D)/i);
      if (qm) { qty = +qm[1]; q = q.slice(qm[0].length); }
      out.push({ c, q: q.trim(), qty, raw: seg });
    }
    return out;
  }

  /* ---- Moslik ballari ---- */
  const STOP = new Set(['intel', 'core', 'amd', 'processor', 'процессор', 'oem', 'box', 'tray', 'ghz', 'cores', 'threads', 'cooler', 'nvidia', 'geforce', 'радеон', 'видеокарта', 'graphics', 'card', 'the', 'and', 'с', 'и', 'для', 'gaming', 'игровой', 'pc', 'lga', 'socket', 'wifi', 'ram', 'озу', 'память', 'memory', 'ssd', 'disk', 'диск', 'mhz', 'mb', 'black', 'white', 'bk', 'wh', 'rgb', 'argb', 'led', 'fan', 'sm', 'см', 'x', 'х']);
  function tokens(s) {
    s = s.toLowerCase().replace(/ё/g, 'е').replace(/supper/g, 'super')
      .replace(/(\d)\s*(gb|гб)\b/g, '$1gb').replace(/(\d)\s*(tb|тб)\b/g, '$1tb')
      .replace(/(\d)\s*(w|вт)\b/g, '$1w').replace(/(\d)\s*(hz|гц)\b/g, '$1hz')
      .replace(/(\d)\s*(mhz|мгц)\b/g, '$1')
      .replace(/super/g, ' super ').replace(/\bti\b|(?<=\d)ti\b/g, ' ti ')
      .replace(/([a-zа-я])(\d)/g, '$1 $2').replace(/(\d)([a-zа-я])/g, '$1 $2')
      .replace(/(\d) (gb|tb|w|hz)\b/g, '$1$2')
      .replace(/[^a-zа-я0-9.\s]/g, ' ');
    return s.split(/\s+/).filter(t => t && !STOP.has(t) && t !== '.');
  }
  const SUFFIX = new Set(['f', 'k', 'kf', 't', 'ti', 'super', 'xt', 'x', 'd', 'g', 's', 'oc']);
  function score(q, item) {
    const qt = tokens(q), it = new Set(tokens(item.n));
    if (!qt.length) return 0;
    let tot = 0, got = 0;
    for (const t of qt) {
      const w = /\d/.test(t) ? (t.replace(/\D/g, '').length >= 3 ? 3 : 1.5) : (t.length <= 2 || SUFFIX.has(t) ? 1.2 : 1);
      tot += w;
      if (it.has(t)) got += w;
    }
    let s = got / tot;
    // asosiy model raqami (masalan 14400, 3060, b760) mos kelishi shart
    const main = qt.filter(t => /^\d{3,5}$/.test(t)).sort((a, b) => b.length - a.length)[0];
    if (main && !it.has(main)) s = Math.min(s, 0.4);
    // praysdagi nomda bor, so'rovda yo'q qo'shimchalar (F, Ti, Super...) — biroz jarima
    const qs = new Set(qt);
    if (item.c === 'cpu' || item.c === 'gpu') for (const t of it) if (SUFFIX.has(t) && !qs.has(t)) s -= 0.06;
    return s;
  }

  function pick(scored, mode, prefer) {
    scored.sort((a, b) => b.s - a.s || E.price(a.x, mode) - E.price(b.x, mode));
    if (!scored.length) return null;
    const top = scored[0].s;
    let ties = scored.filter(r => r.s >= top - 0.03);
    if (prefer) { const pf = ties.filter(r => prefer(r.x)); if (pf.length) ties = pf; }
    ties.sort((a, b) => E.price(a.x, mode) - E.price(b.x, mode));
    return { best: ties[0], ranked: scored };
  }

  /* RAM: hajm, DDR turi, planka soni bo'yicha */
  function matchRam(q, qty, pool, mode, prefer) {
    const s = q.toLowerCase();
    const ddr = (s.match(/ddr\s?([2345])/) || [])[1];
    let sticks = 0, per = null, total = null, m;
    if ((m = s.match(/(\d)\s*[x×х\*]\s*(\d{1,2})\s*(gb|гб)?/))) { sticks = +m[1]; per = +m[2]; }
    else if ((m = s.match(/(\d{1,2})\s*(gb|гб)\s*[x×х\*]\s*(\d)\b/))) { per = +m[1]; sticks = +m[3]; }
    else if ((m = s.match(/(\d{1,3})\s*(gb|гб)?/))) {
      per = +m[1];
      const c = s.match(/(\d)\s*(ta|dona|шт|pcs|planka|плашк)/);
      sticks = c ? +c[1] : (qty > 1 ? qty : 0);
    }
    if (!per) return null;
    total = per * (sticks || 1);
    const opts = E.ramOptions(pool, 4);
    const ok = (x, strictSticks) => {
      const i = info(x);
      if (ddr && +ddr !== i.ddr) return false;
      if (i.gb !== total) return false;
      if (strictSticks && sticks && i.sticks !== sticks) return false;
      return true;
    };
    let cand = opts.filter(x => ok(x, true));
    if (!cand.length) cand = opts.filter(x => ok(x, false));
    const bt = tokens(q).filter(t => !/\d/.test(t) && t.length > 2 && t !== 'ddr' && !['ta', 'dona', 'planka'].includes(t));
    const scored = cand.map(x => {
      const i = info(x);
      let sc = 0.75 + (sticks && i.sticks === sticks ? 0.1 : 0) + (ddr ? 0.05 : 0);
      if (!ddr && i.ddr === 3) sc -= 0.06;            // aniqlanmagan bo'lsa, eski DDR3 dan qochamiz
      if (!sticks && i.sticks > 2) sc -= 0.06;
      if (bt.some(t => x.n.toLowerCase().includes(t))) sc += 0.1;
      if (i.speed && s.includes(String(i.speed))) sc += 0.05;
      return { x, s: Math.min(sc, 1) };
    });
    return pick(scored, mode, prefer);
  }
  /* SSD: hajmi (±10%), NVMe/SATA */
  function matchSsd(q, pool, mode) {
    const s = q.toLowerCase();
    const tb = s.match(/(\d+(?:[.,]\d)?)\s*(tb|тб)/), gb = s.match(/(\d{3,4})\s*(gb|гб)?/);
    const want = tb ? parseFloat(tb[1].replace(',', '.')) * 1000 : gb ? +gb[1] : null;
    if (!want) return null;
    const nv = /nvme|m\.2/.test(s) ? true : /sata|2\.5/.test(s) ? false : null;
    const scored = pool.filter(x => x.c === 'ssd').map(x => {
      const i = info(x);
      if (Math.abs(i.gb - want) / want > 0.12) return null;
      let sc = 0.75;
      if (nv !== null) { if (i.nvme !== nv) sc -= 0.15; else sc += 0.05; }
      const t = score(q, x); sc += t > 0.5 ? 0.15 : 0;
      if (i.used) sc -= 0.05;
      return { x, s: Math.min(sc, 1) };
    }).filter(Boolean);
    return pick(scored, mode);
  }
  /* Blok pitaniya: quvvat bo'yicha */
  function matchPsu(q, pool, mode) {
    const w = +((q.toLowerCase().match(/(\d{3,4})\s*(w|вт|watt)?/) || [])[1] || 0);
    if (!w) return null;
    const scored = pool.filter(x => x.c === 'psu' && info(x).w >= w).map(x => {
      const i = info(x);
      let sc = i.w === w ? 0.8 : 0.62;
      if (/gold/i.test(q) && i.q >= 3) sc += 0.05;
      if (/80/.test(q) && i.q >= 2) sc += 0.03;
      const t = score(q, x); if (t > 0.6) sc += 0.15;
      return { x, s: Math.min(sc, 1) };
    });
    return pick(scored, mode);
  }

  function matchOne(c, q, qty, pool, mode, ctx) {
    ctx = ctx || {};
    let prefer = null;
    if (c === 'mb') prefer = x => (!ctx.socket || info(x).socket === ctx.socket) && (!ctx.ddr || info(x).ddr === ctx.ddr);
    if (c === 'ram') prefer = x => !ctx.ddr || info(x).ddr === ctx.ddr;
    let r = null;
    if (c === 'ram') r = matchRam(q, qty, pool, mode, prefer);
    else if (c === 'ssd') r = matchSsd(q, pool, mode);
    else if (c === 'psu') r = matchPsu(q, pool, mode);
    if (r && !r.best) r = null;
    if (!r) r = pick(pool.filter(x => x.c === c).map(x => ({ x, s: score(q, x) })), mode, prefer);
    if (!r || !r.best) return { conf: 'none' };
    const s = r.best.s;
    return { item: s >= 0.5 ? r.best.x : null, conf: s >= 0.8 ? 'exact' : s >= 0.5 ? 'approx' : 'none', s };
  }

  /* Ro'yxatni praysdan topish */
  function matchList(allItems, list, opts) {
    const { mode = 'retail', branch = 'all' } = opts || {};
    const pool = allItems.filter(x => x.p > 0 && (branch === 'all' || x.b === branch));
    const parts = {}, src = {}, missing = [];
    const ctx = {};
    const pri = r => { const c = String(r.c || '').toLowerCase(); return c === 'cpu' ? 0 : c === 'ram' && /ddr\s?\d/i.test(r.q || '') ? 1 : c === 'mb' ? 2 : 3; };
    const ordered = list.map((r, i) => ({ r, i })).sort((a, b) => pri(a.r) - pri(b.r) || a.i - b.i).map(o => o.r);
    for (const row of ordered) {
      const c = String(row.c || 'other').toLowerCase();
      const q = String(row.q || '').trim();
      const qty = Math.max(1, Math.min(8, parseInt(row.qty, 10) || 1));
      if (!q) continue;
      let cc = c;
      if (!E.CAT_NAMES[cc] && cc !== 'hdd') {
        // toifa noma'lum: har bir toifada eng yaxshi mosini qidirish
        let bestC = null, bestS = 0;
        for (const k of E.ORDER) for (const x of pool) if (x.c === k) { const sc = score(q, x); if (sc > bestS) { bestS = sc; bestC = k; } }
        if (bestS >= 0.8) cc = bestC;
      }
      if (!E.CAT_NAMES[cc]) { missing.push({ c, q, qty }); continue; }
      const m = matchOne(cc, q, qty, pool, mode, ctx);
      if (!m.item) { missing.push({ c: cc, q, qty }); continue; }
      if (cc === 'cpu' && !ctx.socket) ctx.socket = info(m.item).socket;
      if (cc === 'mb' && !ctx.mbDone) { ctx.ddr = info(m.item).ddr; ctx.mbDone = true; }
      if (cc === 'ram' && !ctx.ddr && /ddr\s?\d/i.test(q)) ctx.ddr = info(m.item).ddr;
      let slot = cc, n = 2;
      while (parts[slot]) slot = cc + (n++);
      let item = m.item;
      if (qty > 1 && cc !== 'ram' && !(item.qty > 1)) {
        item = Object.assign(Object.create(Object.getPrototypeOf(item)), item, { qty, id: item.id + 'x' + qty });
        Object.defineProperty(item, '_i', { value: info(m.item), enumerable: false, writable: true });
      }
      parts[slot] = item;
      src[slot] = { q, conf: m.conf };
    }
    return { parts, src, missing };
  }

  /* Kategoriya bo'yicha so'rovga eng yaqin variantlar */
  function rank(allItems, c, q, opts) {
    const { mode = 'retail', branch = 'all' } = opts || {};
    const pool = allItems.filter(x => x.p > 0 && (branch === 'all' || x.b === branch));
    const list = c === 'ram' ? E.ramOptions(pool) : pool.filter(x => x.c === c);
    if (!q) return list.sort((a, b) => E.price(a, mode) - E.price(b, mode));
    const scored = list.map(x => ({ x, s: score(q, x) }));
    const best = Math.max(0, ...scored.map(r => r.s));
    if ((c === 'cpu' || c === 'gpu') && best < 0.5) {
      // praysda yo'q model: kuchi bo'yicha eng yaqinlarini yuqoriga chiqarish
      const fake = { c, n: (c === 'gpu' && !/rtx|gtx|rx|gt\s/i.test(q) ? 'rtx ' : '') + q, p: 0 };
      const target = info(fake).score;
      if (target) return scored.sort((a, b) => Math.abs(info(a.x).score - target) - Math.abs(info(b.x).score - target) || E.price(a.x, mode) - E.price(b.x, mode)).map(r => r.x);
    }
    return scored.sort((a, b) => b.s - a.s || E.price(a.x, mode) - E.price(b.x, mode)).map(r => r.x);
  }

  /* Moslik tekshiruvi */
  function compatNotes(parts) {
    const n = [];
    const cpu = parts.cpu, mb = parts.mb, ram = parts.ram, gpu = parts.gpu, psu = parts.psu, cooler = parts.cooler;
    const sock = s => s ? (String(s).startsWith('AM') ? s : 'LGA' + s) : '?';
    if (cpu && mb && info(cpu).socket && info(mb).socket && info(cpu).socket !== info(mb).socket)
      n.push(`Mos emas: protsessor ${sock(info(cpu).socket)}, ona plata ${sock(info(mb).socket)}`);
    if (mb && ram && info(mb).ddr && info(mb).ddr !== info(ram).ddr)
      n.push(`Mos emas: ona plata DDR${info(mb).ddr}, xotira DDR${info(ram).ddr}`);
    if (cpu && !gpu && !info(cpu).igpu) n.push("Protsessorda ichki grafika yo'q — videokarta kerak");
    if (cpu && psu) { const need = E.psuNeed(cpu, gpu); if (info(psu).w < need.w - 50) n.push(`Blok pitaniya kuchsiz bo'lishi mumkin: ${info(psu).w}W, tavsiya ~${need.w}W`); }
    if (cpu && mb && !E.mbOk(mb, cpu)) n.push('Bu kuchli protsessor uchun ona plata zaif');
    if (cpu && cooler && info(cooler).tier < E.coolerNeed(cpu)) n.push('Kuler bu protsessor uchun kuchsiz');
    return n;
  }

  const AI_PROMPT = `You read a computer build specification for a computer shop in Uzbekistan. The input may be in Uzbek, Russian or English, and may be a pasted message or a photo/screenshot (of a price tag, a chat, a listing, a sticker or a parts box).

Extract every PC component you can see. Reply with ONLY this JSON:
{"items":[{"c":"cpu","q":"Intel Core i5-14400F","qty":1}]}

Rules:
- "c" is one of: cpu, mb, ram, gpu, ssd, hdd, psu, case, cooler, monitor, kbm (keyboard/mouse set), other.
- "q" is the model, written in a standard full form so it can be searched in a price list: "R5 5600" -> "AMD Ryzen 5 5600"; "1660s" -> "GTX 1660 Super"; "i5 12400f" -> "Intel Core i5-12400F"; "B760M" stays "B760M". Keep the brand if given.
- RAM: write the type, total size and sticks, e.g. "DDR4 16GB (2x8GB) 3200". SSD: size and type, e.g. "NVMe 512GB". PSU: watts, e.g. "650W 80 Plus". Monitor: size and Hz.
- "qty" is how many of that exact item (normally 1).
- Skip prices, phone numbers, shop names, warranty text. Do not invent parts that are not shown.
- If there are no components at all, reply {"items":[]}.`;

  return { parseText, matchList, rank, compatNotes, score, tokens, AI_PROMPT };
})();
if (typeof module !== 'undefined') module.exports = SPEC;
