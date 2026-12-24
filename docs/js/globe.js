/* Title card: the works cited in the survey on a slowly turning globe. Each area of the survey is named as it comes to the front. Drag to spin it, click to open the paper map.
   Data: data/globe.json, built by docs/build_site_data.py. Without it, the still image in the page stays. */
(() => {
  const link = document.querySelector("[data-globe]");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!link || !ctx) return;

  const COLOUR = "75, 53, 163";
  const TURN = (2 * Math.PI) / 60000;   // one turn a minute
  const TILT = 0.32;
  const STEPS = 10;                     // points per line
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let dots, lines, areas, size = 0, yaw = 1.1, pitch = TILT, onScreen = false, frame = 0, last = 0, drag = null, dragged = false;

  // points of a line that follows the sphere and rises a little above it
  function arc(a, b) {
    const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) || 1e-6;
    return Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS, s = Math.sin(angle);
      const u = Math.sin((1 - t) * angle) / s, v = Math.sin(t * angle) / s, lift = 1 + 0.04 * angle * Math.sin(Math.PI * t);
      return [0, 1, 2].map((k) => (u * a[k] + v * b[k]) * lift);
    });
  }

  function draw() {
    const r = size * 0.46, c = size / 2;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const turn = ([x, y, z]) => {   // screen x, screen y, depth (1 = nearest)
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      return [c + r * x1, c - r * (y * cp - z1 * sp), y * sp + z1 * cp];
    };
    ctx.clearRect(0, 0, size, size);
    ctx.lineWidth = 1;
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.strokeStyle = `rgba(${COLOUR}, 0.2)`;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    lines.forEach((points) => {
      const p = points.map(turn), depth = p[STEPS / 2][2];
      ctx.strokeStyle = `rgba(${COLOUR}, ${depth > 0 ? 0.2 + 0.32 * depth : 0.08})`;
      ctx.beginPath();
      p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    });
    dots.map((d) => [turn(d), d[3]]).sort((a, b) => a[0][2] - b[0][2]).forEach(([[x, y, z], links]) => {
      const front = z > 0;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.75, size / 460) * (2.1 + 0.62 * Math.sqrt(links)) * (0.8 + 0.25 * z), 0, 2 * Math.PI);
      ctx.fillStyle = `rgba(${COLOUR}, ${front ? 0.6 + 0.4 * z : 0.16})`;
      ctx.fill();
      if (front) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * Math.min(1, 3 * z)})`;
        ctx.stroke();
      }
    });

    // area names, fading in toward the front and out toward the edge
    const font = Math.max(13, size / 29);
    ctx.font = `600 ${font}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    areas.map(([name, ...at]) => [name, turn(at)]).filter(([, p]) => p[2] > 0.35).forEach(([name, [x, y, z]]) => {
      ctx.globalAlpha = Math.min(1, (z - 0.35) / 0.25);
      ctx.lineWidth = font * 0.45;
      ctx.strokeStyle = "rgba(236, 226, 255, 0.92)";
      ctx.strokeText(name, x, y);
      ctx.fillStyle = "#1f1147";
      ctx.fillText(name, x, y);
    });
    ctx.globalAlpha = 1;
  }

  const moving = () => onScreen && !document.hidden && !still.matches;
  function tick(now) {
    frame = 0;
    if (!moving()) return;
    const passed = Math.min(now - last, 50);
    last = now;
    if (!drag) {
      yaw += TURN * passed;
      pitch += (TILT - pitch) * passed * 0.001;   // ease back upright after a drag
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame && moving()) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const width = link.clientWidth - parseFloat(getComputedStyle(link).paddingLeft) - parseFloat(getComputedStyle(link).paddingRight);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    size = width;
    canvas.width = canvas.height = Math.round(width * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function start(data) {
    dots = data.dots;
    areas = data.areas;
    lines = data.lines.map(([a, b]) => arc(dots[a], dots[b]));
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Globe of the works cited in the survey and their connections");
    link.querySelector("img").replaceWith(canvas);
    document.fonts.ready.then(() => draw());
    link.draggable = false;
    resize();
    new ResizeObserver(resize).observe(link);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; wake(); }).observe(link);
    document.addEventListener("visibilitychange", wake);
    still.addEventListener("change", wake);

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, yaw, pitch };
      dragged = false;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) dragged = true;
      if (!dragged) return;
      yaw = drag.yaw + dx * (2.2 / size);
      pitch = Math.max(-1.2, Math.min(1.2, drag.pitch + dy * (2.2 / size)));
      if (!frame) draw();
    });
    const release = () => (drag = null);
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    link.addEventListener("dragstart", (e) => e.preventDefault());
    link.addEventListener("click", (e) => { if (dragged) e.preventDefault(); dragged = false; });
  }

  fetch("data/globe.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(start).catch(() => {});
})();
