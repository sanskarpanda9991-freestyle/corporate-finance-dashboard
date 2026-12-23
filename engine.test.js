// Run from the project folder:  node --test
const test = require("node:test"), assert = require("node:assert");
const E = require("./engine.js"), D = require("./companies.js");
const near = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) <= e, `${a} is not near ${b}`);
const get = (id) => D.COMPANIES.find((c) => c.id === id);
const fired = (a) => a.rules.filter((r) => r.fired).map((r) => r.id);

test("KEC FY26", () => {
  const a = E.analyse(get("KEC"), 2026);
  assert.equal(a.cur.residual, -1881); assert.equal(a.cur.afterInterest, -1078);
  near(a.five.conversion, 0.318); near(a.five.cfoCover, 0.228); assert.equal(a.five.afterInterest, -2192);
  near(a.cur.ebitdaCover, 2.498); near(a.cur.cfoCover, -0.623);
  assert.deepEqual(fired(a), [3, 4, 5, 6, 7, 9, 10, 11, 12, 13]);
});
test("KPIL FY26", () => {
  const a = E.analyse(get("KPIL"), 2026);
  near(a.five.conversion, 1.511); assert.equal(a.five.afterInterest, 2076);
  assert.deepEqual(fired(a), [1, 2, 8]);
});
test("cash flow lines are consistent with each other", () => {
  // net cash flow published by Screener, Rs crore; 1 crore rounding allowed
  const net = { KEC: [47, 8, 74, -76, 341, -134], KPIL: [29, 524, -104, 53, 595, -94] };
  for (const c of D.COMPANIES) c.years.forEach((y, i) => near(y.cfo + y.cfi + y.cff, net[c.id][i], 1.01));
});
test("missing history gives no verdict, not a false one", () => {
  const a = E.analyse(get("KEC"), 2021);
  assert.ok(a.rules.filter((r) => [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13].includes(r.id)).every((r) => r.fired === null));
  assert.equal(a.rules[2].fired, false);
});
test("a loss makes CFO/PAT not meaningful", () => assert.equal(E.yearMetrics({ pat: -5, cfo: 10 }).conversion, null));
test("lecture promise", () => {
  near(E.impliedReturn(1000, 950, 365), 0.0526, 1e-4); near(E.impliedReturn(1000, 600, 365), 0.6667, 1e-4);
  near(E.presentValue(1000, 0.0723, 365), 932.57, 0.01); assert.equal(E.presentValue(1000, 0.1, 0), 1000);
});
test("working capital release", () => {
  const r = E.nwcRelease({ current: 155, target: 125, revenue: 21872, fundingRate: 0.09, achieved: 1 });
  near(r.cash, 1797.7, 0.1); near(r.saving, 161.8, 0.1);
});
test("CSV import", () => {
  const h = "company,year,revenue,ebitda,depreciation,interest,pat,cfo\n";
  const [c] = E.parseCompanies(h + 'Acme,FY26,"1,200",100,10,5,60,(40)\n', D.FIELDS);
  assert.equal(c.years[0].revenue, 1200); assert.equal(c.years[0].cfo, -40); assert.equal(c.years[0].year, 2026); assert.equal(c.years[0].wcDays, null);
  assert.throws(() => E.parseCompanies("company,year\nA,2026", D.FIELDS), /Missing columns/);
  assert.throws(() => E.parseCompanies(h + "A,2026,x,1,1,1,1,1", D.FIELDS), /not a number/);
  assert.throws(() => E.parseCompanies(h + "A,2026,1,1,1,1,1,1\nA,FY26,1,1,1,1,1,1", D.FIELDS), /already has/);
});
test("cash flow from assets: the lecture's FIN 5 problem", () => {
  const p = { nfa: 550, ca: 503, cl: 235, cash: 0, stBorrowings: 0, otherFinCl: 0, ltDebt: 575 };
  const c = { nfa: 600, ca: 785, cl: 387, cash: 0, stBorrowings: 0, otherFinCl: 0, ltDebt: 610, ebitda: 450, depreciation: 100, tax: 85, interest: 50, dividends: 110, sharesIssued: 40, pat: 215, cfo: 235 };
  const r = E.cashFromAssets(c, p);
  assert.deepEqual([r.ebit, r.ocf, r.ncs, r.dNwc.book, r.cffa.book, r.lenders.book, r.owners], [350, 365, 150, 130, 85, 15, 70]);
  assert.equal(r.cffa.book, r.lenders.book + r.owners);
});
test("KEC and KPIL cash flow from assets", () => {
  const k = E.analyse(get("KEC"), 2026).cfa;
  assert.equal(k.ocf, 1475); near(k.ncs, 371.3, 0.1); near(k.cffa.book, 62.2, 0.1); near(k.cffa.op, -1190.1, 0.1); near(k.cffa.acc, -1803.5, 0.1);
  near(k.lenders.op, -738.1, 0.1); assert.equal(k.owners, 146);
  const p = E.analyse(get("KPIL"), 2026).cfa;
  assert.equal(p.ocf, 1900); near(p.cffa.op, 864.4, 0.1); assert.equal(p.cffa.acc, null); assert.ok(p.lenders.op > 0);
});
