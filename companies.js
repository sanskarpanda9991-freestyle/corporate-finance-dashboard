/* Amounts in Rs crore, consolidated, March year-end. Copied from Screener.in, Dec 2026.
   Correction, 23 Dec 2026: EBITDA and finance cost now follow the companies' own reports, because Screener's
   interest line includes other charges. Kalpataru FY21 and FY22 are still Screener's (higher) figures.
   Check against the annual report before professional use.
   Row order is given by FIELDS. Use null for a figure you do not have. */
(function (root) {
  const FIELDS = ["year","revenue","ebitda","depreciation","interest","pat","cfo","cfi","cff","fcf","borrowings","debtorDays","wcDays"];
  const pack = (rows) => rows.map((r) => Object.fromEntries(FIELDS.map((f, i) => [f, r[i]])));
  const COMPANIES = [
    {
      id: "KEC", name: "KEC International",
      source: { label: "Screener, with EBITDA and finance cost from KEC filings", url: "https://www.screener.in/company/KEC/consolidated/" },
      years: pack([
        [2021, 13114, 1141, 153, 263, 553,  840, -134, -659,  726, 2066, 150, 37],
        [2022, 13742, 904, 158, 316, 332, -284, -204,  496, -425, 3065, 136, 35],
        [2023, 17282, 830, 161, 539, 176,  614, -139, -401,  451, 3383,  90, 27],
        [2024, 19914, 1215, 185, 655, 347,  311, -243, -145,   78, 3961,  76, 25],
        [2025, 21847, 1504, 184, 664, 571,  419,  -46,  -32,  270, 3957,  84, 42],
        [2026, 23506, 1659, 197, 664, 606, -414, -231,  511, -691, 5378, 101, 57],
      ]),
      nwc: { current: 155, target: 125, revenue: 21872,
        note: "Company figures: 155 days at Sep 2026, target about 125 by Mar 2027. Revenue is Q2 FY27 x 4." },
      update: "After year-end: net debt including acceptances rose from ₹6,722 Cr (Mar 2026) to ₹7,793 Cr (Sep 2026). Management targets about ₹6,000 Cr by Mar 2027.",
      updateSource: { label: "KEC Q2 FY27 presentation, BSE", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/81f89c56-1641-4a90-8590-a4e775f5c23e.pdf" },
    },
    {
      id: "KPIL", name: "Kalpataru Projects",
      source: { label: "Screener, with EBITDA and finance cost for FY23 to FY26 from company reports", url: "https://www.screener.in/company/KPIL/consolidated/" },
      years: pack([
        [2021, 12949, 1574, 373, 532,  662,  931,   -6,  -897, 696, 3260, 141, 67],
        [2022, 14777, 1295, 351, 522,  535,  714, -214,    25, 452, 3838, 113, 54],
        [2023, 16361, 1370, 392, 467,  435,  656, -323,  -438, -63, 3786, 117, 47],
        [2024, 19626, 1628, 473, 518,  516,  843, -266,  -524, 524, 4008, 108, 46],
        [2025, 22316, 1834, 497, 577,  567,  914, -718,   400, 402, 4314, 128, 43],
        [2026, 27143, 2240, 510, 501, 1031, 1534,    8, -1636, 840, 3543, 113, 38],
      ]),
    },
  ];
  const api = { FIELDS, COMPANIES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CFData = api;
})(typeof window !== "undefined" ? window : globalThis);
