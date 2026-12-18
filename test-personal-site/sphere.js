/* =====================================================================
   sphere.js — interactive wireframe sphere for the hero (Canvas 2D).
   Points are spread evenly over a sphere (Fibonacci lattice), linked to
   their nearest neighbours, rotated in 3D and projected with perspective.
   - Pauses when the hero is off-screen or the tab is hidden.
   - Caps pixel density for performance; fewer points on small screens.
   - prefers-reduced-motion: draws one still frame, no animation.
   ===================================================================== */
(() => {
  const canvas = document.getElementById("sphere");
  if (!canvas || !canvas.getContext) return;
  if (typeof portfolioData !== "undefined" && portfolioData.photo) return; // photo replaces sphere

  const ctx = canvas.getContext("2d");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  let W = 0, H = 0, dpr = 1, R = 0;
  let points = [], edges = [], orbits = [];
  let rotY = 0.6, tiltX = 0.42, tiltZ = -0.18;
  let mouseX = 0, mouseY = 0, curX = 0, curY = 0;
  let running = false, visible = true, raf = 0, last = 0, time = 0;

  const isSmall = () => window.innerWidth < 720;

  /* ---------- Geometry ---------- */
  function build() {
    const n = isSmall() ? 120 : 220;
    const golden = Math.PI * (3 - Math.sqrt(5));
    points = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      points.push({
        x: Math.cos(t) * r, y, z: Math.sin(t) * r,
        hot: Math.random() < 0.05, phase: Math.random() * Math.PI * 2
      });
    }
    // Link each point to its 3 nearest neighbours (deduplicated).
    const seen = new Set();
    edges = [];
    for (let i = 0; i < n; i++) {
      const d = [];
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = points[i].x - points[j].x, dy = points[i].y - points[j].y, dz = points[i].z - points[j].z;
        d.push([dx * dx + dy * dy + dz * dz, j]);
      }
      d.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < 3; k++) {
        const j = d[k][1], key = i < j ? i + "-" + j : j + "-" + i;
        if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
      }
    }
    // Tilted orbit rings with small travelling particles.
    orbits = [
      { r: 1.32, tilt: 1.15, spin: 0.3, speed: 0.16, dots: 2 },
      { r: 1.18, tilt: -0.55, spin: -0.8, speed: -0.11, dots: 1 }
    ];
  }

  /* ---------- Sizing ---------- */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    if (!W || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, isSmall() ? 1.25 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.34;
  }

  /* ---------- 3D math ---------- */
  const CAM = 3.2; // camera distance in sphere radii
  function project(x, y, z, ay, ax, az) {
    // rotate Y
    let cy = Math.cos(ay), sy = Math.sin(ay);
    let x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    // rotate X
    let cx = Math.cos(ax), sx = Math.sin(ax);
    let y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    // rotate Z
    let cz = Math.cos(az), sz = Math.sin(az);
    let x2 = x1 * cz - y1 * sz, y2 = x1 * sz + y1 * cz;
    const s = CAM / (CAM - z2);
    return { x: W / 2 + x2 * R * s, y: H / 2 + y2 * R * s, z: z2, s };
  }

  // depth 0 (back) .. 1 (front) -> blue shade
  function shade(depth, alpha) {
    const r = Math.round(29 + (147 - 29) * depth);
    const g = Math.round(78 + (197 - 78) * depth);
    const b = Math.round(216 + (253 - 216) * depth);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  /* ---------- Draw ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const ay = rotY + curX * 0.5;
    const ax = tiltX + curY * 0.35;
    const az = tiltZ;

    const P = points.map(p => project(p.x, p.y, p.z, ay, ax, az));

    // Edges
    ctx.lineWidth = 0.8;
    for (const [i, j] of edges) {
      const a = P[i], b = P[j];
      const depth = ((a.z + b.z) / 2 + 1) / 2;
      ctx.strokeStyle = shade(depth, 0.05 + depth * 0.4);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Orbit rings (drawn as projected circles)
    for (const o of orbits) {
      const seg = 96;
      ctx.lineWidth = 0.7;
      let prev = null;
      for (let k = 0; k <= seg; k++) {
        const t = (k / seg) * Math.PI * 2;
        const q = ringPoint(o, t, ay, ax, az);
        if (prev) {
          const depth = ((prev.z + q.z) / 2 + 1) / 2;
          ctx.strokeStyle = shade(depth, 0.04 + depth * 0.22);
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        prev = q;
      }
      for (let d = 0; d < o.dots; d++) {
        const t = time * o.speed * Math.PI * 2 + (d * Math.PI * 2) / o.dots;
        const q = ringPoint(o, t, ay, ax, az);
        const depth = (q.z + 1) / 2;
        ctx.fillStyle = shade(depth, 0.35 + depth * 0.65);
        ctx.beginPath(); ctx.arc(q.x, q.y, 1.6 + depth * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Points
    for (let i = 0; i < P.length; i++) {
      const q = P[i], p = points[i];
      const depth = (q.z + 1) / 2;
      let size = (0.6 + depth * 1.5) * q.s;
      let alpha = 0.15 + depth * 0.85;
      if (p.hot) {
        const pulse = (Math.sin(time * 1.6 + p.phase) + 1) / 2;
        ctx.fillStyle = `rgba(96,165,250,${(0.08 + pulse * 0.18) * depth})`;
        ctx.beginPath(); ctx.arc(q.x, q.y, size * 5, 0, Math.PI * 2); ctx.fill();
        size *= 1.4; alpha = Math.min(1, alpha + 0.2);
      }
      ctx.fillStyle = shade(depth, alpha);
      ctx.beginPath(); ctx.arc(q.x, q.y, size, 0, Math.PI * 2); ctx.fill();
    }
  }

  function ringPoint(o, t, ay, ax, az) {
    // circle in XZ plane, tilted about X then spun about Y
    let x = Math.cos(t) * o.r, y = 0, z = Math.sin(t) * o.r;
    const ct = Math.cos(o.tilt), st = Math.sin(o.tilt);
    const y1 = y * ct - z * st, z1 = y * st + z * ct;
    const cs = Math.cos(o.spin), ss = Math.sin(o.spin);
    const x2 = x * cs + z1 * ss, z2 = -x * ss + z1 * cs;
    return project(x2, y1, z2, ay, ax, az);
  }

  /* ---------- Loop ---------- */
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    time += dt;
    rotY += dt * 0.12;
    curX += (mouseX - curX) * 0.04;
    curY += (mouseY - curY) * 0.04;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || motionQuery.matches || !visible || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function refresh() {
    resize();
    if (!running) draw(); // keep a still frame (reduced motion / paused)
  }

  /* ---------- Events ---------- */
  window.addEventListener("pointermove", e => {
    if (!finePointer.matches) return;
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);
  }

  let lastSmall = isSmall();
  const onResize = () => {
    if (isSmall() !== lastSmall) { lastSmall = isSmall(); build(); }
    refresh();
  };
  if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(canvas);
  else window.addEventListener("resize", onResize);

  const onMotionChange = () => { motionQuery.matches ? (stop(), refresh()) : start(); };
  motionQuery.addEventListener ? motionQuery.addEventListener("change", onMotionChange) : motionQuery.addListener(onMotionChange);

  build();
  refresh();
  start();
})();
