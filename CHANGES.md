# What changed
1. Emails: real delivery (server/mailer.ts). Set RESEND_API_KEY or SMTP_*. Failures are reported honestly.
2. OTP: emailed by the server; no demo codes (123456 / 8842 removed).
3. Parent lock: parent login (email+PIN), server-verified unlock, no master PINs, PIN never sent to browser.
   Child links device in "Parent Connect > Link to parent" using the 6-digit code from the Parent Command Center.
4. Reports: server/reportEngine.ts - quiz accuracy, week-vs-week change, per-topic improvement, weak topics, real study minutes. XP not used.
5. Weekly report: Sunday 18:00 (REPORT_TZ_OFFSET_MIN, default IST), emailed (+WhatsApp if configured). Server must be running continuously.
6. Bottom-left parent chat button (ParentWhatsAppFab) + WhatsApp webhook at /api/whatsapp/webhook.
7. Live camera: child must tap Allow each time; red "parent is watching" banner; peer-to-peer, nothing recorded.
8. XP: quizzes pay by score (<50% = 0), labs 5 XP, chem lab XP only for verified reactions.
9. AI: circuit breaker for bad models, concurrency 12, shorter timeouts. Chem assistant no longer fakes answers.
Not verified in a browser - run `npm install && npm run dev` and test each flow.
10. News: feeds fetched in parallel (+Indian Express, TOI, BBC), refreshed in the background every 31 min, honest AI fallbacks; new 'Search any news' box (instant headlines + AI summary written only from them, cached).
11. Chem lab now uses the verified reaction engine (HCl+NaOH, AgNO3+NaCl, Mg+O with temperature...). 12. Exit-app PIN and legacy lock polling are server-verified; no master/default PINs anywhere. 13. AI failures are labelled honestly (no generic text passed off as an answer); on-screen banner when GEMINI_API_KEY / email are missing. 14. 3D tilt cards on the landing features.

## Redesign round: landing, home, simulator, email

- **Landing page**: new full-screen animated gradient hero (canvas, no video file; pauses off-screen, still frame for reduced-motion), prompt box, short sections (tutor / labs / parents / classes / FAQ). Typed question carries into the AI Tutor.
- **Home**: the 20-pill tab strip and stats block are gone. Home is now a greeting + one prompt box + 4 "Start here" cards + 3 "Today" cards + tools grouped by purpose. Everything else is behind a search launcher (Ctrl/Cmd+K, "More", mobile "More"). Single source of truth: `src/data/toolCatalog.tsx`.
- **Look**: whole app re-themed to navy + electric blue (Tailwind `purple`/`pink` tokens remapped, ~85 hard-coded purple colours shifted, Manrope font).
- **Simulator**: pick-a-lab grid + fuzzy search (9 labs); unknown topics now say so and hand off to the AI Tutor instead of showing a generic box; each lab is wrapped in an error boundary.
- **Email**: `GMAIL_USER` + `GMAIL_APP_PASSWORD` shortcut, readable SMTP errors, opt-in `DEMO_MODE=true` to show OTP on screen. See `docs/EMAIL_SETUP.md`.

## Round 2

- **Infinity Live** rebuilt: hands-free voice conversation with a flowing orb (`src/components/live/FlowOrb.tsx`). The AI answers sentence by sentence while it is still writing (new `/api/live-voice/stream`), then listens again by itself. Tap the orb to interrupt. 9 Indian languages, typed fallback, history, save to notes, +10 XP per 5-question session.
- **YouTube Analyzer**: handles Indian-language videos (captions auto-translated, plus direct Gemini video understanding as a first attempt) and always writes the summary in English. Shows a "Language → English" badge.
- **Homework Helper**: now a hint ladder (no direct answers). Students press "I have my answer" and the AI checks it; XP is awarded only for a correct answer. Full solution only after many hint requests.
- **Home page** redesigned as a bento layout with live previews of the main tools, a "Today" row and tools grouped by purpose.
- **Audit**: every one of the 25 tools opens and renders without errors, and every `/api/...` route used by the front end exists on the server.

## Round 3: PDFs, study tools, PDF Studio

- **One PDF engine** (`src/lib/pdfKit.ts`). The old PDFs used the built-in font, which cannot print symbols such as ², √, → and ₂, and placed text at fixed positions, so text overlapped and broke. The new engine embeds a Unicode font (`public/fonts/DejaVuSans*.ttf`), measures every block before drawing and starts a new page when needed. One website theme (blue/violet cover, clean white pages) for every PDF.
- **All PDFs moved to it**: chapter vault, quiz + answer key, flashcards, chapter summary, infographic, chat notes, maths formulas, social-science timeline, question bank, parent/academic report, homework report, YouTube notes, Teachers Corner guide, Idea Master blueprint.
- **Chapter vault PDFs** are now written by the AI for the exact chapter (new `/api/pdf-studio/generate`), with the bundled notes as an offline fallback. The question-bank PDF used to contain no questions; it is now real content.
- **PDF Studio** (new tab, also on the AI Tutor tool grid): type a topic or upload/paste your own material and choose notes, important questions, revision sheet, practice paper, full chapter pack or your own request. Preview on screen, download, or save to notes.
- **Flashcards** rebuilt: flip deck, keyboard control, Got it / Again, only-missed mode, shuffle, listen, PDF, remembers the last deck. New strict endpoint `/api/flashcards/generate` (the old one parsed free text with regular expressions).
- **AI Podcast** rebuilt: longer, natural two-host script (`/api/podcast` rewritten, no more fake filler on errors), a player with speaker highlight, transcript with jump-to-line, speed, save and PDF.
- **AI Study Tools card** redesigned as a tile grid.

Server files that changed: `server.ts` (new routes `/api/pdf-studio/generate`, `/api/flashcards/generate`; rewritten `/api/podcast`).
Remember to deploy the `public/fonts` folder too, because PDFs load the font from there.

## Round 4
- **Sign in with Google** (real Firebase popup). Setup steps: `docs/GOOGLE_SIGNIN.md`.
- **Dust page transition**: the tab you leave crumbles to dust, the new tab rises in (`src/lib/dust.ts`, respects reduced-motion). Plus cursor glow and button press feel.
- **Daily Goals redesigned**: progress ring, streak, subject tags, quick suggestions, filters, XP + confetti kept.
- **Infinity Live microphone**: checks permission first and says exactly what is wrong (blocked / no microphone / used by another app / no internet).
- Friendlier "can't reach the server" messages in Flashcards, Podcast and PDF Studio.
