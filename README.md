# Doorman

[Open the website](https://2x4-technology-limited.github.io/doorman-site/) · [Join the waitlist](https://2x4-technology-limited.github.io/doorman-site/#waitlist)

A preview of Doorman attendance and payroll. Follow a fictional employee from clock-in to payday. The same 45 minutes of overtime appear on a timesheet, in a manager’s approval, in payroll and on a payslip. All employees and figures are illustrative.

## Tour controls

Scroll, use the left and right arrow keys, or choose a chapter below the preview. **See how Doorman works** starts the guided tour. The lower-right control pauses and resumes it. A scroll gesture returns control to the visitor.

**How it works → Read the tour** gives each chapter its own section. This view opens automatically when the browser requests reduced motion. The header menu offers English, Traditional Chinese and Simplified Chinese. First visits in the Hong Kong time zone use Traditional Chinese. Other first visits use English.

## Development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, including the project path `/doorman-site/`. To check the production build and browser behavior run

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser tests serve the built site on port 4192 and intercept signups. Tests use synthetic addresses without contacting the production list. A manual submission from the development site **does** reach the live endpoint.

## Project structure

| File | Purpose |
| --- | --- |
| `src/tour/timeline.ts` | Chapter timing, shared motion functions and the fictional pay example |
| `src/tour/useTour.ts` | Native scrolling, playback, pausing, resizing and chapter links |
| `src/tour/Hero.tsx`, `Attendance.tsx`, `Pay.tsx` | Translated device screens, badge, shift record and pay calculation |
| `src/locale.ts` | Copy and saved language preference |
| `src/Waitlist.tsx`, `src/signup.ts` | Signup UI, validation, timeout and response handling |
| `backend/Waitlist.gs` | Apps Script source template with a placeholder for the private spreadsheet ID |

## Publishing

A push to `main` runs the [GitHub Pages workflow](.github/workflows/pages.yml). It checks TypeScript, runs unit and browser tests, and publishes only `dist/`. In repository settings, Pages uses GitHub Actions. The Vite base and metadata use the project URL above.

## Waitlist maintenance

The form posts the address to a public Apps Script web app without Google credentials. The response contains only a status. The browser confirms success after reading `saved`. A duplicate receives the same confirmation without changing the original timestamp. Failed requests keep the email in the form for retry. The browser stores only the language preference.

The spreadsheet and live deployment are managed separately from Pages. Keep the Sheet restricted. Use a tab named `Waitlist` with **Email address** and **Signup date (HKT)** in A1 and B1, and set the spreadsheet time zone to Hong Kong. The script uses a lock for concurrent writes, exact text matching for duplicates, a hidden field and a best-effort burst limit. Apps Script service quotas still apply.

To update the backend, apply the template in the private Apps Script editor, keeping the real spreadsheet ID there. Update the existing web app deployment with a new version so the public URL stays stable. If the URL changes, update `src/signup.ts`, rebuild and verify a signed-out submission. Never put spreadsheet IDs, subscriber lists, access tokens or account credentials in the repository.

## Assets

[Inter](public/fonts/inter-OFL.txt) is served locally with its SIL Open Font License. Product illustrations use HTML, CSS, SVG and [Lucide](https://lucide.dev/). The portrait of Chloe is AI-generated for this preview.
