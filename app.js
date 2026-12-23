/* Screen code for module 1. All numbers come from engine.js. */
(function () {
  const E = window.CFEngine, D = window.CFData, $ = (id) => document.getElementById(id), KEY = "cf-imported-v1";
  const NS = "http://www.w3.org/2000/svg";
  let imported = [], a, co;
  try { imported = JSON.parse(localStorage.getItem(KEY)) || []; if (!Array.isArray(imported)) imported = []; } catch (e) { imported = []; }
  const companies = () => D.COMPANIES.concat(imported);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(imported)); return true; } catch (e) { return false; } };

  const minus = (s) => s.replace("-", "−");
  const num = (v, d = 0) => (v == null ? "n/a" : minus(v.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })));
  const cr = (v) => (v == null ? "n/a" : (v < 0 ? "−\u2060₹" : "₹") + num(Math.abs(v)) + " Cr");
  const rs = (v) => "₹" + num(v, 2);
  const pct = (v, d = 0) => (v == null ? "n/a" : num(v * 100, d) + "%");
  const x = (v) => (v == null ? "n/a" : num(v, 2) + "x");
  const fy = (y) => "FY" + String(y).slice(-2);

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    n.append(...kids.filter((k) => k != null)); return n;
  }
  function s(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text; return n;
  }
  const link = (o) => h("a", { href: o.url, rel: "noopener", target: "_blank" }, o.label);

  /* ---------- charts ---------- */
  const tip = $("tip");
  function hover(node, text) {
    const move = (e) => {
      tip.textContent = text; tip.hidden = false;
      const w = tip.offsetWidth, t = tip.offsetHeight;
      tip.style.left = Math.max(4, Math.min(e.clientX + 14, innerWidth - w - 8)) + "px";
      tip.style.top = Math.max(4, e.clientY - t - 12) + "px";
    };
    node.addEventListener("pointermove", move); node.addEventListener("pointerdown", move);
    node.addEventListener("pointerleave", () => { tip.hidden = true; });
  }
  function ticks(lo, hi) {
    const raw = (hi - lo || 1) / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const st = [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw), out = [];
    for (let v = Math.floor(lo / st) * st; v < hi + st * 0.999; v += st) out.push(+v.toFixed(6));
    return out;
  }
  function frame(host, label, lo, hi, H, fmt) {
    host.replaceChildren();
    const W = Math.max(260, host.clientWidth), t = ticks(Math.min(0, lo), Math.max(0, hi));
    const m = { l: 52, r: 8, t: 22, b: 26 }, y = (v) => m.t + ((t[t.length - 1] - v) / (t[t.length - 1] - t[0])) * (H - m.t - m.b);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, height: H, role: "img", "aria-label": label });
    t.forEach((v) => {
      svg.append(s("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: v === 0 ? "var(--axis)" : "var(--grid)" }));
      svg.append(s("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, fmt(v)));
    });
    host.append(svg);
    return { svg, W, H, m, y };
  }
  /* Column from y0 to y1, rounded only at the y1 end. */
  function column(xp, w, y0, y1, fill) {
    const d = Math.abs(y1 - y0), r = Math.min(4, d, w / 2), k = y1 < y0 ? 1 : -1;
    return s("path", { fill, d: `M${xp},${y0}V${y1 + k * r}Q${xp},${y1} ${xp + r},${y1}H${xp + w - r}Q${xp + w},${y1} ${xp + w},${y1 + k * r}V${y0}Z` });
  }
  const legend = (items) => h("div", { class: "legend" }, ...items.map(([t, c]) => h("span", null, h("i", { style: `background:var(${c})` }), t)));

  /* steps: [name, short name, value, colour variable if it is a total] */
  function waterfall(host, label, steps) {
    let run = 0;
    const bars = steps.map(([name, short, v, col]) => { const from = col ? 0 : run; run = col ? v : run + v; return { name, short, v, col, from, to: run }; });
    const pts = bars.flatMap((b) => [b.from, b.to]);
    const f = frame(host, label, Math.min(...pts), Math.max(...pts), 300, (v) => num(v));
    const band = (f.W - f.m.l - f.m.r) / bars.length, w = Math.min(24, band * 0.6), narrow = band < 125, tiny = band < 52;
    bars.forEach((b, i) => {
      const cx = f.m.l + band * (i + 0.5), y0 = f.y(b.from), y1 = f.y(b.to);
      if (i < bars.length - 1) f.svg.append(s("line", { x1: cx + w / 2, x2: cx + band - w / 2, y1, y2: y1, stroke: "var(--axis)" }));
      f.svg.append(column(cx - w / 2, w, y0, y1, b.col ? `var(${b.col})` : "var(--step)"));
      f.svg.append(s("text", { class: "v", x: cx, y: y1 + (b.to < b.from ? 15 : -6), "text-anchor": "middle", style: tiny ? "font-size:10px" : "" }, (b.col || b.v < 0 ? "" : "+") + num(b.v)));
      f.svg.append(s("text", { x: cx, y: f.H - 4, "text-anchor": "middle", style: tiny ? "font-size:11px" : "" }, narrow ? b.short : b.name));
      const hit = s("rect", { class: "hit", x: cx - band / 2, y: f.m.t, width: band, height: f.H - f.m.t - f.m.b });
      hover(hit, `${b.name}\n${cr(b.v)}`); f.svg.append(hit);
    });
  }
  function drawBridge() {
    const c = a.cur;
    $("bridge-title").textContent = `Where ${fy(c.year)} profit went`;
    waterfall($("bridge"), `Bridge from profit of ${cr(c.pat)} to operating cash of ${cr(c.cfo)} and ${cr(c.afterInterest)} after interest`,
      [["Profit (PAT)", "PAT", c.pat, "--pat"], ["Depreciation", "Depn", c.depreciation], ["Finance cost", "Fin.", c.interest], ["Working capital and other", "WC", c.residual],
        ["Operating cash (CFO)", "CFO", c.cfo, "--cfo"], ["Interest", "Int.", -c.interest], ["CFO after interest", "Net", c.afterInterest, "--cfo"]]);
  }
  function drawCfa() {
    const f = a.cfa, on = !!f, sel = $("method");
    ["method-box", "who-note", "cfa-note"].forEach((id) => { $(id).hidden = !on; });
    $("next").hidden = !on;
    if (!on) {
      const msg = "Needs balance sheet figures for this year and the year before. " + (a.cfaYears.length ? `For ${co.name}, choose ${a.cfaYears.map(fy).join(", ")}.` : "The import template has columns for them.");
      ["cfa", "who", "next-out"].forEach((id) => $(id).replaceChildren(h("p", { class: "out" }, id === "cfa" ? msg : "Not available for this year.")));
      return;
    }
    const acc = sel.querySelector('[value="acc"]'); acc.disabled = f.cffa.acc == null;
    acc.textContent = f.cffa.acc == null ? "Acceptances as debt (not reported)" : "Acceptances counted as debt too";
    if (acc.disabled && sel.value === "acc") sel.value = "op";
    const m = sel.value, v = f.cffa[m];
    waterfall($("cfa"), `Operating cash flow ${cr(f.ocf)}, capital spending ${cr(f.ncs)}, working capital increase ${cr(f.dNwc[m])}, cash flow from assets ${cr(v)}`,
      [["Operating cash flow (OCF)", "OCF", f.ocf, "--cfa"], ["Net capital spending", "Capex", -f.ncs], ["Change in working capital", "NWC", -f.dNwc[m]], ["Cash flow from assets", "CFFA", v, "--cfa"]]);
    $("cfa-note").textContent = `Lecture formula ${cr(f.cffa.book)}. Without cash and short-term debt ${cr(f.cffa.op)}.` + (f.cffa.acc == null ? "" : ` With acceptances as debt too ${cr(f.cffa.acc)}.`) +
      (f.cffa.book > 0 && f.cffa.op < 0 ? " The lecture formula looks better because it counts bank loans due within a year like supplier credit." : "");
    drawWho(m);
  }
  function drawWho(m) {
    const f = a.cfa, host = $("who"), rows = [["Lenders", f.lenders[m]], ["Shareholders", f.owners]];
    host.replaceChildren();
    const W = Math.max(260, host.clientWidth), H = 96, L = 92, pad = 62, lo = Math.min(0, ...rows.map((r) => r[1])), hi = Math.max(0, ...rows.map((r) => r[1]));
    const x0 = L + (lo < 0 ? pad : 4), x1 = W - (hi > 0 ? pad : 4), X = (v) => x0 + ((v - lo) / (hi - lo || 1)) * (x1 - x0);
    const say2 = ([n, v]) => `${n} ${v < 0 ? "put in" : "received"} ${cr(Math.abs(v))}`;
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, height: H, role: "img", "aria-label": rows.map(say2).join(", ") });
    rows.forEach((r, i) => {
      const cy = 24 + i * 46, a0 = X(0), a1 = X(r[1]), k = a1 >= a0 ? 1 : -1, q = Math.min(4, Math.abs(a1 - a0));
      svg.append(s("text", { x: 0, y: cy + 4 }, r[0]));
      svg.append(s("path", { fill: "var(--cfa)", d: `M${a0},${cy - 10}H${a1 - k * q}Q${a1},${cy - 10} ${a1},${cy - 10 + q}V${cy + 10 - q}Q${a1},${cy + 10} ${a1 - k * q},${cy + 10}H${a0}Z` }));
      svg.append(s("text", { class: "v", x: a1 + k * 8, y: cy + 4, "text-anchor": k > 0 ? "start" : "end" }, num(r[1])));
      const hit = s("rect", { class: "hit", x: 0, y: cy - 22, width: W, height: 44 }); hover(hit, say2(r)); svg.append(hit);
    });
    svg.append(s("line", { x1: X(0), x2: X(0), y1: 2, y2: H - 2, stroke: "var(--axis)" }));
    host.append(svg);
    const gap = f.cffa.book - f.lenders.book - f.owners;
    $("who-note").textContent = (m === "book" ? "Counts long-term debt only, as in the lecture. " : m === "op" ? "Counts all borrowings. " : "Counts all borrowings and acceptances. ") +
      `In the lecture both sides match. Here the lecture formula leaves ${cr(gap)} unexplained, because real accounts also hold currency, exceptional and other items.`;
  }
  function drawNext() {
    if (!a.cfa) return;
    const f = $("next").elements, r = E.nextYear(a.cur, a.cfa, +f.nwc.value, +f.capex.value);
    $("next-out").replaceChildren(h("p", { class: "result" }, `Cash flow from assets ${cr(r.cffa)}`),
      h("p", { class: "out" }, r.newFunding > 0 ? `To pay finance cost and dividends as well, it would need about ${cr(r.newFunding)} from new borrowing, new shares or its cash balance.`
        : `That covers finance cost and dividends, with about ${cr(-r.newFunding)} left to repay debt or build cash.`));
  }
  function drawHistory() {
    const host = $("history"), R = a.all, v = R.flatMap((r) => [r.pat, r.cfo]);
    const f = frame(host, "PAT and CFO by year. Values are in the table at the end of the page.", Math.min(...v), Math.max(...v), 240, (n) => num(n));
    const band = (f.W - f.m.l - f.m.r) / R.length, w = Math.min(20, band * 0.32);
    R.forEach((r, i) => {
      const cx = f.m.l + band * (i + 0.5);
      f.svg.append(column(cx - w - 1, w, f.y(0), f.y(r.pat), "var(--pat)"), column(cx + 1, w, f.y(0), f.y(r.cfo), "var(--cfo)"));
      f.svg.append(s("text", { x: cx, y: f.H - 4, "text-anchor": "middle", class: r.year === a.cur.year ? "v" : "" }, fy(r.year)));
      const hit = s("rect", { class: "hit", x: cx - band / 2, y: f.m.t, width: band, height: f.H - f.m.t - f.m.b });
      hover(hit, `${fy(r.year)}\nPAT ${cr(r.pat)}\nCFO ${cr(r.cfo)}\nCFO / PAT ${pct(r.conversion)}`); f.svg.append(hit);
    });
    host.prepend(legend([["PAT", "--pat"], ["CFO", "--cfo"]]));
  }
  function drawCover() {
    const host = $("cover"), R = a.all, v = R.flatMap((r) => [r.ebitdaCover, r.cfoCover]).filter((n) => n != null);
    if (!v.length) { host.replaceChildren(h("p", null, "No interest cost, so cover does not apply.")); return; }
    const f = frame(host, "EBITDA and CFO interest cover by year. Values are in the table at the end of the page.", Math.min(...v), Math.max(1, ...v), 240, (n) => num(n, 1) + "x");
    const band = (f.W - f.m.l - f.m.r) / R.length, cx = (i) => f.m.l + band * (i + 0.5);
    f.svg.append(s("line", { x1: f.m.l, x2: f.W - f.m.r, y1: f.y(1), y2: f.y(1), stroke: "var(--ink2)", "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
    [["ebitdaCover", "--ebitda"], ["cfoCover", "--cfo"]].forEach(([k, col]) => {
      let d = "", pen = false;
      R.forEach((r, i) => { if (r[k] == null) { pen = false; return; } d += (pen ? "L" : "M") + cx(i) + "," + f.y(r[k]); pen = true; });
      f.svg.append(s("path", { d, fill: "none", stroke: `var(${col})`, "stroke-width": 2, "stroke-linejoin": "round" }));
      R.forEach((r, i) => { if (r[k] != null) f.svg.append(s("circle", { cx: cx(i), cy: f.y(r[k]), r: 4, fill: `var(${col})`, stroke: "var(--surface)", "stroke-width": 2 })); });
    });
    R.forEach((r, i) => {
      f.svg.append(s("text", { x: cx(i), y: f.H - 4, "text-anchor": "middle", class: r.year === a.cur.year ? "v" : "" }, fy(r.year)));
      const hit = s("rect", { class: "hit", x: cx(i) - band / 2, y: f.m.t, width: band, height: f.H - f.m.t - f.m.b });
      hover(hit, `${fy(r.year)}\nEBITDA cover ${x(r.ebitdaCover)}\nCFO cover ${x(r.cfoCover)}`); f.svg.append(hit);
    });
    host.prepend(legend([["EBITDA / interest", "--ebitda"], ["CFO / interest", "--cfo"]]));
  }
  function drawPeers() {
    const host = $("peers"), y = a.cur.year;
    $("peer-title").textContent = `Five-year cash conversion to ${fy(y)}`;
    host.replaceChildren();
    const rows = companies().filter((c) => c.years.some((r) => r.year === y)).map((c) => ({ c, v: E.analyse(c, y).five.conversion })).sort((p, q) => (q.v ?? -1e9) - (p.v ?? -1e9));
    const W = Math.max(260, host.clientWidth), L = W < 500 ? 120 : 180, top = 20, H = top + rows.length * 38 + 4;
    const lo = Math.min(0, ...rows.map((r) => r.v || 0)), hi = Math.max(1, ...rows.map((r) => r.v || 0)), X = (v) => L + ((v - lo) / (hi - lo)) * (W - L - 60);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, height: H, role: "img", "aria-label": rows.map((r) => `${r.c.name} ${pct(r.v)}`).join(", ") });
    rows.forEach((r, i) => {
      const cy = top + i * 38 + 19, me = r.c.id === co.id, nm = r.c.name;
      svg.append(s("text", { x: L - 10, y: cy + 4, "text-anchor": "end", class: me ? "v" : "" }, nm.length > (W < 500 ? 17 : 26) ? nm.slice(0, W < 500 ? 16 : 25) + "…" : nm));
      if (r.v != null) {
        const x0 = X(0), x1 = X(r.v), k = x1 >= x0 ? 1 : -1, q = Math.min(4, Math.abs(x1 - x0));
        svg.append(s("path", { fill: me ? "var(--cfo)" : "var(--step)", d: `M${x0},${cy - 10}H${x1 - k * q}Q${x1},${cy - 10} ${x1},${cy - 10 + q}V${cy + 10 - q}Q${x1},${cy + 10} ${x1 - k * q},${cy + 10}H${x0}Z` }));
      }
      svg.append(s("text", { class: "v", x: X(Math.max(0, r.v || 0)) + 8, y: cy + 4 }, r.v == null ? "Needs 5 years of data and positive total PAT" : pct(r.v)));
      const hit = s("rect", { class: "hit", x: 0, y: cy - 19, width: W, height: 38 }); hover(hit, `${nm}\nFive-year CFO / PAT ${pct(r.v)}`); svg.append(hit);
    });
    svg.append(s("line", { x1: X(0), x2: X(0), y1: top, y2: H, stroke: "var(--axis)" }));
    svg.append(s("line", { x1: X(1), x2: X(1), y1: top, y2: H, stroke: "var(--ink2)", "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
    svg.append(s("text", { x: X(1), y: 12, "text-anchor": hi < 1.1 ? "end" : "middle" }, "Benchmark 100%"));
    host.append(svg);
  }

  /* ---------- text blocks ---------- */
  function icon(kind) {
    const g = s("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }), line = { fill: "none", stroke: "#fff", "stroke-width": 2, "stroke-linecap": "round" };
    if (kind === "good") g.append(s("circle", { cx: 8, cy: 8, r: 8, fill: "var(--good)" }), s("path", { d: "M4.5 8.5l2.5 2.5 4.5-5", ...line }));
    else if (kind === "critical") g.append(s("circle", { cx: 8, cy: 8, r: 8, fill: "var(--critical)" }), s("path", { d: "M5.5 5.5l5 5M10.5 5.5l-5 5", ...line }));
    else if (kind === "warning") g.append(s("path", { d: "M8 1l7.5 14H.5z", fill: "var(--warning)" }), s("path", { d: "M8 6v4M8 12.6v.1", ...line, stroke: "#0b0b0b" }));
    else g.append(s("circle", { cx: 8, cy: 8, r: 6, fill: "none", stroke: "var(--axis)", "stroke-width": 1.5 }));
    return g;
  }
  function drawSummary() {
    const c = a.cur, f = a.five, on = a.rules.filter((r) => r.fired), red = on.filter((r) => r.tone === "critical").length, amber = on.filter((r) => r.tone === "warning").length, green = on.filter((r) => r.tone === "good").length;
    $("verdict").textContent = `${co.name}, ${fy(c.year)}: ${cr(c.pat)} of ${c.pat < 0 ? "loss" : "profit"} came with ${cr(c.cfo)} of operating cash. ` +
      (on.length ? `Flags raised: ${[[red, "red"], [amber, "amber"], [green, "green"]].filter((q) => q[0]).map((q) => q.join(" ")).join(", ")}.` : "No flags raised.");
    const u = $("update"); u.replaceChildren(); if (co.update) u.append(co.update + " ", link(co.updateSource));
    const tile = (name, v, note) => h("div", null, h("span", { class: "name" }, name), h("b", null, v), h("span", null, note));
    $("tiles").replaceChildren(
      tile("CFO / PAT", pct(c.conversion), c.conversion == null ? "Not meaningful without a profit" : "This year"),
      tile("CFO / PAT, five years", pct(f.conversion), f.full ? `${cr(f.cfo)} of ${cr(f.pat)}` : "Needs five years of data"),
      tile("CFO after interest", cr(c.afterInterest), `Free cash flow ${cr(c.fcf)}`),
      tile("Interest cover, cash", x(c.cfoCover), `EBITDA cover ${x(c.ebitdaCover)}`),
      tile("Cash flow from assets", a.cfa ? cr(a.cfa.cffa.op) : "n/a", a.cfa ? "Without cash and short-term debt" : "Needs balance sheet figures"));
  }
  function drawRules() {
    const label = { good: "Green flag", warning: "Amber flag", critical: "Red flag" }, rank = (r) => (r.fired ? { critical: 0, warning: 1, good: 2 }[r.tone] : r.fired === false ? 3 : 4);
    $("rules").replaceChildren(...a.rules.slice().sort((p, q) => rank(p) - rank(q) || p.id - q.id).map((r) => h("div", { class: "rule" + (r.fired ? "" : " off") },
      h("div", { class: "state" }, icon(r.fired ? r.tone : ""), r.fired ? label[r.tone] : r.fired === false ? "Not raised" : "Not enough data"),
      h("div", null, h("strong", null, r.title), h("span", { class: "muted" }, r.test),
        r.fired ? h("p", null, r.soWhat) : null, r.fired ? h("p", null, "Ask the CFO: “" + r.ask + "”") : null))));
  }
  function table(head, rows) {
    return h("table", null, h("thead", null, h("tr", null, ...head.map((t) => h("th", { scope: "col" }, t)))),
      h("tbody", null, ...rows.map((r) => h("tr", null, h("th", { scope: "row" }, r[0]), ...r.slice(1).map((c) => (Array.isArray(c) ? h("td", { class: "base" }, c[0]) : h("td", null, c)))))));
  }
  function drawTable() {
    const F = [["Revenue", "revenue", num], ["EBITDA", "ebitda", num], ["Depreciation", "depreciation", num], ["Finance cost", "interest", num], ["PAT", "pat", num], ["CFO", "cfo", num], ["Investing cash flow", "cfi", num], ["Financing cash flow", "cff", num], ["Free cash flow", "fcf", num], ["Capex (CFO less FCF)", "capex", num], ["Working capital and other", "residual", num], ["CFO after interest", "afterInterest", num], ["Borrowings", "borrowings", num],
      ["Debtor days", "debtorDays", num], ["Working capital days", "wcDays", num], ["Tax expense", "tax", num], ["Tax paid", "taxPaid", num], ["Net fixed assets", "nfa", num], ["Current assets", "ca", num], ["Current liabilities", "cl", num], ["Cash and similar", "cash", num], ["Short-term borrowings", "stBorrowings", num], ["Acceptances", "acceptances", num], ["Long-term debt", "ltDebt", num], ["Dividends paid", "dividends", num], ["New shares issued", "sharesIssued", num], ["CFO / PAT", "conversion", pct], ["CFO / interest", "cfoCover", x], ["EBITDA / interest", "ebitdaCover", x], ["Average tax rate", "avgTax", pct],
      ["OCF (lecture)", "ocf", num], ["Net capital spending", "ncs", num], ["CFFA, lecture formula", "cffaBook", num], ["CFFA, without cash and short-term debt", "cffaOp", num], ["CFFA, acceptances as debt too", "cffaAcc", num]];
    const full = a.all.map((r, i) => { const q = i && a.all[i - 1].year === r.year - 1 ? E.cashFromAssets(r, a.all[i - 1]) : null; return { ...r, avgTax: r.tax > 0 && r.pat > 0 ? r.tax / (r.tax + r.pat) : null, ...(q ? { ocf: q.ocf, ncs: q.ncs, cffaBook: q.cffa.book, cffaOp: q.cffa.op, cffaAcc: q.cffa.acc } : {}) }; });
    $("table").replaceChildren(table(["₹ crore unless noted", ...a.all.map((r) => fy(r.year))], F.map(([t, k, f]) => [t, ...full.map((r) => f(r[k]))])));
  }
  const val = (form, k) => { const v = form.elements[k].value; return v.trim() === "" ? NaN : +v; };
  function drawPv() {
    const f = $("pv"), amount = val(f, "amount"), days = val(f, "days"), rate = (val(f, "rf") + val(f, "premium")) / 100, price = val(f, "price"), out = $("pv-out");
    const pv = E.presentValue(amount, rate, days), ret = E.impliedReturn(amount, price, days);
    if (pv == null || ret == null) { out.replaceChildren(h("p", null, "Enter an amount, a price and days above zero.")); return; }
    const delays = [0, 30, 90, 180];
    out.replaceChildren(h("p", { class: "result" }, `Worth ${rs(pv)} today`),
      h("p", { class: "out" }, `At ${rs(price)} you would earn ${pct(ret, 1)} a year against the ${pct(rate, 2)} you need. ` + (price <= pv ? "The price meets your return." : "The price is too high.")),
      h("div", { class: "scroll" }, table(["Days late", "On time", ...delays.slice(1).map((d) => "+" + d)],
        [-0.02, -0.01, 0, 0.01, 0.02].map((d) => [pct(rate + d, 2), ...delays.map((k) => { const v = E.presentValue(amount, rate + d, days + k), t = v == null ? "n/a" : num(v, 0); return d === 0 && k === 0 ? [t] : t; })]))));
  }
  function drawNwc() {
    const f = $("nwc"), r = E.nwcRelease({ current: val(f, "current"), target: val(f, "target"), revenue: val(f, "revenue"), fundingRate: val(f, "rate") / 100, achieved: +f.elements.case.value }), out = $("nwc-out");
    if (!r) { out.replaceChildren(h("p", null, "Fill in every box to see the cash effect.")); return; }
    out.replaceChildren(h("p", { class: "result" }, r.cash < 0 ? `Absorbs ${cr(-r.cash)} of cash` : `Releases ${cr(r.cash)} of cash`),
      h("p", { class: "out" }, r.cash < 0 ? `${num(-r.days, 1)} more days would add about ${cr(-r.saving)} a year in funding cost.` : `${num(r.days, 1)} fewer days would save about ${cr(r.saving)} a year in funding cost.`));
  }

  /* ---------- state ---------- */
  function charts() { drawBridge(); drawCfa(); drawHistory(); drawCover(); drawPeers(); }
  function render(y) {
    a = E.analyse(co, y);
    drawSummary(); drawRules(); drawTable(); charts(); drawNext();
    const so = $("source"); so.replaceChildren("Data: "); so.append(co.source ? link(co.source) : "your imported CSV", co.source ? ". Consolidated, year to March, collected December 2026." : ", stored only in this browser.");
  }
  function pick(id) {
    const list = companies(); co = list.find((c) => c.id === id) || list[0];
    $("company").replaceChildren(...list.map((c) => { const o = h("option", { value: c.id }, c.name); o.selected = c === co; return o; }));
    const ys = co.years.map((r) => r.year).sort((p, q) => q - p);
    $("year").replaceChildren(...ys.map((y) => h("option", { value: y }, fy(y))));
    $("remove").hidden = !co.imported;
    const last = co.years.find((r) => r.year === ys[0]), n = co.nwc || { current: last.wcDays, target: last.wcDays == null ? null : last.wcDays - 5, revenue: last.revenue, note: `Days and revenue from ${fy(ys[0])}. The target is a placeholder five days lower, so set your own.` };
    ["current", "target", "revenue"].forEach((k) => { $("nwc").elements[k].value = n[k] ?? ""; });
    $("nwc-note").textContent = n.note;
    render(ys[0]); drawNwc();
  }
  const say = (t) => { $("msg").textContent = t; $("msg").hidden = !t; };

  $("company").onchange = (e) => { say(""); pick(e.target.value); };
  $("year").onchange = (e) => render(+e.target.value);
  $("import").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const got = E.parseCompanies(await file.text(), D.FIELDS), ids = got.map((c) => c.id);
      imported = imported.filter((c) => !ids.includes(c.id)).concat(got);
      const kept = save(); pick(got[0].id);
      say(`Imported ${got.map((c) => c.name).join(", ")}.` + (kept ? "" : " This browser blocks storage, so it will be gone after a reload."));
    } catch (err) { say("Import failed. " + err.message); }
    e.target.value = "";
  };
  $("template").onclick = () => {
    const cols = ["company", ...D.FIELDS], rows = D.COMPANIES[0].years.map((r) => ["Example Ltd", ...D.FIELDS.map((f) => r[f] ?? "")].join(","));
    const u = URL.createObjectURL(new Blob([[cols.join(","), ...rows].join("\n")], { type: "text/csv" }));
    h("a", { href: u, download: "company-template.csv" }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  $("remove").onclick = () => { const n = co.name; imported = imported.filter((c) => c.id !== co.id); save(); pick(); say(`Removed ${n}.`); };
  $("method").onchange = drawCfa; $("next").oninput = drawNext; $("next").onsubmit = (e) => e.preventDefault();
  $("pv").oninput = drawPv; $("nwc").oninput = drawNwc;
  $("pv").onsubmit = $("nwc").onsubmit = (e) => e.preventDefault();
  let w = innerWidth, timer; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(timer); timer = setTimeout(charts, 120); });
  addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });
  pick(); drawPv();
})();
