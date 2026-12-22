# Corporate Finance Dashboard

Module 1, the Profit-to-Cash Bridge: does a company's profit turn into cash, and what is a promised payment worth today?

It is a static site. There is no server, build step or dependency.

## Put it on GitHub Pages

1. Create a **public** repository on GitHub. Free accounts need a public one for Pages.
2. Choose **Add file > Upload files** and drag in everything inside this folder, including the `js`, `data` and `tests` folders. `index.html` must sit at the top level. Commit.
3. Open **Settings > Pages**. Set Source to **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a short wait the same page shows your link, `https://<username>.github.io/<repository>/`.

To try it first, double-click `index.html`.

The site is public. Keep client or bank data out of the repository. Files loaded with **Import CSV** stay in your own browser and are not uploaded.

## Add a company

- **For yourself:** choose **Get template**, fill one row per year, then **Import CSV**.
- **For everyone using the site:** add a block to `data/companies.js`.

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

`cfi` onwards may be blank. Rules that need a missing figure show "Not enough data". Five-year measures need five consecutive years.

This model suits non-financial companies. Do not use it for banks or NBFCs, where interest is part of operations.

## Files

| File | Purpose |
|---|---|
| `data/companies.js` | Company figures and sources |
| `js/engine.js` | Formulas, flag rules, CSV reader |
| `js/app.js` | Charts and controls |
| `tests/engine.test.js` | Checks; run `node --test` |

Change a flag threshold in `rules()` inside `js/engine.js`.
