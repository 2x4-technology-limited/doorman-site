# Doorman by JOHN CRM

[Open the website](https://doorman.johncrm.com/) · [Join the waitlist](https://doorman.johncrm.com/#waitlist)

A preview of Doorman attendance and payroll. Follow a fictional employee from clock-in to payday. The same 45 minutes of overtime appear on a timesheet, in a manager’s approval, in payroll and on a payslip. All employees and figures are illustrative.

## Tour controls

Scroll, use the left and right arrow keys, or choose a chapter below the preview. **See how Doorman works** starts the guided tour. The lower-right control pauses and resumes it. A scroll gesture returns control to the visitor.

On mobile, scroll freely through the animation. Each chapter takes about one screen of scrolling. The menu slides in from the right and pauses the tour. Switch languages without closing it, expand **Features** to jump to a chapter, or swipe right to dismiss it.

Scrolling, playing the tour and choosing chapters keep the homepage URL unchanged. Existing links such as `#waitlist` still open their destination, then the site clears the chapter fragment. **Visit johncrm.com** in the mobile menu opens JOHN CRM in a new tab.

**Read the tour** gives each chapter its own section. Use the book beside the language selector or the reading option in the mobile menu. This view opens automatically when the browser requests reduced motion. The header offers English, Traditional Chinese and Simplified Chinese. First visits in the Hong Kong time zone use Traditional Chinese. Other first visits use English.

## Clock-in methods

The **Clock-in methods** menu opens five standalone examples under `/clock-in/`. Card, face recognition and fingerprint illustrate records imported from compatible time clocks. GPS and Wi-Fi are marked **Planned** in both menus and on their pages. The previews use fictional records and never request device, biometric, location or network access.

Each walkthrough follows an employee, a manager and an example pay statement. The staff card example and the homepage follow the same shift. John earns HK$960 for eight hours plus HK$135 in approved overtime. The homepage also shows the full March pay period.

## Development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To check the production build and browser behavior run

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser tests serve the built site on port 4192 and intercept signups and the chat script. Tests use synthetic addresses without contacting the production list. Manual signups and messages from the development site **do** reach the live services.

To check the tour, touch controls and accessibility in all three browser engines, also run

```sh
npx playwright install firefox webkit
npm run test:browser -- --browser=all
```

## Project structure

| File | Purpose |
| --- | --- |
| `src/tour/timeline.ts` | Chapter timing, shared motion functions and the fictional pay example |
| `src/tour/useTour.ts` | Native scrolling, playback, pausing, resizing and chapter links |
| `src/tour/Hero.tsx`, `Attendance.tsx`, `Pay.tsx` | Translated device screens, badge, shift record and pay calculation |
| `src/locale.ts` | Copy and saved language preference |
| `src/methods/` | Menu labels, translated workplace stories, shift data and pay examples |
| `src/assets/methods/` | Original AI-generated workplace photos and responsive WebP versions |
| `scripts/clock-in-pages.json` | Static page addresses and metadata used by Vite and the publishing checks |
| `src/Waitlist.tsx`, `src/signup.ts` | Signup UI, validation, timeout and response handling |
| `backend/Waitlist.gs` | Apps Script source template with a placeholder for the private spreadsheet ID |

## Publishing

GitHub Pages serves the root of the `gh-pages` branch over HTTPS. The source stays on `main`. The organization currently disables Actions for this repository, so the site uses a prebuilt static branch with a `.nojekyll` marker.

Cloudflare DNS points `doorman.johncrm.com` to `2x4-technology-limited.github.io` with a DNS-only CNAME. GitHub Pages handles the certificate. Keep [public/CNAME](public/CNAME) in the build so each release preserves the custom domain.

After pushing a reviewed change to `main`, run `npm run publish:pages` from a clean checkout. It runs the tests, builds the app and pushes an allowlisted set of files from `dist/` to `gh-pages`. This keeps the site's history and leaves the working branch and index alone. Check the public URL after GitHub finishes publishing.

The [GitHub Actions workflow](.github/workflows/pages.yml) is available if the repository later uses Actions for publishing. Select GitHub Actions in Pages settings before switching to that workflow.

## Website chat

The public JOHN CRM WebChat snippet in [index.html](index.html) connects the site to the Doorman workspace. Manage the greeting and appearance under Configurations → WebChat and edit visitor answers under Knowledge Base → Everyone. The widget keeps chat history in browser storage. Opening chat pauses guided playback.

[Controls.tsx](src/Controls.tsx) places the launcher above the chapter arrow. When updating the widget, check its closed size, fixed offsets and open state against [style.css](src/style.css). Test typing and closing chat on a phone without submitting a message.

## Waitlist maintenance

The form posts the address to a public Apps Script web app without Google credentials. The response contains only a status. The browser confirms success after reading `saved`. A duplicate receives the same confirmation without changing the original timestamp. Failed requests keep the email in the form for retry. The form does not store the email in browser storage.

The spreadsheet and live deployment are managed separately from Pages. Keep the Sheet restricted. Use a tab named `Waitlist` with **Email address** and **Signup date (HKT)** in A1 and B1, and set the spreadsheet time zone to Hong Kong. The script uses a lock for concurrent writes, exact text matching for duplicates, a hidden field and a best-effort burst limit. Apps Script service quotas still apply.

To update the backend, apply the template in the private Apps Script editor, keeping the real spreadsheet ID there. Update the existing web app deployment with a new version so the public URL stays stable. If the URL changes, update `src/signup.ts`, rebuild and verify a signed-out submission. Never put spreadsheet IDs, subscriber lists, access tokens or account credentials in the repository.

## Assets

[Inter](public/fonts/inter-OFL.txt) is served locally with its SIL Open Font License. Product illustrations use HTML, CSS, SVG and [Lucide](https://lucide.dev/). The [portrait of John Doe](src/assets/john.webp) is AI-generated for this preview.

The [Doorman wordmark](public/doorman.svg) uses custom SVG outlines with wide letter spacing. The header, product tour and waitlist share this file. The footer links to JOHN CRM using its [own logo](src/assets/johncrm.svg).

The [phone and card reader](src/tour/Device.tsx) share a single slim 3D body. The [tour timeline](src/tour/timeline.ts) controls its rotation and shape. The aluminum edge stays the same thickness as the phone throughout the turn.
