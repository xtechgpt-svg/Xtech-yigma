/* XTECH — o'yinlarda taxminiy FPS (1080p, High). Ochiq testlar asosidagi daraja jadvali. */
const FPS = (() => {
  const E = typeof ENGINE !== 'undefined' ? ENGINE : require('./engine.js');

  // GPU balli (engine GPU_TABLE shkalasi) bo'yicha tayanch nuqtalar:
  // 3 ≈ ichki grafika, 17 ≈ GTX 1050 Ti, 24 ≈ GTX 1650, 36 ≈ 1660 Super, 52 ≈ RTX 3060,
  // 64 ≈ 3060 Ti, 72 ≈ RTX 5060, 82 ≈ 5060 Ti, 100 ≈ 5070, 125 ≈ 5070 Ti, 145 ≈ 5080, 175 ≈ 4090, 210 ≈ 5090
  const S = [3, 10, 17, 24, 36, 52, 64, 72, 82, 100, 125, 145, 175, 210];
  // cpu: i5-12400 darajasidagi protsessor bera oladigan taxminiy chegara
  const GAMES = [
    { name: 'CS2', cpu: 320, f: [40, 70, 110, 140, 190, 240, 275, 290, 330, 390, 440, 480, 520, 560] },
    { name: 'Dota 2', cpu: 230, f: [45, 70, 100, 120, 150, 185, 205, 220, 235, 255, 270, 285, 300, 310] },
    { name: 'Valorant', cpu: 500, f: [80, 150, 220, 260, 320, 400, 440, 470, 500, 540, 580, 610, 640, 660] },
    { name: 'PUBG', cpu: 180, f: [15, 35, 55, 70, 100, 140, 160, 175, 195, 225, 250, 270, 290, 300] },
    { name: 'GTA V', cpu: 150, max: 187, f: [25, 45, 65, 80, 110, 140, 150, 160, 170, 178, 182, 185, 186, 187] },
    { name: 'Fortnite', cpu: 190, f: [15, 30, 45, 60, 85, 115, 135, 145, 165, 195, 220, 245, 270, 290] },
    { name: 'Warzone', cpu: 160, f: [12, 22, 35, 45, 65, 90, 105, 110, 125, 150, 170, 190, 210, 230] },
    { name: 'Cyberpunk 2077', cpu: 130, f: [10, 15, 25, 32, 48, 68, 85, 92, 105, 125, 145, 165, 190, 210] }
  ];
  const NOTE = "*taxminiy, sozlamaga qarab o'zgaradi";
  const LABEL = '1080p, High';

  function gpuFps(g, s) {
    const f = g.f;
    if (s <= S[0]) return f[0];
    const n = S.length - 1;
    if (s >= S[n]) return f[n] * Math.pow(s / S[n], 0.7);
    let i = 0; while (S[i + 1] < s) i++;
    const t = Math.log(s / S[i]) / Math.log(S[i + 1] / S[i]);
    return f[i] * Math.pow(f[i + 1] / f[i], t);
  }

  // ichki grafika kuchi: kuchli AMD APU lar alohida
  function igpuScore(cpu) {
    const n = cpu.n.toLowerCase();
    if (/8[67]00g/.test(n)) return 20;
    if (/8[56]00g|5[67]00g|5600gt/.test(n)) return 9;
    return 3;
  }

  const rnd = v => v < 100 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
  const range = (v, max) => { const lo = rnd(v * 0.9); let hi = Math.max(rnd(v * 1.1), lo + 5); if (max) hi = Math.max(lo + 5, Math.min(hi, rnd(max))); return `~${lo}–${hi}`; };

  function estimate(parts) {
    const cpu = parts && parts.cpu;
    if (!cpu) return null;
    const ci = E.info(cpu);
    let gs;
    if (parts.gpu) gs = E.info(parts.gpu).score;
    else if (ci.igpu) gs = igpuScore(cpu);
    else return null;
    const cf = Math.pow(Math.max(1, ci.score * (ci.x3d ? 1.15 : 1)) / 60, 0.6);
    const rows = GAMES.map(g => {
      const a = gpuFps(g, gs), c = g.cpu * cf;
      let v = Math.pow(Math.pow(a, -6) + Math.pow(c, -6), -1 / 6);
      if (g.max) v = Math.min(v, g.max);
      let text;
      if (v >= 25) text = range(v, g.max);
      else if (v * 1.7 >= 30) text = range(v * 1.7) + ' (Low)';
      else text = '—';
      return { name: g.name, text };
    });
    return { rows, note: NOTE, label: LABEL };
  }

  return { estimate, GAMES, NOTE, LABEL };
})();
if (typeof module !== 'undefined') module.exports = FPS;
