/* Paper map. Large colored dots are topics and small gray dots are the works cited in the survey.
   A work is pulled toward its topics and toward the works it connects to: similar abstracts, cited together, or a detector
   and a benchmark it uses. A topic sits in the middle of its own works, so related topics end up near each other.
   Thin gray lines join connected works, tinted ones join a work to its topic; picking a work or a topic draws its own. Data: data/map.json, built by docs/build_site_data.py. */
(() => {
  const byIdEl = (id) => document.getElementById(id);
  const svg = d3.select("#map");
  const stage = byIdEl("map-stage"), results = byIdEl("results"), card = byIdEl("paper-card"), banner = byIdEl("banner");
  const tip = byIdEl("map-tip"), legend = byIdEl("map-legend"), search = byIdEl("search"), openOnly = byIdEl("f-open");
  const selects = { area: byIdEl("f-area"), year: byIdEl("f-year"), code: byIdEl("f-code") };
  const kindBoxes = [...document.querySelectorAll("[data-kind]")];
  const KIND = { similar: "Similar abstract", cited: "Cited together", tested: "Detector and benchmark" };
  const SX = 960, SY = 760;

  const root = svg.append("g");
  const L = {};
  ["far", "web", "ties", "links", "spokes", "edges", "cats", "dots", "hits", "topics", "names"].forEach((k) => (L[k] = root.append("g")));
  let scale = 1;
  const zoom = d3.zoom().scaleExtent([0.4, 8]).on("zoom", (e) => {
    scale = e.transform.k;
    root.attr("transform", e.transform);
    placeText();
  });
  svg.call(zoom).on("dblclick.zoom", null);

  let areas, topics, topicBy, papers, byId, edges, links;
  // selection drives the list and the map; hover only touches the map
  const sel = { area: null, topic: null, paper: null };

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const DOT = 3.6;
  const hubR = (t) => 5 + 1.9 * Math.sqrt(t.size);
  const hasCode = (p, group, code, value) => (group === "gen" ? (p.gen || []).some((g) => g[code] === value) : p[group]?.[code] === value);
  // names used in the paper's tables; group limits them to detectors, benchmarks or generators
  const names = (p, group) => ["det", "ben", "gen"].filter((g) => !group || g === group).flatMap((g) => p[g] || []).map((x) => x.name).join(", ");
  const label = (p) => {
    const name = (p.ben || p.det || p.gen?.[0])?.name || `${p.authors} ${p.year}`;
    return name.length > 26 ? `${name.slice(0, 25)}…` : name;
  };
  const kindOn = (k) => kindBoxes.find((b) => b.dataset.kind === k).checked;

  function filtered() {
    const q = search.value.trim().toLowerCase();
    return papers.filter((p) => {
      if (selects.area.value && p.area !== selects.area.value) return false;
      if (selects.year.value && String(p.year) !== selects.year.value) return false;
      if (selects.code.value && !hasCode(p, ...selects.code.value.split(":"))) return false;
      if (openOnly.checked && !p.code && !p.data) return false;
      return !q || q.split(/\s+/).every((w) => `${p.title} ${p.authors} ${p.venue} ${names(p)}`.toLowerCase().includes(w));
    });
  }
  const filtersOn = () => !!(search.value.trim() || openOnly.checked || Object.values(selects).some((s) => s.value));

  /* ---------------- layout (once) ---------------- */
  function layout(data) {
    areas = data.components;
    topics = areas.flatMap((a) => a.categories.map((c) => ({ ...c, area: a.name, about: a.about, colour: a.colour, x: c.x * SX, y: c.y * SY, x0: c.x * SX, y0: c.y * SY })));
    topicBy = Object.fromEntries(topics.map((t) => [t.code, t]));
    const rand = d3.randomLcg(3);
    papers = data.papers.map((p) => {
      const mine = p.topics.map((c) => topicBy[c]);
      return { ...p, colour: mine[0].colour, mine, near: [], x: d3.mean(mine, (t) => t.x) + (rand() - 0.5) * 24, y: d3.mean(mine, (t) => t.y) + (rand() - 0.5) * 24 };
    });
    byId = Object.fromEntries(papers.map((p) => [p.id, p]));
    edges = data.edges.map((e) => ({ ...e, source: byId[e.a], target: byId[e.b] }));
    edges.forEach((e) => { e.source.near.push({ p: e.target, e }); e.target.near.push({ p: e.source, e }); });
    papers.forEach((p) => (p.degree = new Set(p.near.map((n) => n.p.id)).size));
    topics.forEach((t) => {   // the works a topic is the home of
      t.own = papers.filter((p) => p.topics.slice(0, p.own).includes(t.code));
      if (!t.own.length) t.own = papers.filter((p) => p.topics.includes(t.code));
      t.size = t.own.length;
    });
    // 1. topics: the more their works connect, the closer they sit, with room for their works and names
    linkTopics();
    d3.forceSimulation(topics).randomSource(d3.randomLcg(1))
      .force("links", d3.forceLink(links.map((l) => ({ source: l.a, target: l.b, n: l.n }))).distance(70).strength((l) => Math.min(0.3, 0.02 * l.n)))
      .force("x", d3.forceX((t) => t.x0).strength(0.07)).force("y", d3.forceY((t) => t.y0).strength(0.09))   // areas keep their side
      .force("room", d3.forceCollide((t) => Math.max(hubR(t) + 14 + 7 * Math.sqrt(t.own.length), 18 + 3.4 * t.short.length)).iterations(4))
      .stop().tick(400);
    topics.forEach((t) => { t.fx = t.x; t.fy = t.y; });
    // 2. works: around their topics, leaning toward the works they connect to, each group centred on its topic
    papers.forEach((p) => { p.x = d3.mean(p.mine.slice(0, p.own), (t) => t.x) + (rand() - 0.5) * 30; p.y = d3.mean(p.mine.slice(0, p.own), (t) => t.y) + (rand() - 0.5) * 30; });
    const spokes = papers.flatMap((p) => p.mine.map((t, i) => ({ source: p, target: t, pull: i < p.own ? 0.3 / p.own : 0.02 })));
    const pull = { similar: (e) => 0.02 + 0.3 * e.w, cited: () => 0.04, tested: () => 0.006 };
    const centre = () => topics.filter((t) => t.own.length > 1).forEach((t) => {
      const dx = (t.x - d3.mean(t.own, (p) => p.x)) * 0.35, dy = (t.y - d3.mean(t.own, (p) => p.y)) * 0.35;
      t.own.forEach((p) => { p.x += dx / p.own; p.y += dy / p.own; });
    });
    d3.forceSimulation([...topics, ...papers]).randomSource(rand)
      .force("spokes", d3.forceLink(spokes).distance((l) => hubR(l.target) + 12).strength((l) => l.pull))
      .force("alike", d3.forceLink(edges.map((e) => ({ source: e.source, target: e.target, e }))).distance(30).strength((l) => pull[l.e.kind](l.e)))
      .force("apart", d3.forceManyBody().strength((d) => (d.short ? 0 : -10)).distanceMax(70))
      .force("centre", centre)
      .force("collide", d3.forceCollide((d) => (d.short ? hubR(d) + 6 : DOT + 3.2)).iterations(3))
      .stop().tick(400);
    [...topics, ...papers].forEach((d, i) => Object.assign(d, { hx: d.x, hy: d.y, turn: i * 2.4 }));
    topics.forEach((t) => (t.fs = 11 + 3.5 * Math.min(1, t.size / 25)));
  }

  // lines between topics: how many of their works connect through the visible kinds of line
  function linkTopics() {
    const n = new Map();
    const seen = new Set();
    edges.filter((e) => kindOn(e.kind)).forEach((e) => {
      const [a, b] = [e.source.topics[0], e.target.topics[0]].sort(), pair = [e.a, e.b].sort().join();
      if (a === b || seen.has(pair)) return;
      seen.add(pair);
      n.set(`${a} ${b}`, (n.get(`${a} ${b}`) || 0) + 1);
    });
    links = [...n].map(([k, count]) => ({ a: topicBy[k.split(" ")[0]], b: topicBy[k.split(" ")[1]], n: count })).filter((l) => l.n > 1);
  }

  /* ---------------- map drawing ---------------- */
  const curve = (a, b, bend = 0.18) => {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    return `M${a.x},${a.y}Q${mx - bend * (b.y - a.y)},${my + bend * (b.x - a.x)} ${b.x},${b.y}`;
  };

  function drawLinks() {
    const most = d3.max(links, (l) => l.n) || 1;
    L.links.selectAll("path").data(links, (l) => `${l.a.code} ${l.b.code}`).join("path").attr("class", "pm-link").attr("d", (l) => curve(l.a, l.b))
      .attr("stroke", (l) => (l.a.area === l.b.area ? l.a.colour : d3.interpolateRgb(l.a.colour, l.b.colour)(0.5)))
      .attr("stroke-width", (l) => 0.6 + 3 * (l.n / most)).style("--o", (l) => 0.14 + 0.4 * (l.n / most));
  }

  // Lines at rest, a few long paths: connected works (long lines fainter) and each work to its topic
  const line = (a, b) => `M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
  const lines = (es) => es.map((e) => line(e.source, e.target)).join("");
  let near = [], far = [];
  function drawWeb() {
    const pairs = new Map(edges.filter((e) => kindOn(e.kind)).map((e) => [[e.a, e.b].sort().join(), e]));
    near = []; far = [];
    pairs.forEach((e) => (Math.hypot(e.source.hx - e.target.hx, e.source.hy - e.target.hy) < 130 ? near : far).push(e));
    L.web.selectAll("path").data([0]).join("path").attr("class", "pm-web").attr("d", lines(near));
    L.far.selectAll("path").data([0]).join("path").attr("class", "pm-web is-far").attr("d", lines(far));
  }
  const ties = (a) => papers.filter((p) => p.area === a.name).map((p) => line(p.mine[0], p)).join("");

  // At rest each topic sways with its works, and their lines follow. It stops while something is pointed at or picked.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let seen = true, clock = 0, last = 0;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(stage);
  const SWAY = 2.5;
  const sway = (d, size, speed) => [size * Math.sin(clock * speed + d.turn), size * Math.cos(clock * speed * 0.8 + d.turn * 1.7)];
  function drift(now) {
    requestAnimationFrame(drift);
    if (now - last < 32) return;
    const step = Math.min(now - last, 60);
    last = now;
    if (focus || !seen || still.matches) return;
    clock += step / 1000;
    const grow = Math.min(1, clock / 3);   // starts from the resting places
    topics.forEach((t) => { [t.dx, t.dy] = sway(t, SWAY * grow, 0.5); t.x = t.hx + t.dx; t.y = t.hy + t.dy; });
    papers.forEach((p) => {
      const [dx, dy] = sway(p, SWAY * grow, 0.7);
      p.x = p.hx + p.mine[0].dx + dx; p.y = p.hy + p.mine[0].dy + dy;
    });
    [L.dots, L.hits, L.cats].forEach((g) => g.selectAll("circle").attr("cx", (d) => d.x).attr("cy", (d) => d.y));
    L.web.select("path").attr("d", lines(near));
    L.far.select("path").attr("d", lines(far));
    L.ties.selectAll("path").attr("d", ties);
    L.topics.selectAll("text").attr("transform", (t) => `translate(${t.x - t.lx},${t.y - t.ly})`);
  }

  function draw() {
    drawWeb();
    L.ties.selectAll("path").data(areas).join("path").attr("class", "pm-ties").attr("stroke", (a) => a.colour).attr("d", ties);
    drawLinks();
    L.cats.selectAll("circle").data(topics).join("circle").attr("class", "pm-cat")
      .attr("cx", (t) => t.x).attr("cy", (t) => t.y).attr("r", hubR).attr("fill", (t) => t.colour)
      .on("pointerenter", (e, t) => { if (!sel.paper) paint(focusTopic(t.code)); showTip(e, `<b>${esc(t.name)}</b><br><span>${esc(t.area)}</span>`); })
      .on("pointermove", moveTip)
      .on("pointerleave", () => { paint(restFocus()); tip.hidden = true; })
      .on("click", (e, t) => { tip.hidden = true; selectTopic(t.code, true); });
    L.dots.selectAll("circle").data(papers).join("circle").attr("class", "pm-dot").attr("cx", (p) => p.x).attr("cy", (p) => p.y).attr("r", DOT);
    L.hits.selectAll("circle").data(papers).join("circle").attr("class", "pm-hit").attr("cx", (p) => p.x).attr("cy", (p) => p.y).attr("r", DOT + 2.5)
      .on("pointerenter", (e, p) => { if (!sel.paper) paint(focusPaper(p)); showTip(e, `<b>${esc(p.title)}</b><br><span>${esc(p.authors)} · ${p.year}</span>`); })
      .on("pointermove", moveTip)
      .on("pointerleave", () => { paint(restFocus()); tip.hidden = true; })
      .on("click", (e, p) => selectPaper(p.id, false));
    L.topics.selectAll("text").data(topics).join("text").attr("class", "pm-topic").text((t) => t.short);
    legend.innerHTML = areas.map((a) => `<span><i style="background:${a.colour}"></i>${esc(a.name)}</span>`).join("");
  }

  /* ---------------- map state ---------------- */
  // focus = {papers, topics, centre | topic}; null = everything at rest
  const focusPaper = (p) => ({ centre: p, topics: new Set(p.topics.slice(0, p.own)), papers: new Set([p.id, ...connected(p).map((c) => c.p.id)]) });
  function focusTopic(code) {
    const near = links.filter((l) => l.a.code === code || l.b.code === code).map((l) => (l.a.code === code ? l.b.code : l.a.code));
    return { topic: code, topics: new Set([code, ...near]), papers: new Set(papers.filter((p) => p.topics.includes(code)).map((p) => p.id)) };
  }
  function restFocus() {
    if (sel.paper) return focusPaper(byId[sel.paper]);
    if (filtersOn()) return { topics: new Set(), papers: new Set(filtered().map((p) => p.id)) };
    if (sel.topic) return focusTopic(sel.topic);
    if (!sel.area) return null;
    return { area: sel.area, topics: new Set(topics.filter((t) => t.area === sel.area).map((t) => t.code)), papers: new Set(papers.filter((p) => p.area === sel.area).map((p) => p.id)) };
  }

  let focus = null;
  function paint(f) {
    focus = f;
    const on = (p) => !!f && f.papers.has(p.id);
    L.dots.selectAll("circle").classed("is-dim", (p) => !!f && !on(p)).classed("is-on", on).classed("is-sel", (p) => !!f && f.centre === p)
      .style("fill", (p) => (on(p) && f.centre !== p ? p.colour : null)).attr("r", (p) => (f?.centre === p ? DOT + 3.4 : on(p) ? DOT + 1 : DOT));
    L.cats.selectAll("circle").classed("is-dim", (t) => !!f && !f.topics.has(t.code)).classed("is-sel", (t) => sel.topic === t.code);
    const inside = (l) => (f.topic ? l.a.code === f.topic || l.b.code === f.topic : !!f.area && l.a.area === f.area && l.b.area === f.area);
    L.links.selectAll("path").classed("is-dim", (l) => !!f && !inside(l)).classed("is-on", (l) => !!f && inside(l));
    L.links.classed("is-rest", !f);
    if (f) L.links.selectAll("path").attr("d", (l) => curve(l.a, l.b));   // topics may have moved since
    [L.web, L.far, L.ties].forEach((g) => g.selectAll("path").classed("is-dim", !!f));
    // a picked topic is joined to its own works
    L.spokes.selectAll("path").data(f?.topic ? [0] : []).join("path").attr("class", "pm-spokes").attr("stroke", () => topicBy[f.topic].colour)
      .attr("d", () => topicBy[f.topic].own.map((p) => line(topicBy[f.topic], p)).join(""));
    const mine = f?.centre ? f.centre.near.filter((n) => kindOn(n.e.kind)) : [];
    L.edges.selectAll("path").data(mine, (n) => `${n.e.a} ${n.e.b} ${n.e.kind}`).join("path").attr("class", (n) => `pm-edge is-${n.e.kind}`)
      .attr("d", (n) => curve(f.centre, n.p, { similar: 0.1, cited: 0.16, tested: 0.22 }[n.e.kind]));
    // names of the works only once one is picked: on hover the tooltip says enough
    L.names.selectAll("text").data(f?.centre && sel.paper ? papers.filter(on) : [], (p) => p.id).join("text").attr("class", "pm-name").text(label);
    placeText();
  }

  // Names first, then topics. Each text takes the first free side of its dot, and stays hidden if there is none.
  function placeText() {
    const taken = [], view = d3.zoomTransform(svg.node()), small = stage.clientWidth <= 720;
    const cut = (b) => small && (b.x0 + view.x < 0 || b.x1 + view.x > stage.clientWidth);   // runs off a phone's edge
    const hits = (b, all = true) => taken.some((o) => (all || !o.work) && b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    const put = (el, d, size, radii, words, force) => {
      const w = words.length * size * 0.56, h = size * 1.15, gapX = 2 + (focus ? 0 : SWAY * scale), x = d.x * scale, y = d.y * scale;
      const spots = radii.map((r) => r * scale + 4).flatMap((gap) => [["middle", 0, gap + h * 0.75], ["middle", 0, -gap], ["start", gap, h * 0.32], ["end", -gap, h * 0.32]]);
      const boxes = spots.map(([a, dx, dy]) => {
        const x0 = x + dx - (a === "middle" ? w / 2 : a === "end" ? w : 0);
        return { a, dx, dy, x0: x0 - gapX, x1: x0 + w + gapX, y0: y + dy - h * 0.8, y1: y + dy + h * 0.25 };
      });
      const box = boxes.find((b) => !hits(b) && !cut(b)) || (d.short && boxes.find((b) => !hits(b, false) && !cut(b))) || (force ? boxes[0] : null);
      el.style.display = box ? "" : "none";
      if (!box) return;
      taken.push(box);
      d3.select(el).attr("x", d.x + box.dx / scale).attr("y", d.y + box.dy / scale).attr("text-anchor", box.a).attr("font-size", size / scale).attr("stroke-width", 3.5 / scale);
    };
    const dots = focus ? papers.filter((p) => focus.papers.has(p.id)) : papers;   // text keeps off the dots
    dots.forEach((p) => { const r = (DOT + 0.5) * scale; taken.push({ work: true, x0: p.x * scale - r, x1: p.x * scale + r, y0: p.y * scale - r, y1: p.y * scale + r }); });
    topics.filter((t) => !focus || focus.topics.has(t.code)).forEach((t) => {
      const r = hubR(t) * scale;
      taken.push({ x0: t.x * scale - r, x1: t.x * scale + r, y0: t.y * scale - r, y1: t.y * scale + r });
    });
    const rank = (p) => (p.id === hot ? 2e6 : p.id === sel.paper ? 1e6 : p.degree);
    L.names.selectAll("text").nodes().sort((a, b) => rank(b.__data__) - rank(a.__data__)).forEach((el) => {
      const p = el.__data__;
      put(el, p, 12, [p.id === sel.paper ? DOT + 3.4 : DOT + 1], label(p), p.id === hot || p.id === sel.paper);
    });
    const picked = (t) => (focus?.topic === t.code ? 1e6 : t.size);
    L.topics.selectAll("text").nodes().sort((a, b) => picked(b.__data__) - picked(a.__data__)).forEach((el) => {
      const t = el.__data__;
      Object.assign(t, { lx: t.x, ly: t.y });
      el.removeAttribute("transform");
      if (focus && (focus.centre || !focus.topics.has(t.code))) el.style.display = "none";
      else put(el, t, t.fs * Math.min(1.25, Math.max(1, Math.sqrt(scale))), [hubR(t), hubR(t) + 14 + DOT], t.short, focus?.topic === t.code || stage.clientWidth > 900);
    });
  }
  let hot = null;   // a work pointed at in the card's list

  // works connected to p through the visible kinds of line, strongest first
  function connected(p) {
    const by = new Map();
    p.near.filter((n) => kindOn(n.e.kind)).forEach((n) => by.set(n.p, [...(by.get(n.p) || []), n.e]));
    const score = (es) => es.length * 10 + d3.sum(es, (e) => (e.kind === "similar" ? e.w : 0));
    return [...by].map(([q, es]) => ({ p: q, es })).sort((a, b) => score(b.es) - score(a.es) || b.p.year - a.p.year);
  }

  /* ---------------- list ---------------- */
  function paperRow(p) {
    const group = selects.code.value.split(":")[0];
    return `<li><button type="button" data-paper="${p.id}" class="pm-paper${sel.paper === p.id ? " is-sel" : ""}">
      <span class="t">${esc(p.title)}</span>
      <span class="m">${group ? `<b>${esc(names(p, group))}</b> · ` : ""}${esc(p.authors)} · ${p.year}</span></button></li>`;
  }

  function topicCard(t) {
    const open = sel.topic === t.code;
    return `<article class="pm-cat-card${open ? " is-open is-sel" : ""}" style="--c:${t.colour}">
      <button type="button" class="pm-cat-head" data-topic="${t.code}" aria-expanded="${open}">
        <span class="pm-cat-name"><span class="pm-caret" aria-hidden="true">${open ? "▾" : "▸"}</span>${esc(t.name)}</span>
      </button>
      ${open ? `<ul class="pm-papers">${papers.filter((p) => p.topics.includes(t.code)).map(paperRow).join("")}</ul>` : ""}
    </article>`;
  }

  function renderList() {
    if (filtersOn()) {   // flat list of matching works
      const rows = filtered();
      results.innerHTML = `<p class="pm-count">${rows.length ? `<b>${rows.length}</b> ${rows.length === 1 ? "match" : "matches"}` : "No work matches."}
        <button type="button" class="pm-reset" data-reset>Clear filters</button></p><ul class="pm-papers flat">${rows.map(paperRow).join("")}</ul>`;
      return;
    }
    results.innerHTML = areas.map((a) => {
      const open = sel.area === a.name;
      return `<article class="pm-part${open ? " is-open" : ""}" style="--c:${a.colour}">
        <button type="button" class="pm-part-head" data-area="${esc(a.name)}" aria-expanded="${open}">
          <span class="pm-part-name"><span class="pm-caret" aria-hidden="true">${open ? "▾" : "▸"}</span>${esc(a.name)}</span>
        </button>
        ${open ? `<div class="pm-cat-grid">${topics.filter((t) => t.area === a.name).map(topicCard).join("")}</div>` : ""}
      </article>`;
    }).join("");
  }

  function renderBanner() {
    const t = topicBy[sel.topic], a = areas.find((x) => x.name === sel.area);
    banner.hidden = filtersOn() || !(t || a);
    if (banner.hidden) { banner.innerHTML = ""; return; }
    const sub = t?.what ? `<i>Forensic traces.</i> ${esc(t.what)}` : esc((t || a).about);
    banner.innerHTML = `<div><b>${esc((t || a).name)}</b><span>${sub}</span></div><button type="button" class="pm-clear">× Clear</button>`;
  }

  function refresh() { renderList(); renderBanner(); paint(restFocus()); }

  /* ---------------- selection ---------------- */
  function closeCard() { sel.paper = null; card.hidden = true; }

  function selectArea(name) {
    sel.area = sel.area === name ? null : name;
    sel.topic = null; closeCard(); refresh();
    if (sel.area) zoomTo(papers.filter((p) => p.area === name)); else fit();
  }

  function selectTopic(code, fromMap) {
    if (fromMap && filtersOn()) resetFilters();
    sel.topic = sel.topic === code ? null : code;
    sel.area = topicBy[code].area; closeCard(); refresh();
    zoomTo(sel.topic ? [...topics.filter((t) => focus.topics.has(t.code)), ...papers.filter((p) => p.topics[0] === code)] : papers.filter((p) => p.area === sel.area), 1.8);
    if (sel.topic && fromMap) results.querySelector(`[data-topic="${code}"]`)?.scrollIntoView({ block: "nearest" });
  }

  // A1-A5b codes of a work, one group per code value
  function codeRow(kind, items, words) {
    return items.map((it) => `<dt>${kind}</dt><dd class="codes"><b>${esc(it.name)}</b>${Object.entries(words).map(([v, w]) => {
      const cs = ["A1", "A2", "A3", "A4", "A5a", "A5b"].filter((c) => it[c] === v);
      return cs.length ? `<span class="code-${v.replace("/", "")}">${cs.map((c) => `<i>${c}</i>`).join("")} ${w}</span>` : "";
    }).join("")}</dd>`).join("");
  }

  function renderCard(p) {
    const tag = (code) => `<span class="tag" style="--tag:${topicBy[code].colour}">${esc(topicBy[code].name)}</span>`;
    const why = (es) => es.map((e) => KIND[e.kind] + (e.why ? `: ${esc(e.why)}` : "")).join(" · ");
    const near = connected(p);
    card.innerHTML = `<button class="close" type="button" aria-label="Close">×</button>
      <h3>${esc(p.title)}</h3>
      <p class="meta">${esc(p.authors)} · ${p.year}${p.venue ? ` · ${esc(p.venue)}` : ""}</p>
      <p class="card-links">${[["link", "Open paper"], ["code", "Code"], ["data", "Data"]].filter(([k]) => p[k]).map(([k, t]) => `<a class="open" href="${esc(p[k])}" target="_blank" rel="noopener">${t} ↗</a>`).join("")}</p>
      <dl>
        <dt>Topic</dt><dd class="tags">${p.topics.map(tag).join("")}</dd>
        ${p.det ? codeRow("Detector", [p.det], { M: "mitigates", D: "depends on", "n/a": "not applicable" }) : ""}
        ${p.ben ? codeRow("Benchmark", [p.ben], { C: "controlled", U: "uncontrolled", N: "absent" }) : ""}
        ${p.gen ? codeRow("Generator", p.gen, { holds: "holds", partly: "partly holds", fails: "does not hold" }) : ""}
      </dl>
      ${near.length ? `<h4>Connected works</h4><ul class="connected">${near.map((n) => `<li><button type="button" data-near="${n.p.id}">${esc(n.p.title)}<small>${why(n.es)}</small></button></li>`).join("")}</ul>` : ""}`;
    card.hidden = false;
    card.scrollTop = 0;
  }

  function selectPaper(id, fromList) {
    sel.paper = id;
    hot = null;
    renderCard(byId[id]);
    tip.hidden = true;
    results.querySelectorAll(".pm-paper").forEach((b) => b.classList.toggle("is-sel", b.dataset.paper === id));
    paint(restFocus());
    if (fromList && stage.getBoundingClientRect().bottom < 200) stage.scrollIntoView({ block: "center" });   // small screens: the map is above the list
    zoomTo([byId[id], ...connected(byId[id]).map((c) => c.p)], 2.4);
  }

  function resetFilters() {
    search.value = ""; openOnly.checked = false;
    Object.values(selects).forEach((s) => (s.value = ""));
  }

  /* ---------------- zoom and tooltip ---------------- */
  function zoomTo(nodes, maxK = 2.6, duration = 600) {
    if (!nodes.length) return;
    let { width, height } = stage.getBoundingClientRect();
    const wide = width > 720, top = banner.hidden ? 0 : banner.offsetHeight + 10;
    if (!card.hidden) {   // keep clear of the card: beside it on wide screens, above it on small ones
      if (wide) width -= card.offsetWidth + 16; else height -= card.offsetHeight;
    }
    height -= top + 40;   // the banner above and the legend below
    const [x0, x1] = d3.extent(nodes, (n) => n.x), [y0, y1] = d3.extent(nodes, (n) => n.y);
    const k = Math.min(maxK, (width - 110) / (x1 - x0 + 30), (height - 50) / (y1 - y0 + 30));
    const t = d3.zoomIdentity.translate(width / 2 - (k * (x0 + x1)) / 2, top + height / 2 - (k * (y0 + y1)) / 2).scale(k);
    (duration ? svg.transition().duration(duration) : svg).call(zoom.transform, t);
  }
  const fit = (duration = 600) => zoomTo([...topics, ...papers], 1.6, duration);

  function showTip(e, html) { tip.innerHTML = html; tip.hidden = false; moveTip(e); }
  function moveTip(e) {
    const r = stage.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
    if (x + w > r.width - 8) x = e.clientX - r.left - w - 14;
    if (y + h > r.height - 8) y = e.clientY - r.top - h - 14;
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${y}px`;
  }

  /* ---------------- boot ---------------- */
  d3.json("data/map.json").then((data) => {
    layout(data);
    draw();
    const fill = (s, vals) => vals.forEach((v) => s.insertAdjacentHTML("beforeend", `<option value="${esc(v)}">${esc(v)}</option>`));
    fill(selects.area, areas.map((a) => a.name));
    fill(selects.year, [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a));
    refresh();
    requestAnimationFrame(() => { fit(0); requestAnimationFrame(drift); });
    let timer;
    window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => fit(0), 150); });
  });

  const applyFilters = () => { closeCard(); refresh(); if (filtersOn()) zoomTo(filtered(), 1.8); else fit(); };
  results.addEventListener("click", (e) => {
    if (e.target.closest("[data-reset]")) { resetFilters(); return applyFilters(); }
    const hit = e.target.closest("[data-paper], [data-topic], [data-area]");
    if (!hit) return;
    if (hit.dataset.paper) selectPaper(hit.dataset.paper, true);
    else if (hit.dataset.topic) selectTopic(hit.dataset.topic, false);
    else selectArea(hit.dataset.area);
  });
  card.addEventListener("click", (e) => {
    const near = e.target.closest("[data-near]");
    if (near) selectPaper(near.dataset.near, true);
    else if (e.target.closest(".close")) { closeCard(); refresh(); }
  });
  card.addEventListener("pointerover", (e) => {
    const id = e.target.closest("[data-near]")?.dataset.near || null;
    if (id === hot) return;
    hot = id;
    L.dots.selectAll("circle").classed("is-hot", (p) => p.id === hot);
    placeText();
  });
  card.addEventListener("pointerleave", () => { hot = null; L.dots.selectAll("circle").classed("is-hot", false); placeText(); });
  banner.addEventListener("click", (e) => {
    if (!e.target.closest(".pm-clear")) return;
    sel.area = sel.topic = null; closeCard(); refresh(); fit();
  });
  Object.values(selects).forEach((s) => s.addEventListener("change", applyFilters));
  openOnly.addEventListener("change", applyFilters);
  let typing;
  search.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(applyFilters, 150); });
  kindBoxes.forEach((b) => b.addEventListener("change", () => { linkTopics(); drawLinks(); drawWeb(); if (sel.paper) renderCard(byId[sel.paper]); paint(restFocus()); }));
  svg.on("click", (e) => { if (e.target === svg.node() && sel.paper) { closeCard(); refresh(); } });
  byIdEl("zoom-in").addEventListener("click", () => svg.transition().call(zoom.scaleBy, 1.4));
  byIdEl("zoom-out").addEventListener("click", () => svg.transition().call(zoom.scaleBy, 1 / 1.4));
  byIdEl("zoom-fit").addEventListener("click", () => fit());
})();
