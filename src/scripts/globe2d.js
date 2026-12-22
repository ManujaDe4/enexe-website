// Backup globe for browsers without WebGL (for example with graphics acceleration
// turned off). Same frame, angle and dots as globe3d.js, drawn with a plain 2D canvas.
const FRAME = 760 / 1000, TOP = 1.04, TILT = (-26 * Math.PI) / 180, START_LNG = 80, DOT_RADIUS = 0.0052;

export async function start(wrap, speed) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  canvas.setAttribute('aria-hidden', 'true');
  const res = await fetch('/img/globe-dots.bin');
  if (!res.ok) return false;
  const pairs = new Int16Array(await res.arrayBuffer());
  const n = pairs.length / 2;
  const cl = new Float32Array(n), sl = new Float32Array(n), lg = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const lat = (pairs[2 * i] / 100) * (Math.PI / 180);
    cl[i] = Math.cos(lat); sl[i] = Math.sin(lat); lg[i] = (pairs[2 * i + 1] / 100) * (Math.PI / 180);
  }
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  let W = 0, H = 0, spin = (-START_LNG * Math.PI) / 180;

  const fit = () => {
    const w = wrap.clientWidth; if (!w) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, 2400 / w);
    W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round((w * FRAME * dpr) / 2);
    draw();
  };
  const draw = () => {
    if (!W) return;
    const R = W / 2, cx = R, cy = (TOP / FRAME) * H; // sphere centre in pixels
    ctx.clearRect(0, 0, W, H);
    // sphere body: lit from the top, teal rim
    let g = ctx.createRadialGradient(cx - R * 0.1, cy - R * 0.85, R * 0.05, cx, cy, R);
    g.addColorStop(0, '#1D3D78'); g.addColorStop(0.55, '#12265A'); g.addColorStop(1, '#0D1A40');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    g = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R);
    g.addColorStop(0, 'rgba(44,127,163,0)'); g.addColorStop(1, 'rgba(44,127,163,.75)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // land dots on the near side
    const r = DOT_RADIUS * R, minY = -cy - r; // y below the frame bottom is skipped
    ctx.fillStyle = '#8FD0E4'; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = lg[i] + spin, x = cl[i] * Math.sin(a), z0 = cl[i] * Math.cos(a);
      const y = sl[i] * ct - z0 * st, z = sl[i] * st + z0 * ct;
      if (z <= 0.02) continue;
      const py = cy - y * R; if (py > H + r) continue;
      const px = cx + x * R;
      ctx.moveTo(px + r, py); ctx.ellipse(px, py, r, r * Math.max(z, 0.25), 0, 0, Math.PI * 2);
    }
    ctx.fill();
  };

  let visible = true, last = 0, raf = 0;
  const covered = () => document.hidden || document.documentElement.classList.contains('mopen'); // tab hidden or mobile menu open
  const loop = (t) => {
    raf = 0;
    if (!visible || covered()) return;
    if (t - last >= 33) { spin += speed * Math.min((t - last) / 1000, 0.1) * (last ? 1 : 0); last = t; draw(); }
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && visible && !covered()) { last = 0; raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(wrap);
  new ResizeObserver(fit).observe(wrap);
  document.addEventListener('visibilitychange', run);
  document.addEventListener('mnav', run);
  wrap.appendChild(canvas);
  fit();
  requestAnimationFrame(() => { wrap.classList.add('live'); run(); });
  return true;
}
