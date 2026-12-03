# Developer Trends · 2020–2026

A buildless, interactive webpage comparing the Stack Overflow Developer Surveys. The `dist` directory is the complete deployable site. No API keys, external chart libraries, build step, or runtime dependencies are required.

## Live website

https://manganjokean.github.io/developer-survey-trends-2020-2026/

The main branch contains source files. The gh-pages branch publishes the contents of dist.

## Preview

From this directory, run `python -m http.server 4173 --bind 127.0.0.1 --directory dist`, then open http://127.0.0.1:4173/. Serve over HTTP: opening `index.html` directly as a file can block the data.json request.

## Contents

- `dist/index.html`: answers to parts a–c, interactive charts for part d, methodology, sources, and AI disclosure.
- `dist/app.js`: SVG charts, series selection, keyboard-accessible tabs, year snapshots, and exact data tables.
- `dist/style.css`: responsive and print styles.
- `dist/data.json`: source percentages and AI metrics.
- `dist/survey-trends.csv`: downloadable data with per-year source URLs and comparison notes.

All numbers come from official Stack Overflow survey pages, verified December 3, 2026. Technology data uses All Respondents to the specific question. 2026 AI values are separated from earlier years because question wording and categories changed. Missing values are not treated as zero. The page explains sample changes and distinguishes reported use, planning, trust, and admiration.

AI disclosure: OpenAI ChatGPT/Codex assisted with research, extraction, analysis, code, and testing. No numbers are AI forecasts. The GitHub repository and GitHub Pages website are public. The earlier Sites deployment remains private.

