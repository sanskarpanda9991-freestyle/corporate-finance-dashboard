// Run from the project folder:  node --test
const test = require("node:test"), assert = require("node:assert");
const E = require("../js/engine.js"), D = require("../data/companies.js");
const near = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) <= e, `${a} is not near ${b}`);
const get = (id) => D.COMPANIES.find((c) => c.id === id);
const fired = (a) => a.rules.filter((r) => r.fired).map((r) => r.id);

test("KEC FY26", () => {
  const a = E.analyse(get("KEC"), 2026);
  assert.equal(a.cur.residual, -2089); assert.equal(a.cur.afterInterest, -1286);
  near(a.five.conversion, 0.318); near(a.five.cfoCover, 0.181); assert.equal(a.five.afterInterest, -2931);
  near(a.cur.ebitdaCover, 2.143); near(a.cur.cfoCover, -0.475);
  assert.deepEqual(fired(a), [3, 4, 5, 6, 7]);
});
test("KPIL FY26", () => {
  const a = E.analyse(get("KPIL"), 2026);
  near(a.five.conversion, 1.511); assert.equal(a.five.afterInterest, 1347);
  assert.deepEqual(fired(a), [1, 2]);
});
test("cash flow lines are consistent with each other", () => {
  // net cash flow published by Screener, Rs crore; 1 crore rounding allowed
  const net = { KEC: [47, 8, 74, -76, 341, -134], KPIL: [29, 524, -104, 53, 595, -94] };
  for (const c of D.COMPANIES) c.years.forEach((y, i) => near(y.cfo + y.cfi + y.cff, net[c.id][i], 1.01));
});
test("missing history gives no verdict, not a false one", () => {
  const a = E.analyse(get("KEC"), 2021);
  assert.ok(a.rules.filter((r) => [1, 2, 4, 5, 6, 7].includes(r.id)).every((r) => r.fired === null));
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
