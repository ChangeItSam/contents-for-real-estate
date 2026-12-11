# Life & Family: development progress

Sam's spec: "AI-Powered Lifestyle & Family Planner" (11 Dec 2026). Built inside the Wealth Path Planner, on the same stack
(static front end in `planner/`, Cloudflare Worker + D1, Google Apps Script/Sheet). No new accounts, databases or paid services.

## Phase 1 (done, 11 Dec 2026)
- **Navigation:** 👨‍👩‍👧 Family tab on top (phone: Home, Calendar, Path, Family, Routine, Journal). Studio and Tutorial open from ⚙️ Settings.
- **Questions:** 24 questions, one per screen, all skippable, saved as you go, "Later (Esc)" to continue another time
  (about you, ideal life with 14 dream cards, family, money and time).
- **My circle:** visual circle plus a profile per person: relationship, birthday (year optional), anniversary, city, keep-in-touch
  reminder, likes, sizes, gift likes/dislikes, food to avoid, notes. A note can become a gift idea or a suggested goal, only by the member's choice.
- **Dates:** birthdays and anniversaries from profiles, plus custom dates (yearly or one-off), each with its own reminder days.
  29 February birthdays use 28 Feb or 1 Mar (member's choice). Occasion steps: idea and budget → gift → book → check → message → the day.
- **Reminders (real):** calendar entries in the member's Planner calendar (phone calendar feed with alerts), email reminders through
  the existing `/api/pl/rems` queue (kind `fam`, next 60 days), and a note in the app on the day.
- **Goals:** rule-based suggestions from the answers and the circle (family-engine.js). Each has title, reason, category, people,
  priority, date, cost and monthly amount, hours a week, resources, milestones, recurring actions, success criteria, measure,
  dependencies, review frequency and affordability. Approve / edit / later / not for me / new suggestions. Approved goals add their
  recurring actions to the calendar and appear in Goals (category Family, not counted on the money dial).
- **Overview:** greeting, next best action, quick add (person, date, note, goal), coming up, today, goal progress, budget and time check.
- **Privacy:** family data is never shown in Admin (`delete d.fam` in the app; `delete ad.fam` in the Apps Script, which Sam must
  redeploy). Download and delete all family data; delete one person, date, note or goal. Privacy policy section `#family`.

## Files
- `planner/family-engine.js` (logic, tested), `planner/family.js` (screens), `planner/tests/family-engine.test.js` (11 tests)
- `planner/index.html` (tab, wiring, Settings buttons), `planner/dial.js` (family goals off the money dial)
- `planner/privacy/index.html`, `tools/leads-sheet-apps-script.gs`

## Known limitations
- Suggestions are rules, not a language model. The AI companion needs Sam's decision on a Claude API key (Phase 3).
- Photos and attachments for people are not stored yet (would need file storage).
- Movable festivals (Eid, Diwali, Dashain) are added per year by the member; no lunar calendar library yet.
- Phone alerts need the member to add the Planner calendar to their phone once (Calendar › Add to my phone calendar).

## Phase 2 (next)
Gift recommendation engine, lifestyle vision board, activity planner, travel planner, Money link with permission, life balance wheel.
