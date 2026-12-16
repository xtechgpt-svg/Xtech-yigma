/* XTECH yig'ma kalkulyatori — hisoblash yadrosi (DOM'siz) */
const ENGINE = (() => {
  const BIG = new Set(['cpu', 'gpu', 'mb', 'ram', 'ssd', 'monitor']);
  const CAT_NAMES = {
    cpu: 'Protsessor', mb: 'Ona plata', ram: 'Operativ xotira', gpu: 'Videokarta',
    ssd: 'SSD disk', psu: 'Blok pitaniya', case: 'Korpus', cooler: 'Kuler',
    monitor: 'Monitor', kbm: 'Klaviatura + sichqoncha'
  };
  const ORDER = ['cpu', 'mb', 'ram', 'gpu', 'ssd', 'psu', 'cooler', 'case', 'monitor', 'kbm'];

  /* ---------- Nomlardan xususiyatlarni ajratish ---------- */
  const CPU_SCORE = {
    '2100': 5, '2400': 8, '2600': 10, '3470': 9, '3770': 12, '4460': 11, '4790': 15,
    '6100': 18, '6400': 22, '6500': 23, '7400': 24, '7500': 25, '8100': 26, '8400': 34, '9100': 27, '9400': 36,
    '10100': 30, '10105': 31, '10400': 40, '10500': 41, '10700': 55, '11400': 48, '11500': 50, '11700': 62,
    '12100': 45, '12300': 47, '13100': 47, '14100': 48, '12400': 60, '12500': 63, '12600': 68,
    '13400': 70, '13490': 71, '13500': 76, '13600': 90, '14400': 72, '14500': 80, '14600': 95,
    '12700': 88, '13700': 102, '14700': 108, '12900': 105, '13900': 118, '14900': 125
  };
  const AMD_SCORE = {
    '3200g': 18, '3400g': 24, '4500': 42, '4600g': 44, '5500': 55, '5600': 62, '5600x': 64, '5600g': 50,
    '5700g': 58, '5700x': 70, '5800x': 74, '5700x3d': 82, '5800x3d': 86, '5900x': 90, '5950x': 98,
    '7500f': 75, '7600': 78, '7600x': 80, '7700': 88, '7700x': 90, '7800x3d': 110, '7900x': 108, '7950x': 120,
    '8400f': 66, '8500g': 58, '8600g': 68, '8700g': 78, '9600': 86, '9600x': 88, '9700x': 95, '9800x3d': 125, '9850x3d': 128,
    '9900x': 118, '9950x': 132
  };
  const GPU_TABLE = [
    [/5090/, 210, 575, 1000], [/5080/, 145, 360, 850], [/5070\s*ti/, 125, 300, 750], [/5070/, 100, 250, 650], [/5060\s*ti/, 82, 180, 600],
    [/5060/, 72, 145, 550], [/5050/, 58, 130, 550], [/4090/, 175, 450, 850], [/4080/, 135, 320, 750], [/4070\s*ti/, 115, 285, 700],
    [/4070\s*super/, 105, 220, 650], [/4070/, 92, 200, 650], [/4060\s*ti/, 72, 165, 550], [/4060/, 62, 115, 550], [/3090/, 115, 350, 750],
    [/3080/, 100, 320, 750], [/3070\s*ti/, 82, 290, 750], [/3070/, 78, 220, 650], [/3060\s*ti/, 64, 200, 600], [/3060/, 52, 170, 550],
    [/3050/, 36, 130, 550], [/2080/, 70, 225, 650], [/2070\s*super/, 62, 215, 650], [/2070/, 54, 175, 550], [/2060\s*super/, 52, 175, 550],
    [/2060/, 44, 160, 500], [/1660\s*(super|ti)/, 36, 125, 450], [/1660/, 32, 120, 450], [/1650/, 24, 75, 300], [/1050\s*ti/, 17, 75, 300],
    [/1050/, 14, 75, 300], [/1030/, 8, 30, 300], [/gt\s*730/, 5, 40, 300], [/gt\s*710/, 3, 20, 300], [/gt\s*210/, 1, 30, 300],
    [/9070\s*xt/, 128, 304, 750], [/9070/, 112, 220, 650], [/9060\s*xt/, 80, 160, 550], [/7900/, 140, 315, 800], [/7800\s*xt/, 98, 263, 700],
    [/7700\s*xt/, 85, 245, 700], [/7600/, 58, 165, 550], [/6750/, 64, 250, 650], [/6700/, 62, 220, 650], [/6650/, 52, 180, 500],
    [/6600/, 48, 132, 500], [/6500/, 22, 107, 400], [/rx\s*5700/, 46, 180, 600], [/rx\s*590/, 30, 225, 500], [/rx\s*580/, 28, 185, 500],
    [/rx\s*570/, 24, 150, 450], [/rx\s*560/, 14, 80, 400], [/rx\s*550/, 10, 50, 400], [/arc\s*b580/, 70, 190, 550], [/arc\s*a770/, 60, 225, 650],
    [/arc\s*a750/, 55, 225, 600], [/arc\s*a380/, 18, 75, 500]
  ];
  const CHIPSET = /\b([abhqzx])(\d{2,3})(m)?\b|\b([abhqzx])(\d{3})(m)?[-\s]/i;

  function chipsetInfo(s) {
    const m = s.match(/\b([abhqzx])(\d{2,3})(m?)(?=[\s\-]|$)/i) || s.match(/\b([abhqzx])(\d{2,3})(m?)/i);
    if (!m) return null;
    const L = m[1].toLowerCase(), num = +m[2];
    const key = L + num;
    let socket = null, ddr = null;
    if (key === 'h61') { socket = '1155'; ddr = 3; }
    else if (['h81', 'b85', 'h97', 'z97'].includes(key)) { socket = '1150'; ddr = 3; }
    else if (['h110', 'b250', 'h310', 'b360', 'b365', 'z390', 'z370'].includes(key)) { socket = '1151'; ddr = 4; }
    else if (['h410', 'h470', 'b460', 'h510', 'h511', 'b560', 'z490', 'z590'].includes(key)) { socket = '1200'; ddr = 4; }
    else if (['h610', 'b660', 'h670', 'z690', 'b760', 'z790', 'h770'].includes(key)) { socket = '1700'; ddr = 4; }
    else if (['h810', 'b860', 'z890'].includes(key)) { socket = '1851'; ddr = 5; }
    else if (['a320', 'b350', 'b450', 'x470', 'a520', 'b550', 'x570'].includes(key)) { socket = 'AM4'; ddr = 4; }
    else if (['a620', 'b650', 'x670', 'b840', 'b850', 'x870'].includes(key)) { socket = 'AM5'; ddr = 5; }
    if (!socket) return null;
    return { socket, ddr, matx: !!m[3] };
  }

  function info(it) {
    if (it._i) return it._i;
    const s = it.n.toLowerCase().replace(/ё/g, 'е').replace(/supper/g, 'super');
    const used = /ishlatilgan|pull ?out|\bref\b|б\/у|\bused\b/.test(s);
    let I = { used };
    if (it.c === 'cpu') {
      let m, socket = null, igpu = true, score = 40, watt = 0;
      const wm = s.match(/(\d{2,3})\s*w\b/); if (wm) watt = +wm[1];
      if (/ryzen/.test(s)) {
        m = s.match(/ryzen\s*\d?\s*(\d{4})\s*(x3d|xt|x|gt|ge|g|f)?/);
        const model = m ? +m[1] : 5600, suf = m && m[2] ? m[2] : '';
        socket = model >= 7000 && model !== 8000 ? 'AM5' : 'AM4';
        if (model >= 8000 && model < 9000) socket = 'AM5';
        igpu = model >= 7000 ? !/f/.test(suf) : /g/.test(suf);
        score = AMD_SCORE[model + suf] || AMD_SCORE[String(model)] || 50;
        if (!watt) watt = suf.includes('x3d') ? 120 : (suf === 'x' ? 105 : 65);
        if (suf.includes('x3d')) I.x3d = true;
      } else if (/ultra/.test(s)) {
        m = s.match(/ultra\s*([579])\s*(\d{3})\s*([a-z]*)/);
        socket = '1851'; const suf = m ? m[3] : '';
        igpu = !/f/.test(suf);
        const t = m ? +m[1] : 5; score = { 5: 90, 7: 115, 9: 130 }[t] || 90;
        if (!watt) watt = /k/.test(suf) ? 159 : 65;
      } else if ((m = s.match(/i([3579])[\s\-]*(\d{4,5})\s*([a-z]{0,2})/))) {
        const num = m[2], suf = m[3] || '';
        const gen = num.length === 5 ? +num.slice(0, 2) : +num[0];
        socket = gen <= 3 ? '1155' : gen <= 5 ? '1150' : gen <= 9 ? '1151' : gen <= 11 ? '1200' : '1700';
        igpu = !/f/.test(suf);
        score = CPU_SCORE[num] || ({ 3: 0.65, 5: 1, 7: 1.4, 9: 1.7 }[m[1]] * ({ 10: 40, 11: 48, 12: 60, 13: 70, 14: 72 }[gen] || 12));
        if (/t/.test(suf)) score *= 0.82;
        if (/k/.test(suf)) score *= 1.07;
        if (!watt) {
          const tier = (gen >= 10 && +num.slice(-3) < 400) ? 3 : +m[1];
          if (/t/.test(suf)) watt = 35;
          else if (gen >= 12) watt = tier === 3 ? 89 : tier === 5 ? (/k/.test(suf) ? 181 : (gen === 12 && +num < 12500 ? 117 : 148)) : tier === 7 ? (/k/.test(suf) ? 253 : 219) : 253;
          else watt = /k/.test(suf) ? 125 : 65;
        }
      } else if ((m = s.match(/(pentium|celeron)\s*(gold)?\s*g?(\d{3,4})/))) {
        const num = +m[3];
        socket = num < 1000 ? '1155' : num < 4000 ? '1150' : num < 6000 ? '1151' : num < 7000 ? '1200' : '1700';
        score = num < 1000 ? 3 : num < 6000 ? 8 : num < 7000 ? 15 : 20;
        if (!watt) watt = 58;
      }
      I = { ...I, socket, igpu, score: Math.round(score), watt: watt || 65 };
    } else if (it.c === 'gpu') {
      let score = 20, watt = 120, rec = 450;
      for (const [re, sc, w, r] of GPU_TABLE) if (re.test(s)) { score = sc; watt = w; rec = r; break; }
      const vram = (s.match(/(\d{1,2})\s*gb/) || [])[1];
      I = { ...I, score, watt, rec, vram: vram ? +vram : null };
    } else if (it.c === 'mb') {
      const ci = chipsetInfo(s) || {};
      let ddr = ci.ddr || null;
      const dm = s.match(/ddr\s*([345])/); if (dm) ddr = +dm[1];
      let socket = ci.socket || null;
      if (!socket) {
        if (/amd?5/.test(s)) socket = 'AM5'; else if (/amd?4/.test(s)) socket = 'AM4';
        else if (/1700/.test(s)) socket = '1700'; else if (/1200/.test(s)) socket = '1200';
        else if (/1851/.test(s)) socket = '1851';
      }
      const matx = ci.matx || /oem|esonic|m-atx|matx|mini|\bm\.2\b.*nvme|\d{3}m\b|\d{3}\s?m[\s-]/.test(s);
      I = { ...I, socket, ddr, atx: !matx };
    } else if (it.c === 'ram') {
      const dm = s.match(/ddr\s*([2345])/);
      const kit = s.match(/\(\s*(\d)\s*[x\*×]\s*(\d+)/);
      const gm = s.match(/(\d+)\s*gb/) || s.match(/ddr\s*\d\s+(\d{1,2})\s*\/\s*\d{4}/);
      const gb = kit ? +kit[1] * +kit[2] : gm ? +gm[1] : 8;
      const sp = s.match(/(\d{4})\s*(mhz)?/);
      I = { ...I, ddr: dm ? +dm[1] : 4, gb, sticks: kit ? +kit[1] : 1, speed: sp ? +sp[1] : 0 };
    } else if (it.c === 'ssd') {
      const tb = s.match(/(\d+)\s*tb/), gbm = s.match(/(\d+)\s*gb/);
      const gb = tb ? +tb[1] * 1000 : gbm ? +gbm[1] : 256;
      const sp = s.match(/(\d{4})\s*mb\/s/);
      I = { ...I, gb, nvme: /nvme|m\.2/.test(s), speed: sp ? +sp[1] : (/nvme/.test(s) ? 2500 : 500) };
    } else if (it.c === 'psu') {
      let wm = s.match(/(\d{3,4})\s*w/);
      if (!wm) { const nums = (s.match(/\d{3,4}/g) || []).map(Number).filter(v => v >= 300 && v <= 1600); if (nums.length) wm = [0, nums[0]]; }
      const q = /gold|platinum|titanium/.test(s) ? 3 : /80\s*\+|80\s*plus|bronze/.test(s) ? 2 : /^xtech|noname|oem/.test(s) ? 0 : 1;
      I = { ...I, w: wm ? +wm[1] : 450, q };
    } else if (it.c === 'case') {
      I = { ...I, psu: /\d{3}\s*w/.test(s), mini: /mini/.test(s) };
    } else if (it.c === 'cooler') {
      const liquid = /suyuq|vodyan|vadinoy|водян|liqu|\baio\b|(240|280|360)\b/.test(s);
      const p = it.p;
      const tier = liquid ? (/360|280/.test(s) ? 5 : 4) : p < 5 ? 1 : p < 8 ? 2 : p < 20 ? 3 : p < 40 ? 3.5 : 4.5;
      I = { ...I, liquid, tier };
    } else if (it.c === 'monitor') {
      const hz = +((s.match(/(\d{2,3})\s*hz/) || [])[1] || 60);
      const im = s.match(/(\d{2}(?:\.\d)?)\s*["”'']/) || s.match(/\bm(2[2-9]|3[0-4])/) || s.match(/\b(2[2-9]|3[0-4])\dq/) || s.match(/\b(19|2[0-9]|3[0-4])\b(?!\s*(hz|мм|mm|кг))/);
      const inch = im ? +im[1] : null;
      const res = /4k|uhd/.test(s) ? 4 : /2k|wqhd|qhd|1440/.test(s) ? 2 : 1;
      I = { ...I, hz, inch, res, score: hz * 0.4 + (inch || 24) * 2 + (res === 2 ? 40 : res === 4 ? 90 : 0) };
    }
    Object.defineProperty(it, '_i', { value: I, enumerable: false, writable: true });
    return I;
  }

  /* ---------- Narxlar ---------- */
  function price(it, mode) {
    if (!it) return 0;
    const base = it.p * (it.qty || 1);
    return mode === 'retail' && BIG.has(it.c) ? base + 5 * (it.qty || 1) : base;
  }

  /* Bir xil xotiradan n dona (planka yoki to'plam) */
  function ramQty(base, n) {
    base = base.base || base;
    if (n <= 1) return base;
    const i = info(base);
    const d = { ...base, qty: n, id: base.id + 'x' + n, base };
    Object.defineProperty(d, '_i', { value: { ...i, gb: i.gb * n, sticks: i.sticks * n }, enumerable: false, writable: true });
    return d;
  }
  /* Xotira variantlari: har bir planka 1 ta, 2 ta … maxQty tagacha */
  function ramOptions(pool, maxQty = 2) {
    const out = [];
    for (const r of pool.filter(x => x.c === 'ram')) {
      out.push(r);
      const i = info(r);
      if (i.sticks !== 1) continue;
      for (let n = 2; n <= maxQty; n++) if (i.gb * n <= 128 && (n === 2 || n === 4)) out.push(ramQty(r, n));
    }
    return out;
  }

  function coolerNeed(cpu) {
    const w = info(cpu).watt;
    return w <= 65 ? 1 : w <= 117 ? 2 : w <= 165 ? 3 : 4;
  }
  /* Butun tizim iste'moli: protsessor + videokarta + ona plata/xotira/disk/ventilyatorlar (~50W),
     ustiga 30% zaxira; videokarta ishlab chiqaruvchisi tavsiya qilgan quvvatdan kam bo'lmaydi */
  function psuNeed(cpu, gpu) {
    const cw = cpu ? info(cpu).watt : 65, gw = gpu ? info(gpu).watt : 0;
    const load = cw + gw + 50;
    const byLoad = Math.ceil(load * 1.3 / 50) * 50;
    const rec = gpu ? info(gpu).rec : 0;
    const w = Math.max(byLoad, rec, gpu ? 400 : 350);
    const q = gpu || cw >= 150 ? 2 : 0;
    return { w, q, gold: gw >= 250 || load >= 550, load: Math.round(load), rec };
  }
  function psuOk(psu, need) {
    const i = info(psu);
    return i.w >= need.w && i.q >= need.q && (!need.gold || i.q >= 3);
  }
  function caseOk(cs, mb, gpu, cpu) {
    const ci = info(cs);
    if (ci.psu && gpu) return false;
    if (ci.mini && mb && info(mb).atx) return false;
    if (ci.mini && ((gpu && info(gpu).watt > 150) || (cpu && info(cpu).watt > 165))) return false;
    return true;
  }
  function mbOk(mb, cpu) {
    if (!cpu || info(cpu).watt < 180) return true;
    return !/oem|esonic|h61|h81|h410|h510|h511|h610|a520|a320/i.test(mb.n);
  }

  const PURPOSES = {
    game: { label: "O'yin", minRam: b => (b < 420 ? 8 : 16), minSsd: b => (b < 380 ? 256 : 512), mon: 0.16 },
    office: { label: 'Ofis / uy', minRam: b => (b < 260 ? 4 : 8), minSsd: b => (b < 200 ? 120 : 256), mon: 0.2 },
    work: { label: 'Montaj / dizayn', minRam: b => (b < 700 ? 16 : 32), minSsd: b => 512, mon: 0.16 }
  };

  /* Protsessor ↔ videokarta muvozanati (o'yin uchun): 0.8 … 1.35 */
  const BAL_MIN = 0.8, BAL_MAX = 1.35, WORK_GPU_MIN = 24, WORK_BAL_MAX = 2.2;
  function balance(cpu, gpu) {
    if (!cpu || !gpu) return null;
    return info(cpu).score / Math.max(1, info(gpu).score);
  }
  function cpuGpuScore(purpose, cpu, gpu) {
    const ci = info(cpu), gi = gpu ? info(gpu) : null;
    const usedPen = (ci.used ? 0.97 : 1) * (gi && gi.used ? 0.97 : 1);
    let s;
    if (purpose === 'game') {
      const cs = ci.score * (ci.x3d ? 1.15 : 1);
      const gs = gi ? gi.score : 3;
      const cap = gs + 10;
      s = gs + Math.min(cs, cap) * 0.35 + Math.max(0, cs - cap) * 0.03;
      if (cs < gs * 0.7) s -= (gs * 0.7 - cs) * 1.5;
    } else if (purpose === 'work') {
      s = ci.score + (gi ? gi.score * 0.6 : 0);
    } else {
      s = Math.min(ci.score, 72);
      if (gi) s -= 4;
    }
    return s * usedPen;
  }

  function cheapest(list, mode, pred) {
    let best = null, bp = Infinity;
    for (const x of list) if (!pred || pred(x)) { const p = price(x, mode); if (p < bp) { bp = p; best = x; } }
    return best;
  }

  /* ---------- Asosiy yig'ish ---------- */
  function build(allItems, opts) {
    const { budget, purpose = 'game', mode = 'retail', branch = 'all', monitor = false, kbm = false } = opts;
    let ramGb = +opts.ramGb || 0, ramSticks = +opts.ramSticks || 0;
    const P = PURPOSES[purpose];
    const pool = allItems.filter(x => x.p > 0 && (branch === 'all' || x.b === branch));
    const by = c => pool.filter(x => x.c === c);
    const cpus = by('cpu').filter(x => info(x).socket);
    const wantDdr = +opts.ddr || 0;
    const mbsAll = by('mb').filter(x => info(x).socket && info(x).ddr);
    const gpus = by('gpu');
    let mbs = wantDdr ? mbsAll.filter(x => info(x).ddr === wantDdr) : mbsAll;
    const rams = ramOptions(pool, 4), ssds = by('ssd'), psus = by('psu'), cases = by('case'), coolers = by('cooler');
    const mons = by('monitor'), kbms = by('kbm');
    const warnings = [];

    // Qo'shimchalar
    const parts = {};
    let rest = budget;
    if (monitor && mons.length) {
      const alloc = Math.max(budget * P.mon, 0);
      const ok = mons.filter(m => price(m, mode) <= alloc);
      parts.monitor = ok.length ? ok.sort((a, b) => info(b).score - info(a).score || price(a, mode) - price(b, mode))[0] : cheapest(mons, mode);
      rest -= price(parts.monitor, mode);
    }
    if (kbm && kbms.length) {
      const alloc = Math.max(6, budget * 0.02);
      const ok = kbms.filter(m => price(m, mode) <= alloc);
      parts.kbm = ok.length ? ok.sort((a, b) => price(b, mode) - price(a, mode))[0] : cheapest(kbms, mode);
      rest -= price(parts.kbm, mode);
    }

    let minRam = P.minRam(budget), minSsd = P.minSsd(budget);
    const ssdBase = cheapest(ssds, mode, s => info(s).gb >= minSsd * 0.9) || cheapest(ssds, mode);

    // Platformalar: socket+ddr -> eng arzon (ona plata + RAM)
    const platCache = {};
    function platform(cpu, ramMin) {
      const socket = info(cpu).socket, strong = info(cpu).watt >= 180;
      const k = socket + '|' + ramMin + '|' + strong + '|' + ramGb + '|' + ramSticks;
      if (k in platCache) return platCache[k];
      let best = null;
      for (const mb of mbs) {
        if (info(mb).socket !== socket || !mbOk(mb, cpu)) continue;
        // avto rejimda o'yin/montaj uchun 2 ta planka (dual channel) afzal: 1 ta plankaga ~$8 "jarima"
        const dualBonus = x => (!ramSticks && purpose !== 'office' && info(x).sticks === 1 ? 8 : 0);
        let r = null, rc = Infinity;
        for (const x of rams) {
          if (info(x).ddr !== info(mb).ddr) continue;
          if (ramGb ? info(x).gb !== ramGb : info(x).gb < ramMin) continue;
          if (ramSticks ? info(x).sticks !== ramSticks : info(x).sticks > 2) continue;
          const c = price(x, mode) + dualBonus(x);
          if (c < rc) { rc = c; r = x; }
        }
        if (!r) continue;
        const c = price(mb, mode) + price(r, mode);
        if (!best || c < best.cost) best = { mb, ram: r, cost: c };
      }
      return (platCache[k] = best);
    }

    function minRest(cpu, gpu, mb) {
      const need = psuNeed(cpu, gpu);
      const cool = cheapest(coolers, mode, c => info(c).tier >= coolerNeed(cpu)) || cheapest(coolers, mode);
      const psu = cheapest(psus, mode, p => psuOk(p, need));
      let caseOnly = cheapest(cases, mode, c => !info(c).psu && caseOk(c, mb, gpu, cpu));
      let combo = cheapest(cases, mode, c => info(c).psu && caseOk(c, mb, gpu, cpu) && need.w <= 500 && need.q === 0);
      let opt1 = psu && caseOnly ? { psu, cs: caseOnly, cost: price(psu, mode) + price(caseOnly, mode) } : null;
      let opt2 = combo ? { psu: null, cs: combo, cost: price(combo, mode) } : null;
      const pc = !opt1 ? opt2 : !opt2 ? opt1 : (opt2.cost < opt1.cost ? opt2 : opt1);
      if (!pc || !cool) return null;
      return { psu: pc.psu, cs: pc.cs, cooler: cool, cost: pc.cost + price(cool, mode) };
    }

    function search(ramMin, strict) {
      let best = null;
      for (const cpu of cpus) {
        const ci = info(cpu);
        const plat = platform(cpu, ramMin);
        if (!plat) continue;
        let gopts;
        if (purpose === 'office') gopts = ci.igpu ? [null] : [cheapest(gpus, mode)];
        else if (purpose === 'work') { const g = strict ? gpus.filter(x => info(x).score >= WORK_GPU_MIN) : gpus; gopts = ci.igpu && !(strict && budget >= 700) ? [null, ...g] : g; }
        else gopts = ci.igpu ? [null, ...gpus] : gpus;
        for (const gpu of gopts) {
          if (gpu === undefined) continue;
          if (strict && purpose === 'game' && gpu) { const b = balance(cpu, gpu); if (b < BAL_MIN || b > BAL_MAX) continue; }
          if (strict && purpose === 'work' && gpu) { const b = balance(cpu, gpu); if (b < BAL_MIN || b > WORK_BAL_MAX) continue; }
          const r = minRest(cpu, gpu, plat.mb);
          if (!r) continue;
          const cost = price(cpu, mode) + price(gpu, mode) + plat.cost + price(ssdBase, mode) + r.cost;
          if (cost > rest) continue;
          const sc = cpuGpuScore(purpose, cpu, gpu);
          if (!best || sc > best.sc + 1e-9 || (Math.abs(sc - best.sc) < 1e-9 && cost < best.cost)) {
            best = { sc, cost, cpu, gpu, mb: plat.mb, ram: plat.ram, ssd: ssdBase, psu: r.psu, case: r.cs, cooler: r.cooler };
          }
        }
      }
      return best;
    }

    function searchAll() {
      let b = search(minRam, true);
      if (!ramGb) while (!b && minRam > 4) { minRam = minRam / 2; b = search(minRam, true); }
      if (!b) { minRam = P.minRam(budget); b = search(minRam, false); if (!ramGb) while (!b && minRam > 4) { minRam = minRam / 2; b = search(minRam, false); } }
      return b;
    }
    const wantGb = ramGb, wantSt = ramSticks;
    let best = searchAll();
    // So'ralgan xotira varianti praysda yo'q yoki budjetga sig'masa — yaqiniga o'tamiz
    if (!best && ramSticks) { ramSticks = 0; best = searchAll(); if (best) warnings.push(`${wantSt} ta plankali ${wantGb ? wantGb + 'GB ' : ''}xotira praysda yo'q yoki summaga sig'madi — boshqa planka soni qo'yildi`); }
    while (!best && ramGb > 8) { ramGb = ramGb / 2; best = searchAll(); if (best) warnings.push(`${wantGb}GB xotira bu summaga sig'madi — ${ramGb}GB qo'yildi`); }
    if (!best && ramGb) { ramGb = 0; minRam = P.minRam(budget); best = searchAll(); if (best) warnings.push(`${wantGb}GB xotira bu summaga sig'madi — kichikroq hajm qo'yildi`); }
    if (!best && wantDdr) {
      mbs = mbsAll; for (const k in platCache) delete platCache[k];
      ramGb = wantGb; ramSticks = wantSt; minRam = P.minRam(budget);
      best = searchAll();
      if (best) warnings.push(`DDR${wantDdr} xotirali yig'ma bu summaga chiqmadi — DDR${info(best.mb).ddr} qo'yildi`);
    }
    if (!best) {
      return { ok: false, reason: "Bu summaga prays bo'yicha yig'ma chiqmadi. Summani oshirib ko'ring.", parts };
    }
    Object.assign(parts, { cpu: best.cpu, gpu: best.gpu, mb: best.mb, ram: best.ram, ssd: best.ssd, psu: best.psu, case: best.case, cooler: best.cooler });

    // Ortgan pulni foydali yangilashlarga sarflash
    const total = () => Object.values(parts).reduce((a, x) => a + price(x, mode), 0);
    const left = () => budget - total();
    const ctx = { rams, ssds, psus, cases, coolers, mbs, mode, ramSticks: wantSt, ramLocked: !!wantGb };
    const upgradeOrder = purpose === 'game'
      ? [['ram', 16], ['ssd', 512], ['ssd', 1000], ['psu'], ['ram', 32], ['cooler'], ['case'], ['mb']]
      : purpose === 'work'
        ? [['ram', 32], ['ssd', 1000], ['psu'], ['cooler'], ['mb'], ['case'], ['ram', 64], ['ssd', 2000]]
        : [['ssd', 256], ['ram', 8], ['ssd', 512], ['ram', 16], ['ssd', 1000], ['case'], ['mb']];
    for (const [slot, target] of upgradeOrder) upgrade(parts, slot, target, left(), ctx, budget, purpose);

    return { ok: true, parts, total: total(), budget, warnings, purpose };
  }

  function quality(slot, x) {
    const i = info(x);
    if (slot === 'ram') return i.gb * 100 + i.speed / 100 + (i.sticks >= 2 ? 5 : 0);
    if (slot === 'ssd') return i.gb + (i.nvme ? 200 : 0) + i.speed / 100 - (i.used ? 50 : 0);
    if (slot === 'psu') return i.q * 400 + i.w / 10;
    if (slot === 'cooler') return i.tier * 100 + x.p;
    return x.p;
  }

  function upgrade(parts, slot, target, money, ctx, budget, purpose) {
    const { mode } = ctx;
    const cur = parts[slot];
    if (money <= 0.5) return;
    if (slot === 'psu' && !cur) return;
    if (slot === 'ram' && ctx.ramLocked) return;
    if (slot === 'cooler' && parts.cpu && info(parts.cpu).watt <= 117) return;
    const curP = price(cur, mode);
    let cands = alternatives(parts, slot, ctx.all || null, ctx);
    if (!cands) return;
    const capFrac = { mb: 0.08, case: 0.05, cooler: 0.05, psu: 0.05 }[slot];
    const cap = capFrac ? Math.max(8, budget * capFrac) : Infinity;
    cands = cands.filter(x => x && price(x, mode) - curP <= Math.min(money, cap) && quality(slot, x) > (cur ? quality(slot, cur) : -1));
    if (slot === 'ram') cands = cands.filter(x => ctx.ramSticks ? info(x).sticks === ctx.ramSticks : info(x).sticks <= 2);
    if (slot === 'psu') { const need = psuNeed(parts.cpu, parts.gpu); cands = cands.filter(x => info(x).w <= need.w + 200 && (budget >= 900 || info(x).q > info(cur).q)); }
    if (target) {
      const key = slot === 'ram' ? 'gb' : 'gb';
      const cg = cur ? info(cur)[key] : 0;
      if (cg >= target) return;
      cands = cands.filter(x => info(x)[key] >= target);
      if (!cands.length) return;
      // eng arzon, keyin sifatlirog'i
      const nv = x => (slot === 'ssd' && info(x).nvme ? 15 : 0) + (info(x).used ? -10 : 0);
      cands.sort((a, b) => (price(a, mode) - nv(a)) - (price(b, mode) - nv(b)) || quality(slot, b) - quality(slot, a));
      parts[slot] = cands[0];
      return;
    }
    if (!cands.length) return;
    cands.sort((a, b) => quality(slot, b) - quality(slot, a) || price(a, mode) - price(b, mode));
    parts[slot] = cands[0];
  }

  /* Hozirgi yig'maga mos muqobillar (o'sha slot uchun) */
  function alternatives(parts, slot, _all, ctx) {
    const { cpu, gpu, mb } = parts;
    const list = {
      ram: ctx.rams, ssd: ctx.ssds, psu: ctx.psus, case: ctx.cases, cooler: ctx.coolers, mb: ctx.mbs,
      cpu: ctx.cpus, gpu: ctx.gpus, monitor: ctx.mons, kbm: ctx.kbms
    }[slot] || [];
    if (slot === 'ram') return list.filter(r => mb && info(r).ddr === info(mb).ddr);
    if (slot === 'mb') return list.filter(m => cpu && info(m).socket === info(cpu).socket && mbOk(m, cpu) && info(m).ddr === info(parts.ram).ddr && (!parts.case || caseOk(parts.case, m, gpu, cpu)));
    if (slot === 'psu') { const need = psuNeed(cpu, gpu); return list.filter(p => psuOk(p, need)); }
    if (slot === 'cooler') return list.filter(c => info(c).tier >= coolerNeed(cpu));
    if (slot === 'case') return list.filter(c => caseOk(c, mb, gpu, cpu) && (!!info(c).psu === !parts.psu));
    if (slot === 'cpu') return list.filter(c => mb && info(c).socket === info(mb).socket && (gpu || info(c).igpu));
    return list;
  }

  /* Foydalanuvchi qismni almashtirganda mos variantlar (qo'shimcha moslashtirish bilan) */
  function swapOptions(allItems, parts, slot, opts) {
    const { mode = 'retail', branch = 'all' } = opts;
    const pool = allItems.filter(x => x.p > 0 && (branch === 'all' || x.b === branch));
    const by = c => pool.filter(x => x.c === c);
    const ctx = {
      rams: ramOptions(pool), ssds: by('ssd'), psus: by('psu'), cases: by('case'), coolers: by('cooler'),
      mbs: by('mb').filter(x => info(x).socket && info(x).ddr), cpus: by('cpu').filter(x => info(x).socket),
      gpus: by('gpu'), mons: by('monitor'), kbms: by('kbm'), mode
    };
    let list;
    if (slot === 'mb') list = ctx.mbs.filter(m => parts.cpu && info(m).socket === info(parts.cpu).socket && mbOk(m, parts.cpu));
    else if (slot === 'cpu') list = ctx.cpus;
    else if (slot === 'case') list = ctx.cases.filter(c => caseOk(c, parts.mb, parts.gpu, parts.cpu));
    else list = alternatives(parts, slot, null, ctx);
    return { list: list.slice().sort((a, b) => price(a, mode) - price(b, mode)), ctx };
  }

  /* Almashtirgandan keyin qolgan qismlarni mos holga keltirish */
  function applySwap(allItems, parts, slot, item, opts) {
    const { mode = 'retail', branch = 'all' } = opts;
    const np = { ...parts };
    const notes = [];
    if (item === null) delete np[slot]; else np[slot] = item;
    const { ctx } = swapOptions(allItems, np, slot, opts);
    // CPU socket o'zgarsa -> ona plata va RAM
    if (np.cpu && np.mb && info(np.cpu).socket !== info(np.mb).socket) {
      const prevRam = np.ram ? info(np.ram).gb : 8;
      let bestMb = null, bestRam = null, bc = Infinity;
      for (const m of ctx.mbs.filter(m => info(m).socket === info(np.cpu).socket)) {
        const r = cheapest(ctx.rams, mode, x => info(x).ddr === info(m).ddr && info(x).gb >= prevRam) || cheapest(ctx.rams, mode, x => info(x).ddr === info(m).ddr);
        if (!r) continue;
        const c = price(m, mode) + price(r, mode);
        if (c < bc) { bc = c; bestMb = m; bestRam = r; }
      }
      if (bestMb) { np.mb = bestMb; np.ram = bestRam; notes.push("Ona plata va xotira yangi protsessorga moslab almashtirildi"); }
      else notes.push("Diqqat: bu protsessorga mos ona plata praysda yo'q");
    }
    if (np.mb && np.ram && info(np.mb).ddr !== info(np.ram).ddr) {
      const prev = info(np.ram).gb;
      const r = cheapest(ctx.rams, mode, x => info(x).ddr === info(np.mb).ddr && info(x).gb >= prev) || cheapest(ctx.rams, mode, x => info(x).ddr === info(np.mb).ddr);
      if (r) { np.ram = r; notes.push(`Xotira DDR${info(np.mb).ddr} ga almashtirildi`); }
    }
    if (np.cpu && !np.gpu && !info(np.cpu).igpu) notes.push("Diqqat: bu protsessorda ichki grafika yo'q — videokarta kerak");
    if (np.cpu) {
      const need = psuNeed(np.cpu, np.gpu);
      const caseHasPsu = np.case && info(np.case).psu;
      if (caseHasPsu && np.gpu) {
        np.case = cheapest(ctx.cases, mode, c => !info(c).psu && caseOk(c, np.mb, np.gpu, np.cpu));
        notes.push("Korpus alohida blok pitaniya bilan almashtirildi");
      }
      const hasPsu = np.case && info(np.case).psu;
      if (!hasPsu && (!np.psu || !psuOk(np.psu, need))) {
        const p = cheapest(ctx.psus, mode, x => psuOk(x, need));
        if (p) { np.psu = p; notes.push(`Blok pitaniya ${info(p).w}W ga moslandi`); }
      }
      if (hasPsu && np.psu && slot !== 'psu') delete np.psu;
      if (np.cooler && info(np.cooler).tier < coolerNeed(np.cpu)) {
        const c = cheapest(ctx.coolers, mode, x => info(x).tier >= coolerNeed(np.cpu));
        if (c) { np.cooler = c; notes.push('Kuler kuchliroqqa almashtirildi'); }
      }
      if (np.case && np.mb && info(np.mb).atx && info(np.case).mini) {
        const c = cheapest(ctx.cases, mode, x => caseOk(x, np.mb, np.gpu, np.cpu) && !info(x).psu);
        if (c) { np.case = c; notes.push("Korpus katta ona plataga moslandi"); }
      }
    }
    return { parts: np, notes };
  }

  /* Moslik tekshiruvi: [{label, st: 'ok'|'warn'|'bad', text}] */
  function checks(parts, purpose) {
    const out = [];
    const { cpu, mb, ram, gpu, psu, cooler } = parts;
    const sock = x => x ? (String(x).startsWith('AM') ? x : 'LGA' + x) : '?';
    if (cpu && mb) {
      const a = info(cpu).socket, b = info(mb).socket;
      out.push(a && b && a !== b ? { label: 'Soket', st: 'bad', text: `Mos emas: protsessor ${sock(a)}, ona plata ${sock(b)}` }
        : { label: 'Soket', st: 'ok', text: `${sock(a || b)} — mos` });
      if (!mbOk(mb, cpu)) out.push({ label: 'Ona plata quvvati', st: 'warn', text: 'Bu kuchli protsessor uchun ona plata zaif — B760/Z790 tavsiya' });
    }
    if (mb && ram) {
      const a = info(mb).ddr, b = info(ram).ddr;
      out.push(a && a !== b ? { label: 'Xotira turi', st: 'bad', text: `Mos emas: ona plata DDR${a}, xotira DDR${b}` }
        : { label: 'Xotira turi', st: 'ok', text: `DDR${b} — mos` });
    }
    if (ram) {
      const st = info(ram).sticks;
      if (st === 1) out.push({ label: 'Xotira kanali', st: 'warn', text: "1 ta planka — bir kanalli rejim. 2 ta planka (masalan 2×8GB) o'yin va grafikada 10–20% tezroq" });
      else if (st % 2) out.push({ label: 'Xotira kanali', st: 'warn', text: `${st} ta planka — kanallar teng bo'lmaydi, 2 yoki 4 ta planka tavsiya` });
      else out.push({ label: 'Xotira kanali', st: 'ok', text: `${st} ta planka — ikki kanalli rejim (dual channel)` });
      if (st > 2 && mb && !info(mb).atx) out.push({ label: 'Xotira slotlari', st: 'warn', text: `${st} ta planka: ko'p kichik (mATX) platalarda 2 ta slot bo'ladi — ona platani tekshiring` });
    }
    if (cpu) {
      if (!gpu) out.push(info(cpu).igpu ? { label: 'Grafika', st: 'ok', text: "Protsessorning ichki grafikasi ishlatiladi" }
        : { label: 'Grafika', st: 'bad', text: "Protsessorda ichki grafika yo'q — videokarta kerak" });
      else {
        const b = balance(cpu, gpu);
        if (b < BAL_MIN) out.push({ label: 'Protsessor ↔ videokarta', st: 'warn', text: 'Protsessor videokartaga nisbatan kuchsiz — videokarta to\'liq ishlamaydi' });
        else if (purpose === 'work' ? b > WORK_BAL_MAX : b > BAL_MAX) out.push({ label: 'Protsessor ↔ videokarta', st: 'warn', text: "Protsessor videokartadan ancha kuchli — o'yinda ortiqcha, pulni videokartaga sarflash foydaliroq" });
        else out.push({ label: 'Protsessor ↔ videokarta', st: 'ok', text: 'Kuchi bir-biriga mos' });
      }
      const need = psuNeed(cpu, gpu);
      const inCase = parts.case && info(parts.case).psu;
      if (psu || inCase) {
        const w = psu ? info(psu).w : 500, ok = psu ? psuOk(psu, need) : need.w <= 500 && need.q === 0;
        const why = psu && info(psu).w >= need.w && !ok ? ' (sifati past: 80 Plus' + (need.gold ? ' Gold' : '') + ' kerak)' : '';
        out.push({ label: 'Blok pitaniya', st: ok ? 'ok' : 'bad', text: `Iste'mol ~${need.load}W · kerak kamida ${need.w}W${need.rec ? ` (videokarta tavsiyasi ${need.rec}W)` : ''} · tanlangan ${w}W${why}` });
      } else out.push({ label: 'Blok pitaniya', st: 'bad', text: `Blok pitaniya yo'q — kamida ${need.w}W kerak` });
      if (cooler) out.push(info(cooler).tier >= coolerNeed(cpu) ? { label: 'Kuler', st: 'ok', text: `~${info(cpu).watt}W protsessorga yetarli` }
        : { label: 'Kuler', st: 'warn', text: `Bu protsessor (~${info(cpu).watt}W) uchun kuler kuchsiz` });
    }
    return out;
  }

  function total(parts, mode) { return Object.values(parts).reduce((a, x) => a + price(x, mode), 0); }

  /* Qisqa xarakteristika satri */
  function spec(it) {
    const i = info(it);
    switch (it.c) {
      case 'cpu': return [i.socket && (i.socket.startsWith('AM') ? i.socket : 'LGA' + i.socket), i.igpu ? 'ichki grafika bor' : 'ichki grafikasiz', `~${i.watt}W`].filter(Boolean).join(' · ');
      case 'mb': return [i.socket && (i.socket.startsWith('AM') ? i.socket : 'LGA' + i.socket), 'DDR' + i.ddr, i.atx ? 'ATX' : 'mATX'].join(' · ');
      case 'ram': return `${i.gb} GB · DDR${i.ddr}` + (i.sticks > 1 ? ` · ${i.sticks} planka` : '') + (i.speed ? ` · ${i.speed} MHz` : '');
      case 'gpu': return [i.vram ? i.vram + ' GB' : '', `~${i.watt}W`].filter(Boolean).join(' · ');
      case 'ssd': return `${i.gb >= 1000 ? i.gb / 1000 + ' TB' : i.gb + ' GB'} · ${i.nvme ? 'NVMe (tez)' : 'SATA'}`;
      case 'psu': return `${i.w}W` + (i.q >= 3 ? ' · 80+ Gold' : i.q === 2 ? ' · 80+' : '');
      case 'case': return i.psu ? "Blok pitaniya ichida" : (i.mini ? 'Mini korpus' : 'Standart korpus');
      case 'cooler': return i.liquid ? "Suyuq sovutish" : 'Havo kuleri';
      case 'monitor': return (i.inch ? `${i.inch}" · ` : '') + `${i.hz} Hz` + (i.res === 2 ? ' · 2K' : i.res === 4 ? ' · 4K' : ' · Full HD');
      default: return '';
    }
  }

  /* ---------- XLSX prays-listni o'qish ---------- */
  const TITLE_RULES = [
    ['skip', /моноблок|monoblok|\baio\b|all ?in ?one|панел|panel|\bops\b|ноутбук|laptop|noutbuk|принтер|printer/],
    ['cooler', /кулер|cooler|охлажд|vodyan|водян|sovut/],
    ['cpu', /процессор|protsessor|\bcpu\b|processor/],
    ['gpu', /видеокарт|videokart|\bgpu\b|graphics/],
    ['mb', /материн|motherboard|ona plata|mainboard/],
    ['ram', /оператив|\bram\b|память|xotira|\bddr/],
    ['ssd', /ssd|hdd|накопит|nakopit|жестк/],
    ['psu', /блок пит|blok pit|power supply|\bpsu\b/],
    ['case', /корпус|\bcase\b|korpus/],
    ['monitor', /монитор|monitor/],
    ['kbm', /клавиат|keyboard|klaviatura|комплект|combo/]
  ];
  function classifyName(s) {
    if (/моноблок|monoblok|\baio\b|\bops\b|интерактив|interaktiv|ноутбук|laptop|sodimm|so-dimm|usb\s*(1|2|3|4)\s*tb|вебкамер|webcam|веб-камер/.test(s)) return null;
    if (/\b(rtx|gtx)\s?\d{3,4}|\brtx\b|\bgtx\b|\brx\s?\d{3,4}|\bgt\s?\d{3,4}|radeon|geforce|\barc\s?[ab]\d/.test(s)) return 'gpu';
    if (/ryzen|core\s?i[3579]|\bi[3579][\s-]\d{4}|pentium|celeron|core\s?ultra/.test(s) && !/\b[hbz]\d{2,3}m?\b.*(ddr|lga)/.test(s)) return 'cpu';
    if (/\b(h61|h81|h110|h310|h410|h510|h511|h610|b250|b360|b460|b560|b660|b760|z690|z790|a320|a520|b450|b550|x570|a620|b650|b850|x670|x870|b860|z890|h810)m?\b/.test(s)) return 'mb';
    if (/ddr\s?[2345]/.test(s)) return 'ram';
    if (/\bssd\b|nvme/.test(s)) return 'ssd';
    if (/\bhdd\b/.test(s)) return null;
    if (/корпус|\bcase\b/.test(s)) return 'case';
    if (/\d{3,4}\s?w\b/.test(s) && /power|блок|psu|80\s?\+|80\s?plus|gold|bronze|x-power|deepcool|thermaltake|cougar|huntkey|zalman/.test(s)) return 'psu';
    if (/кулер|cooler|водян|liquid|vodyanka/.test(s)) return 'cooler';
    if (/(\d{2}(\.\d)?\s?["”])|\d{2,3}\s?hz/.test(s)) return 'monitor';
    return null;
  }
  function classify(title, name) {
    const s = name.toLowerCase();
    const t = (title || '').toLowerCase();
    let tc = null;
    for (const [c, re] of TITLE_RULES) if (re.test(t)) { tc = c; break; }
    const nc = classifyName(s);
    if (tc === 'skip') return null;
    if (/ноутбук|laptop|sodimm|so-dimm/.test(s)) return null;
    if (tc === 'ram' && /usb|toshiba|внешн/.test(s)) return null;
    if (tc === 'ssd' && /\bhdd\b|seagate|toshiba|wd\s/.test(s) && !/ssd/.test(s)) return null;
    if (tc === 'kbm') return /combo|комплект|набор|\bset\b|to'plam|\+\s*(mouse|мыш)|клавиатура\s*(\+|и)\s*мыш/.test(s) ? 'kbm' : null;
    if (tc === 'monitor' && /вебкамер|webcam|веб-камер/.test(s)) return null;
    // korpus ventilyatorlari protsessor kuleri emas
    if (tc === 'cooler' && /sys\s*cooler|\b1[24]0\s?mm\b|\b1[24]\s?sm\b|case\s*fan|ventilyator|вентилятор/.test(s) && !/cpu|процессор/.test(s)) return null;
    if (tc) return tc;
    // sarlavhasi bor, lekin kompyuter qismi bo'lmagan blok (sichqoncha, quloqchin, kronshteyn...)
    if (t.trim()) return null;
    return nc;
  }
  function num(v) {
    if (v === null || v === undefined || v === '') return NaN;
    if (typeof v === 'number') return v;
    let s = String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '');
    s = s.replace(/\.+$/, '');
    return s ? parseFloat(s) : NaN;
  }
  /* sheets: [{name, rows: [[...]...]}] */
  function parseSheets(sheets, branch) {
    const items = [];
    const stats = { blocks: 0, skippedNoPrice: 0 };
    const scratch = n => /^(лист|sheet)\s*\d+$/i.test(String(n || '').trim());
    const useSheets = sheets.some(sh => !scratch(sh.name)) ? sheets.filter(sh => !scratch(sh.name)) : sheets;
    for (const sh of useSheets) {
      const rows = sh.rows;
      const maxC = rows.reduce((a, r) => Math.max(a, r ? r.length : 0), 0);
      for (let c = 0; c < maxC; c++) {
        let title = null, active = false;
        for (let r = 0; r < rows.length; r++) {
          const row = rows[r] || [];
          const v = row[c];
          const vs = v === null || v === undefined ? '' : String(v).trim();
          if (vs === '№' || /^№\s*(п\/п)?$/i.test(vs)) {
            const t = row[c + 1];
            const ts = t === null || t === undefined ? '' : String(t).trim();
            title = ts && ts !== '№' && !/^(наименование|nomi|name|товар|модель)$/i.test(ts) ? ts : null;
            active = true; stats.blocks++;
            continue;
          }
          if (!active) continue;
          const name = row[c + 1];
          if (name === null || name === undefined || typeof name !== 'string' || !name.trim()) continue;
          const n = name.trim().replace(/\s+/g, ' ');
          const pr = num(row[c + 2]);
          if (!(pr > 0)) { stats.skippedNoPrice++; continue; }
          const cat = classify(title, n);
          if (!cat) continue;
          items.push({ c: cat, b: branch, n, p: Math.round(pr * 100) / 100 });
        }
      }
    }
    // takrorlarni olib tashlash
    const seen = new Set();
    const out = items.filter(x => { const k = x.c + '|' + x.n.toLowerCase() + '|' + x.p; if (seen.has(k)) return false; seen.add(k); return true; });
    return { items: out, stats };
  }

  function withIds(items) {
    items.forEach((x, i) => { if (!x.id) x.id = x.b + ':' + x.c + ':' + i; });
    return items;
  }

  return { ramQty, checks, balance, build, swapOptions, applySwap, total, price, info, spec, parseSheets, classify, classifyName, withIds, CAT_NAMES, ORDER, PURPOSES, BIG, psuNeed, psuOk, mbOk, coolerNeed, ramOptions, cheapest };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;
