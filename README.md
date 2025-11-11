# Runner Dashboard (CSV) — Next.js reference
INTERVIEW TASK FROM CERTAIN COMPANY 
This repo contains a small Next.js app implementing a CSV Runner Dashboard->> It parses a CSV with columns: `date`, `person`, `miles run` and shows summary metrics, per-person and overall visualizations, and a data table.

## What I built
- A minimal Next.js app (pages-based) with a `RunnerDashboard` page at `/`.
- CSV parsing and validation using `papaparse`.
- Metrics: total runs (count), average, min, max (overall and per-person views).
- Charts using `recharts`: overall bar chart (total & average miles per person) and per-person area chart over time.
- Error handling for missing/invalid headers and invalid rows.

I used small local UI wrappers (`components/ui/*`) to mimic the shadcn/ui API used in the reference so you can swap them for real shadcn components later.

## ASSUMPTIONS

A few choices/assumptions I made while building:
-CSV is expected to have three headers exactly: date, person, miles. (Case-insensitive but must exist.)
-date should be in a recognizable format (e.g. YYYY-MM-DD or similar).
-miles is a number — non-numeric values are flagged as invalid.
-I didn’t use a database; all parsing and calculations happen in memory for simplicity.

-ALSO,I DID Use AI tools (like ChatGPT and Copilot) to speed up some boilerplate and helper code, but all logic, validation flow, and structure were manually reasoned, tested, and refined by me.

## Prerequisites
NODE VERSION:
v22.13.1
used npm
no extrenal db(all data rendered and parsed in frontend)
## Quick start (Windows PowerShell)

1. Install dependencies

```powershell
npm install
```

2. Run dev server

```powershell
npm run dev
```
NOW ALL SET


## Run & Verify

Start the local server:

npm run dev
Then open http://localhost:3000

How to verify everything works
Upload the sample CSV from the public folder.

##  Features & Limitations
->Features

CSV parsing + validation
Error handling for bad input
Interactive charts
Overall + per-person metrics
Clean UI with shadcn components 
Responsive and minimal layout

->Known Gaps / Improvements
No persistent storage yet (everything resets on refresh).
Could add multi-file upload or comparison view.
Could improve date parsing with user locale awareness.

## Sample CSV

There's a sample CSV in `public/sample.csv`. Contents:

```
date,person,miles run
2024-01-15,Alice,5.2
2024-01-15,Bob,3.8
2024-01-16,Alice,6.1
2024-01-16,Bob,4.5
2024-01-17,Charlie,7.3
```

Upload this file via the dashboard "Choose File" button or drag-and-drop it onto the upload card.

## notes on Architecture
How it works:

The main entry point is /pages/index.js, which handles file upload, CSV parsing, validation, and rendering of charts + metrics.

The components/ui folder holds small shadcn-style UI building blocks (alert, card, tabs).

styles/globals.css and Tailwind setup (tailwind.config.js, postcss.config.js) handle styling.

A sample CSV (public/sample.csv) helps users test the upload instantly.

Data Flow:

User uploads a .csv file (from UI on index.js).

File is parsed and validated.

Results are shown in cards and tabs (from /components/ui).

Metrics (average, min, max) are calculated instantly and rendered on screen.

No database or API routes were needed — everything runs fully client-side.

## Accessibility & UI

UI was built using shadcn/ui and TailwindCSS, which automatically provide accessible and consistent styling.

Every alert and card includes proper semantic markup.

Focus states and tab navigation work by default.

Spacing, typography, and contrast were kept clean and readable.

The dashboard adapts nicely to smaller screens due to Tailwind’s responsive utilities.

##  how to replace UI with shadcn

- I implemented small local `Card`, `Alert`, and `Tabs` components inside `components/ui` to keep the repo self-contained. Their props mirror the API used in your reference file so you can replace them with shadcn components later: swap imports and keep the same prop names.
- The project uses Tailwind (configuration included). If you want the official shadcn/ui look, follow the shadcn installation guide and replace the UI wrappers.
## folder structure
TASK1.0/
│
├── .next/                      # Next.js build output (auto-generated)
│
├── components/
│       ├── alert.js             # Alert/Toast component for error messages
│       ├── card.js              # UI card wrapper for metric summaries
│       └── tabs.js              # Tabs for switching views (overall/person-wise)
│
├── node_modules/                # Dependencies (auto-generated)
│
├── pages/
│   ├── _app.js                  # Global app setup (imports styles, wraps components)
│   └── index.js                 # Main page — handles CSV upload, parsing, charts
│
├── public/
│   └── sample.csv               # Example CSV file for testing
│
├── styles/
│   └── globals.css              # Tailwind + global styling
│
├── package.json                 # Project metadata + dependencies
├── package-lock.json            # Dependency lock file
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.js           # Tailwind theme setup
└── README.md                    # Documentation (this file)

## Files added / important locations

- `pages/index.js` — main RunnerDashboard page (CSV parsing, metrics, charts, table)
- `components/ui/*` — minimal Card, Alert, Tabs wrappers
- `public/sample.csv` — sample data
- `README.md` — this file
