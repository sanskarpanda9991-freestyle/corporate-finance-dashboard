/* Amounts in Rs crore, consolidated, March year-end. Copied from Screener.in, Dec 2026.
   Correction, 23 Dec 2026: EBITDA and finance cost now follow the companies' own reports, because Screener's
   interest line includes other charges. Kalpataru FY21 and FY22 are still Screener's (higher) figures.
   Check against the annual report before professional use.
   BALANCE holds the extra lines for cash flow from assets, from the companies' audited results:
     tax           tax expense in the P&L             taxPaid       tax paid in the cash flow statement
     nfa           net fixed assets: property, work in progress, leased and intangible assets, without goodwill
     ca, cl        total current assets, total current liabilities
     cash          cash, bank, current investments and assets held for sale (all inside ca)
     stBorrowings  current borrowings                 otherFinCl    current leases and liabilities held for sale
     acceptances   trade acceptances (inside cl)      ltDebt        non-current borrowings
     dividends     dividends paid                     sharesIssued  cash raised from new shares
   Row order is given by FIELDS. Use null for a figure you do not have. */
(function (root) {
  const FIELDS = ["year","revenue","ebitda","depreciation","interest","pat","cfo","cfi","cff","fcf","borrowings","debtorDays","wcDays"];
  const BALANCE = ["tax","taxPaid","nfa","ca","cl","cash","stBorrowings","otherFinCl","acceptances","ltDebt","dividends","sharesIssued"];
  const pack = (rows) => rows.map((r) => Object.fromEntries(FIELDS.map((f, i) => [f, r[i]])));
  const addBalance = (years, map) => years.map((y) => ({ ...y, ...Object.fromEntries(BALANCE.map((f, i) => [f, map[y.year] ? map[y.year][i] : null])) }));
  const COMPANIES = [
    {
      id: "KEC", name: "KEC International",
      source: { label: "Screener, with EBITDA, finance cost and balance sheet from KEC filings", url: "https://www.screener.in/company/KEC/consolidated/" },
      years: addBalance(pack([
        [2021, 13114, 1141, 153, 263, 553,  840, -134, -659,  726, 2066, 150, 37],
        [2022, 13742, 904, 158, 316, 332, -284, -204,  496, -425, 3065, 136, 35],
        [2023, 17282, 830, 161, 539, 176,  614, -139, -401,  451, 3383,  90, 27],
        [2024, 19914, 1215, 185, 655, 347,  311, -243, -145,   78, 3961,  76, 25],
        [2025, 21847, 1504, 184, 664, 571,  419,  -46,  -32,  270, 3957,  84, 42],
        [2026, 23506, 1659, 197, 664, 606, -414, -231,  511, -691, 5378, 101, 57],
      ]), {
        2023: [-15, 215, 1325.77, 14435.61, 12819.06, 344.16, 2701.29, 25.75, 2137, 493.16, 103, 0],
        2024: [80, 252, 1370.06, 16157.85, 14533.70, 273.28, 3549.23, 24.57, 1560.79, 252.86, 77, 0],
        2025: [157, -157, 1406.91, 19386.64, 16226.88, 655.93, 3342.64, 44.90, 1507.27, 358.46, 103, 870],
        2026: [184, 301, 1581.23, 22209.08, 18007.81, 511.93, 4441.86, 53.93, 2120.73, 661.37, 146, 0],
      }),
      nwc: { current: 155, target: 125, revenue: 21872,
        note: "Company figures: 155 days at Sep 2026, target about 125 by Mar 2027. Revenue is Q2 FY27 x 4." },
      update: "After year-end: net debt including acceptances rose from ₹6,722 Cr (Mar 2026) to ₹7,793 Cr (Sep 2026). Management targets about ₹6,000 Cr by Mar 2027.",
      updateSource: { label: "KEC Q2 FY27 presentation, BSE", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/81f89c56-1641-4a90-8590-a4e775f5c23e.pdf" },
    },
    {
      id: "KPIL", name: "Kalpataru Projects",
      source: { label: "Screener, with balance sheet, and FY23 to FY26 EBITDA and finance cost, from company reports", url: "https://www.screener.in/company/KPIL/consolidated/" },
      years: addBalance(pack([
        [2021, 12949, 1574, 373, 532,  662,  931,   -6,  -897, 696, 3260, 141, 67],
        [2022, 14777, 1295, 351, 522,  535,  714, -214,    25, 452, 3838, 113, 54],
        [2023, 16361, 1370, 392, 467,  435,  656, -323,  -438, -63, 3786, 117, 47],
        [2024, 19626, 1628, 473, 518,  516,  843, -266,  -524, 524, 4008, 108, 46],
        [2025, 22316, 1834, 497, 577,  567,  914, -718,   400, 402, 4314, 128, 43],
        [2026, 27143, 2240, 510, 501, 1031, 1534,    8, -1636, 840, 3543, 113, 38],
      ]), {
        2024: [185, 282, 2922.06, 18278.93, 14787.63, 2050.56, 2461.66, 462.68, null, 1447.54, 114, 0],
        2025: [256, 272, 3095.49, 21510.38, 16943.40, 2933.21, 2721.24, 387.09, null, 1467.38, 130, 982],
        2026: [340, null, 3079.23, 23254.09, 18590.26, 2154.07, 2695.65, 78.56, null, 611.31, 154, 0],
      }),
    },
  ];
  const api = { FIELDS: FIELDS.concat(BALANCE), COMPANIES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CFData = api;
})(typeof window !== "undefined" ? window : globalThis);
