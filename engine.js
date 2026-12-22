/* Module 1 engine: pure calculations, no screen code. Runs in the browser and in Node tests. */
(function (root) {
  const ok = (...v) => v.every((x) => typeof x === "number" && Number.isFinite(x));
  const div = (a, b) => (ok(a, b) && b > 0 ? a / b : null);
  const sum = (rows, k) => (rows.every((r) => ok(r[k])) ? rows.reduce((t, r) => t + r[k], 0) : null);
  const WINDOW = 5;

  function yearMetrics(r) {
    const has = ok(r.cfo, r.pat, r.depreciation, r.interest);
    return {
      ...r,
      conversion: div(r.cfo, r.pat),
      afterInterest: ok(r.cfo, r.interest) ? r.cfo - r.interest : null,
      residual: has ? r.cfo - (r.pat + r.depreciation + r.interest) : null,
      cfoCover: div(r.cfo, r.interest),
      ebitdaCover: div(r.ebitda, r.interest),
      capex: ok(r.cfo, r.fcf) ? r.cfo - r.fcf : null,
    };
  }

  /* Everything as of one year: that year, the prior year, and the five years ending there. */
  function analyse(company, year) {
    const all = company.years.slice().sort((a, b) => a.year - b.year).map(yearMetrics);
    const cur = all.find((r) => r.year === year) || all[all.length - 1];
    const prev = all.find((r) => r.year === cur.year - 1) || null;
    const win = all.filter((r) => r.year <= cur.year && r.year > cur.year - WINDOW);
    const full = win.length === WINDOW;
    const pat = full ? sum(win, "pat") : null, cfo = full ? sum(win, "cfo") : null, interest = full ? sum(win, "interest") : null;
    const five = { full, pat, cfo, interest, conversion: div(cfo, pat), cfoCover: div(cfo, interest),
      afterInterest: ok(cfo, interest) ? cfo - interest : null };
    return { all, cur, prev, five, rules: rules(cur, prev, five) };
  }

  /* fired: true / false / null (null = the data needed is missing). */
  function rules(c, p, f) {
    const t = (vals, test) => (ok(...vals) ? test() : null);
    const pv = (k) => (p ? p[k] : null);
    return [
      { id: 1, tone: "good", title: "Earnings are cash-backed", test: "5-year CFO/PAT at least 100% and 5-year CFO after interest above zero",
        fired: t([f.conversion, f.afterInterest], () => f.conversion >= 1 && f.afterInterest > 0),
        soWhat: "Supports term debt. Compete on price and service.",
        ask: "With cash generation this steady, what is your preferred mix of term loans and bonds?" },
      { id: 2, tone: "good", title: "Self-funded growth", test: "Working capital days fell while revenue grew",
        fired: t([c.wcDays, pv("wcDays"), c.revenue, pv("revenue")], () => c.wcDays < p.wcDays && c.revenue > p.revenue),
        soWhat: "Less pressure on working capital limits. Pitch cash management.",
        ask: "What drove the shorter cycle, and can it hold as the business grows?" },
      { id: 3, tone: "critical", title: "Profit without cash", test: "PAT above zero but CFO below zero",
        fired: t([c.pat, c.cfo], () => c.pat > 0 && c.cfo < 0),
        soWhat: "Get the receivables ageing before raising limits.",
        ask: "Which customers and projects explain the gap between profit and cash this year?" },
      { id: 4, tone: "critical", title: "Debt is paying the interest", test: "CFO after interest below zero and borrowings rose",
        fired: t([c.afterInterest, c.borrowings, pv("borrowings")], () => c.afterInterest < 0 && c.borrowings > p.borrowings),
        soWhat: "Test how far the client depends on refinancing.",
        ask: "How does average monthly debt, including acceptances, compare with the year-end figure?" },
      { id: 5, tone: "critical", title: "Structural cash gap", test: "5-year CFO/PAT below 50%",
        fired: t([f.conversion], () => f.conversion < 0.5),
        soWhat: "This is not a timing blip. Question the business model and contract terms.",
        ask: "What would have to change in contract terms for profit to turn into cash?" },
      { id: 6, tone: "warning", title: "Collections slipping", test: "Debtor days rose by more than 10 in a year",
        fired: t([c.debtorDays, pv("debtorDays")], () => c.debtorDays - p.debtorDays > 10),
        soWhat: "Find the slow payers and any disputes. Receivables purchase or factoring may fit.",
        ask: "How much of the overdue amount is disputed, and how much is only slow?" },
      { id: 7, tone: "warning", title: "False comfort", test: "EBITDA cover improved while CFO cover fell",
        fired: t([c.ebitdaCover, pv("ebitdaCover"), c.cfoCover, pv("cfoCover")], () => c.ebitdaCover > p.ebitdaCover && c.cfoCover < p.cfoCover),
        soWhat: "Do not rely on an EBITDA covenant alone. Add a cash or receivables test.",
        ask: "Would you accept a covenant tied to receivables or operating cash flow?" },
    ];
  }

  /* Rates are fractions: 0.0723 means 7.23%. */
  function presentValue(amount, rate, days) {
    return ok(amount, rate, days) && rate > -1 && days >= 0 ? amount / Math.pow(1 + rate, days / 365) : null;
  }
  function impliedReturn(amount, price, days) {
    return ok(amount, price, days) && amount > 0 && price > 0 && days > 0 ? Math.pow(amount / price, 365 / days) - 1 : null;
  }
  function nwcRelease({ current, target, revenue, fundingRate, achieved }) {
    if (!ok(current, target, revenue, fundingRate, achieved)) return null;
    const days = (current - target) * achieved, cash = (days * revenue) / 365;
    return { days, cash, saving: cash * fundingRate };
  }

  /* CSV import */
  const REQUIRED = ["company", "year", "revenue", "ebitda", "depreciation", "interest", "pat", "cfo"];
  function splitCsv(text) {
    const rows = []; let row = [], cell = "", q = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
    row.push(cell); rows.push(row);
    return rows.filter((r) => r.some((c) => c.trim() !== ""));
  }
  function parseYear(s) {
    const m = /(\d{4}|\d{2})\s*$/.exec(String(s).trim());
    return m ? (m[1].length === 2 ? 2000 + +m[1] : +m[1]) : null;
  }
  function parseCompanies(text, fields) {
    const rows = splitCsv(text);
    if (rows.length < 2) throw new Error("The file needs a header row and at least one year of data.");
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const missing = REQUIRED.filter((c) => !head.includes(c));
    if (missing.length) throw new Error("Missing columns: " + missing.join(", ") + ". Start from the template.");
    const out = new Map();
    rows.slice(1).forEach((r, i) => {
      const get = (k) => (r[head.indexOf(k.toLowerCase())] || "").trim(), line = i + 2;
      const name = get("company"), year = parseYear(get("year"));
      if (!name) throw new Error(`Row ${line}: company name is empty.`);
      if (!year) throw new Error(`Row ${line}: cannot read the year "${get("year")}". Use 2026 or FY26.`);
      const rec = { year };
      fields.filter((f) => f !== "year").forEach((f) => {
        const raw = get(f).replace(/[,\s₹]/g, "").replace(/−/g, "-").replace(/^\((.*)\)$/, "-$1");
        if (raw === "") { if (REQUIRED.includes(f)) throw new Error(`Row ${line}: ${f} is empty.`); rec[f] = null; return; }
        if (!Number.isFinite(+raw)) throw new Error(`Row ${line}: ${f} is not a number ("${get(f)}").`);
        rec[f] = +raw;
      });
      const id = "csv:" + name.toLowerCase();
      if (!out.has(id)) out.set(id, { id, name, imported: true, years: [] });
      const co = out.get(id);
      if (co.years.some((y) => y.year === year)) throw new Error(`Row ${line}: ${name} already has a row for ${year}.`);
      co.years.push(rec);
    });
    return [...out.values()];
  }

  const api = { analyse, yearMetrics, presentValue, impliedReturn, nwcRelease, parseCompanies, REQUIRED };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CFEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
