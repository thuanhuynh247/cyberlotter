// Hiệu ứng sân khấu trên canvas: bụi vàng, pháo hoa phía sau; giấy vàng và cánh mai phía trước.
const TAU = Math.PI * 2, R = Math.random;
const giam = matchMedia('(prefers-reduced-motion:reduce)');

export function taoHieuUng(sau, truoc) {
  const S = sau.getContext('2d'), T = truoc.getContext('2d');
  let w = 1, h = 1, k = 1, chay = false, cu = 0, bui = [], tia = [], phao = [], giay = [], henPhao = 0, tuPhao = false;
  const co = () => {
    const r = sau.getBoundingClientRect(); if (!r.width) return;
    k = Math.min(1, 1600 / r.width); w = Math.round(r.width * k); h = Math.round(r.height * k); // máy yếu vẫn mượt khi chiếu lớn
    for (const c of [sau, truoc]) { c.width = w; c.height = h; }
    bui = Array.from({ length: 70 }, () => ({ x: R() * w, y: R() * h, r: .5 + R() * 1.9, v: 5 + R() * 14, p: R() * TAU }));
  };
  new ResizeObserver(co).observe(sau);

  const MAU = [[255, 214, 110], [255, 120, 70], [255, 240, 200], [255, 80, 90], [255, 170, 60]];
  function no(x, y, lon = 1) {
    const m = MAU[(R() * MAU.length) | 0], m2 = MAU[(R() * MAU.length) | 0], n = 74, v0 = h * .30 * lon, kieu = R();
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + R() * .08, v = v0 * (kieu < .4 ? .9 + R() * .12 : .25 + R() * .8);
      tia.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d: 1.1 + R() * .9, t: 0, m: i % 3 ? m : m2, r: 1 + R() * 1.3 });
    }
  }
  const ban = (x = (R() < .5 ? .05 + R() * .24 : .71 + R() * .24) * w, y = h * (.10 + R() * .22), lon = .7 + R() * .5) => phao.push({ x, y: h * .72, dy: y, lon });
  function rac() {
    for (let i = 0; i < 190; i++) {
      const ben = i % 2 ? 1 : -1;
      giay.push({ x: w * (.5 - ben * .52), y: h * (.62 + R() * .2), vx: ben * w * (.14 + R() * .52), vy: -h * (.55 + R() * .75), s: h * (.007 + R() * .010), a: R() * TAU, va: -6 + R() * 12, b: R() * TAU, vb: 4 + R() * 9, d: 3.6 + R() * 2, t: 0, mai: i % 6 === 0, m: ['#FFE08A', '#F4B63C', '#FFF3C4', '#E2323A', '#D98E1F'][(R() * 5) | 0] });
    }
  }
  function veMai(c, s) { c.fillStyle = '#FFC81E'; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -s * .62, s * .5, s * .62, 0, 0, TAU); c.fill(); } c.fillStyle = '#B3240C'; c.beginPath(); c.arc(0, 0, s * .24, 0, TAU); c.fill(); }

  function buoc(now) {
    if (!chay) return;
    const dt = Math.min(.05, (now - cu) / 1000 || .016); cu = now;
    S.clearRect(0, 0, w, h); S.globalCompositeOperation = 'lighter';
    for (const b of bui) {
      b.y -= b.v * dt; b.x += Math.sin(now / 2300 + b.p) * 6 * dt; if (b.y < -4) { b.y = h + 4; b.x = R() * w; }
      S.fillStyle = `rgba(255,206,110,${.20 + .32 * (1 + Math.sin(now / 700 + b.p * 3)) / 2})`; S.beginPath(); S.arc(b.x, b.y, b.r, 0, TAU); S.fill();
    }
    if (tuPhao && now > henPhao) { ban(); henPhao = now + 1300 + R() * 1900; }
    phao = phao.filter((p) => { p.y += (p.dy - p.y) * Math.min(1, dt * 3.4); S.fillStyle = 'rgba(255,220,150,.9)'; S.fillRect(p.x - 1, p.y, 2, h * .035); if (p.y - p.dy < h * .02) { no(p.x, p.y, p.lon); return false; } return true; });
    tia = tia.filter((p) => {
      p.t += dt; if (p.t > p.d) return false;
      const c = Math.exp(-dt * 1.9); p.vx *= c; p.vy = p.vy * c + h * .10 * dt; const x = p.x, y = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = (1 - p.t / p.d) ** 1.3; S.strokeStyle = `rgba(${p.m},${a})`; S.lineWidth = p.r; S.beginPath(); S.moveTo(x - p.vx * .035, y - p.vy * .035); S.lineTo(p.x, p.y); S.stroke();
      return true;
    });
    S.globalCompositeOperation = 'source-over';
    T.clearRect(0, 0, w, h);
    giay = giay.filter((p) => {
      p.t += dt; if (p.t > p.d || p.y > h + 30) return false;
      const c = Math.exp(-dt * 1.5); p.vx *= c; p.vy = p.vy * c + h * .62 * dt; p.x += (p.vx + Math.sin(p.b) * h * .05) * dt; p.y += p.vy * dt; p.a += p.va * dt; p.b += p.vb * dt;
      T.save(); T.globalAlpha = Math.min(1, (p.d - p.t) * 1.6); T.translate(p.x, p.y); T.rotate(p.a); const l = Math.cos(p.b); T.scale(1, .25 + .75 * Math.abs(l));
      if (p.mai) veMai(T, p.s * 1.25); else { T.fillStyle = p.m; T.fillRect(-p.s, -p.s * .55, p.s * 2, p.s * 1.1); if (l > .55) { T.fillStyle = 'rgba(255,255,255,.55)'; T.fillRect(-p.s, -p.s * .55, p.s * 2, p.s * 1.1); } }
      T.restore(); return true;
    });
    requestAnimationFrame(buoc);
  }
  return {
    bat(b) { if (giam.matches) b = false; if (b && !chay) { co(); chay = true; cu = performance.now(); requestAnimationFrame(buoc); } else if (!b) { chay = false; tia = []; phao = []; giay = []; } },
    tuBan(b) { tuPhao = b; },
    mung(lonNhat) { if (!chay) return; rac(); const n = lonNhat ? 11 : 5; for (let i = 0; i < n; i++) setTimeout(() => chay && ban(undefined, undefined, lonNhat ? 1.25 : .95), i * 210); if (lonNhat) setTimeout(() => chay && rac(), 1100); },
  };
}
