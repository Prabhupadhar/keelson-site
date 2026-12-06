// Homepage motion (home.css). Nothing here is needed to read the page: without script, on phones and with reduced motion
// everything is shown, still. Three parts: the hero's colour ribbon, the pinned story (sets --p from 0 to 1 while you scroll
// past it) and the live strip (five real screens from the FieldFlow sample that loop while they are on screen).
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, wide = matchMedia("(min-width: 901px)");
  const $ = id => document.getElementById(id), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // ---- the hero's ribbon: a few hundred thin curves, blue to orange to pink to violet. Decorative, drawn once
  const rb = $("s-ribbon");
  function ribbon() {
    if (!rb) return; const r = rb.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = rb.width = r.width * dpr, H = rb.height = r.height * dpr, c = rb.getContext("2d");
    const cols = ["#9ec5ff", "#7aa7ff", "#ffb347", "#ff8a1f", "#ff6a3d", "#ff5fa2", "#f96bee", "#b14bff", "#7a5cff"];
    c.lineWidth = 1.6 * dpr;
    for (let i = 0; i < 320; i++) { const t = i / 320; c.strokeStyle = cols[Math.min(8, Math.floor(t * 9))]; c.globalAlpha = .07 + .11 * Math.sin(t * Math.PI);
      const x0 = W * (.25 + t * .55); c.beginPath(); c.moveTo(x0, -20); c.bezierCurveTo(x0 + W * .2, H * (.45 + t * .1), W * (.8 + t * .1), H * .7, W * (1.02 + t * .05), H * 1.05); c.stroke(); }
  }
  ribbon(); let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(ribbon, 200); });

  // ---- the pinned story
  const story = $("story"), say = $("s-say");
  if (say) { const w = say.textContent.trim().split(/\s+/); say.innerHTML = w.map((x, i) => `<span class="w${i >= w.length - 4 ? " last" : ""}">${x.replace(/[&<>]/g, "")}</span>`).join(" "); }
  const words = say ? [...say.querySelectorAll(".w")] : [];
  function onScroll() {
    if (!story.classList.contains("on")) return;
    const r = story.getBoundingClientRect(), p = cl(-r.top / (r.height - innerHeight));
    story.style.setProperty("--p", p.toFixed(4));
    const lit = Math.floor(words.length * cl((p - .5) / .3));
    words.forEach((w, i) => { w.classList.toggle("on", i < lit && !w.classList.contains("last")); w.classList.toggle("ac", i < lit && w.classList.contains("last")); });
    story.classList.toggle("dark-on", p > .48);
  }
  function setStory() { if (!story) return; story.classList.toggle("on", !still && wide.matches); if (!story.classList.contains("on")) story.style.removeProperty("--p"); onScroll(); }
  if (story) { setStory(); wide.addEventListener("change", setStory); addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); }

  // ---- the live strip. Every figure below is what the app works out for the FieldFlow sample (tests/web/home-strip-data.js)
  const S = {
    since: "16 Feb 2027", counts: [["Added", 1], ["Removed", 1], ["Finish later", 15], ["Milestones moved", 4]],
    sentence: "Since 16 Feb, 15 tasks finish later and 4 milestones moved; the finish is 13 working days after the baseline.",
    moves: [["User acceptance testing", "Nadia Brooks", "5 May", "7 May", 2, 0], ["UAT sign-off", "Alex Morgan", "11 May", "13 May", 2, 1], ["Performance testing", "Sam Patel", "11 May", "13 May", 2, 0],
      ["Cutover rehearsal", "Tom Ellis", "14 May", "18 May", 2, 0], ["Go-live", "Alex Morgan", "18 May", "20 May", 2, 1], ["Final data migration", "Sam Patel", "18 May", "20 May", 2, 0]],
    message: "Here is where FieldFlow stands as of 23 Feb 2027.\nStatus: Amber, at risk. Finish 13 days late.\nForecast finish: 3 Jun 2027, 13 working days after the baseline of 17 May 2027.\nProgress: 48% complete against 48% expected by now; 13 of 34 tasks done.\nNext milestone: SIT exit, 19 Apr 2027.\nDue in the next 10 working days (3):\n- Extract legacy CRM data (24 Feb, Grace Okafor)\n- ERP integration (3 Mar, Sam Patel)\n- Data cleansing (5 Mar, Grace Okafor)",
    slip: [["19 Jan", 15], ["26 Jan", 15], ["2 Feb", 20], ["9 Feb", 11], ["16 Feb", 11], ["23 Feb", 13]], baseline: "17 May", finish: "3 Jun", p50: "9 Jul", p80: "23 Jul",
    checks: [["Long tasks (over 44 working days)", "pass", "0 of 21"], ["Dates on the wrong side of the status date", "pass", "0"], ["Tasks with nobody assigned", "pass", "0"],
      ["Missed tasks (late against the baseline)", "fail", "17 of 22"], ["Baseline execution index", "fail", "0.73"], ["Missing predecessors", "na", "needs .xml or .xer"], ["Negative float", "na", "needs .xml or .xer"]],
    score: [3, 5, 9]
  };
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const head = (t, r) => `<div class="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><b>${t}</b><span class="sp"></span>${r || ""}</div>`;
  const draw = {
    changes(L) { const r = Math.floor(cl(L / 2.2) * 6.99);
      return head("What changed · since " + S.since, '<span class="tag am">Amber</span>') + `<div class="sum">${S.counts.map(([l, n], i) => `<div><small>${l}</small><b>${Math.round(n * cl(L / 1.6 - i * .1))}</b></div>`).join("")}</div>` +
        `<div class="sent">${S.sentence}</div><table><tr><th>Task</th><th>Owner</th><th>Was → now</th><th class="n">Moved</th></tr>` +
        S.moves.slice(0, r).map(m => `<tr class="${m[5] && L > 2.6 ? "hl" : ""}"><td>${esc(m[0])}${m[5] ? ' <span class="tag gy">◆</span>' : ""}</td><td>${esc(m[1])}</td><td>${m[2]} → ${m[3]}</td><td class="n"><span class="tag am">+${m[4]} wd</span></td></tr>`).join("") + "</table>"; },
    message(L, t) { const n = Math.floor(S.message.length * cl((L - .3) / 3.2));
      return head("Ready to paste · Status message") + `<div class="aud"><span class="on">Sponsor</span><span>Client</span><span>Team</span></div><div class="f">Subject <b>FieldFlow: status as of 23 Feb 2027</b></div>` +
        `<div class="body">${esc(S.message.slice(0, n))}<span class="caret" style="opacity:${Math.floor(t * 2) % 2}"></span></div><div class="btns"><span class="p${L > 3.8 ? " ok" : ""}">${L > 3.8 ? "✓ Copied" : "Copy message"}</span><span>Look-ahead</span><span>Agenda</span></div>`; },
    forecast(L) { const k = cl(L / 2.4), band = cl((L - 2.4) / .8), y = v => 172 - v * 6.5, pts = S.slip.map(([, v], i) => [44 + i * 62, y(v)]), m = Math.max(1, Math.ceil(k * 5.999));
      let d = "M" + pts[0]; for (let i = 1; i <= m && i < 6; i++) { const f = i < m ? 1 : cl(k * 5 - (m - 1)); const [a, b] = pts[i - 1], [c, e] = pts[i]; d += ` L${a + (c - a) * f} ${b + (e - b) * f}`; }
      return head("Finish-date confidence") + `<div class="legend"><span><i></i>Finish, working days after the baseline</span></div><svg width="400" height="196" viewBox="0 0 400 196" role="img" aria-label="Slip across six saved weeks: 15, 15, 20, 11, 11 and 13 working days after the baseline">` +
        [0, 5, 10, 15, 20].map(v => `<line x1="40" x2="388" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f5"/><text x="8" y="${y(v) + 4}" font-size="10" fill="#5b6b80">+${v}</text>`).join("") +
        S.slip.map(([s], i) => `<text x="${30 + i * 62}" y="190" font-size="9.5" fill="#5b6b80">${s}</text>`).join("") +
        `<path d="${d}" fill="none" stroke="#533afd" stroke-width="2.5" stroke-linejoin="round"/>${pts.slice(0, m).map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r="3.5" fill="#fff" stroke="#533afd" stroke-width="2"/>`).join("")}</svg>` +
        `<div class="fc"><div><small>Baseline</small><b>${S.baseline}</b></div><div><small>Plan says</small><b>${S.finish}</b></div><div><small>P50 · 50/50 date</small><b>${band > .5 ? S.p50 : "…"}</b></div><div><small>P80 · 8 in 10</small><b>${band > .5 ? S.p80 : "…"}</b></div></div>`; },
    checks(L) { const c = Math.floor(cl(L / 3) * S.checks.length), done = S.checks.slice(0, c), pass = done.filter(x => x[1] === "pass").length, of = done.filter(x => x[1] !== "na").length;
      return head("Plan checks · Plan quality", `<b>${c < S.checks.length ? "Checking…" : "Done"}</b>`) + `<div class="score"><span class="ring" style="background:conic-gradient(#067647 ${of ? pass / S.score[1] * 360 : 0}deg,#eef1f5 0)"></span><span><b>${pass} of ${of} passed</b><small>${c < S.checks.length ? `${c} checked` : `${S.score[2]} need links and float: open the .xml or .xer`}</small></span></div><table>` +
        S.checks.map((x, i) => `<tr><td style="width:22px;padding-right:0"><span class="ic ${i < c ? x[1] : "wait"}">${i < c ? { pass: "✓", fail: "!", na: "–" }[x[1]] : ""}</span></td><td>${esc(x[0])}</td><td class="n" style="color:#5b6b80">${i < c ? esc(x[2]) : ""}</td></tr>`).join("") + "</table>"; },
    snapshot(L) { const tab = Math.min(3, Math.floor(L / 1.2)), T = ["Overview", "Reports", "Look-ahead", "Plan checks"];
      const body = [`<div class="vd"><div><small>Status</small><b><span class="tag am">Amber</span> At risk</b></div><div><small>Finish</small><b>3 Jun 2027</b></div><div><small>Done</small><b>48%</b></div></div><div class="pane"><table><tr><th>Next 10 working days</th><th>Owner</th><th>Due</th></tr><tr><td>Extract legacy CRM data</td><td>Grace Okafor</td><td>24 Feb</td></tr><tr><td>ERP integration</td><td>Sam Patel</td><td>3 Mar</td></tr><tr><td>Data cleansing</td><td>Grace Okafor</td><td>5 Mar</td></tr></table></div>`,
        `<div class="pane"><table><tr><th>Report in this file</th></tr><tr><td>Executive one-pager</td></tr><tr><td>What changed</td></tr><tr><td>Finish-date confidence</td></tr><tr><td>Slip trend</td></tr></table></div>`,
        `<div class="pane"><table><tr><th>Owner</th><th>Task</th><th>Finish</th></tr><tr><td><b>Grace Okafor</b></td><td>Extract legacy CRM data</td><td>24 Feb</td></tr><tr><td></td><td>Data cleansing</td><td>5 Mar</td></tr><tr><td><b>Sam Patel</b></td><td>ERP integration</td><td>3 Mar</td></tr></table></div>`,
        `<div class="pane"><table><tr><th>Check</th><th>Result</th></tr><tr><td>Long tasks</td><td><span class="tag gr">Pass</span></td></tr><tr><td>Nobody assigned</td><td><span class="tag gr">Pass</span></td></tr><tr><td>Missed against baseline</td><td><span class="tag am">Look at</span></td></tr><tr><td>Baseline execution index</td><td><span class="tag am">Look at</span></td></tr></table></div>`][tab];
      return `<div class="snap"><div class="url"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><u>FieldFlow - status 2027-02-23.html</u><span>offline</span></div><div class="in"><h5>FieldFlow Service Cloud Implementation</h5><small>Status as of 23 Feb 2027 · a copy that does not change</small>` +
        `<div class="t2">${T.map((x, i) => `<span class="${i === tab ? "on" : ""}">${x}</span>`).join("")}</div>${body}</div></div>`; }
  };
  const arts = [...document.querySelectorAll("[data-live]")], visible = new Set(), LOOP = 5;
  const paint = (el, t) => { el.innerHTML = draw[el.dataset.live](t % LOOP, t); };
  arts.forEach(el => paint(el, 4.4)); // the finished frame: what reduced motion and no-script readers see
  if (!still && arts.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)), { threshold: .35 });
    arts.forEach(el => io.observe(el));
    const t0 = performance.now(); let last = 0;
    const tick = now => { if (now - last > 66 && visible.size && !document.hidden) { last = now; const t = (now - t0) / 1000; visible.forEach(el => paint(el, t)); } requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  // blocks below the first screen rise in as they arrive (still with reduced motion)
  const rv = [...document.querySelectorAll(".x-rv")];
  if (still || !("IntersectionObserver" in window)) rv.forEach(el => el.classList.add("in"));
  else { rv.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) el.classList.add("pre"); });
    const ro = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle("in", e.isIntersecting); if (e.isIntersecting) e.target.classList.remove("pre"); }), { threshold: .15 });
    rv.forEach(el => ro.observe(el)); }
  const row = $("s-row");
  document.querySelectorAll(".s-arr").forEach(b => b.addEventListener("click", () => row.scrollBy({ left: +b.dataset.dir * Math.min(490, row.clientWidth * .8), behavior: still ? "auto" : "smooth" })));
})();
