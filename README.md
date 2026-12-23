# Corporate Finance Dashboard

Module 1, cash flow from financial statements (FIN 1 to 6): does profit turn into cash, do the assets fund themselves, and who ends up with the cash?

It is a static site. There is no server, build step or dependency.

## Put it on GitHub Pages

1. Upload every file in this folder to the top level of a **public** repository.
2. Open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.

To update an existing site, use **Add file > Upload files** and commit. Files with the same name are replaced.

The site is public. Keep client or bank data out of the repository. Files loaded with **Import CSV** stay in your own browser.

## Add a company

- **For yourself:** choose **Get template**, fill one row per year, then **Import CSV**.
- **For everyone using the site:** add a block to `companies.js`.

Amounts are in ₹ crore. The Screener row for each column:

| Column | Screener row |
|---|---|
| `revenue` | Sales |
| `ebitda` | Operating Profit |
| `depreciation`, `interest` | Depreciation, Interest |
| `pat` | Net Profit |
| `cfo`, `cfi`, `cff` | Cash from Operating, Investing, Financing Activity |
| `fcf` | Free Cash Flow |
| `borrowings` | Borrowings |
| `debtorDays`, `wcDays` | Debtor Days, Working Capital Days |

The remaining columns come from the annual report's balance sheet and cash flow statement. The comment at the top of `companies.js` explains each one. They are needed for two years in a row to show cash flow from assets.

`cfi` onwards may be blank. Rules that need a missing figure show "Not enough data". Five-year measures need five consecutive years.

This model suits non-financial companies. Do not use it for banks or NBFCs, where interest is part of operations.

Screener's Interest and Operating Profit can include other charges. Where they differ, use the company's reported finance cost and EBITDA.

## Files

| File | Purpose |
|---|---|
| `companies.js` | Company figures and sources |
| `engine.js` | Formulas, flag rules, CSV reader |
| `app.js` | Charts and controls |
| `engine.test.js` | Checks; run `node --test` |

Change a flag threshold in `rules()` inside `engine.js`.
