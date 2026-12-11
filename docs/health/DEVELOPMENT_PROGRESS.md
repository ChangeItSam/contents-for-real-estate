# Health & Fitness: development progress

**Decision (Sam, 11 Dec 2026):** build the LifeFit AI specification *inside* the Wealth Path Planner's Health tab, on the existing Cloudflare stack (D1, Worker, static PWA). There is no separate app and no new paid accounts for now.

Files:
- `planner/health-engine.js`: pure rules
- `planner/health.js`: UI
- `planner/tests/health-engine.test.js`: tests
- `docs/health/HEALTH_SAFETY.md`: safety rules

Member data lives in `D.health`, synced with the rest of the Planner.

## Done ✅

- [x] Separate, explicit health-data consent (versioned HC-1.0) before any health question
- [x] One question per screen, large cards, progress bar, save and resume, "Later (Esc)", optional questions skippable, "why we ask" on sensitive questions
- [x] Units: kg/lb and cm/ft-in, converted both ways and tested
- [x] Urgent-symptom screen first, with emergency guidance; coaching suspended
- [x] PAR-Q+-style readiness screen, conditions, injuries, pregnancy (female only), eating-disorder risk
- [x] Versioned deterministic safety engine (HS-1.0), safety log, missing data blocks calculations
- [x] Baseline: BMI band, Mifflin-St Jeor BMR, TDEE and macros, all labelled as estimates
- [x] Goals:
  - one main goal plus secondary goals
  - requested date checked against a safe date, unsafe targets raised
  - monthly milestones
  - pause, resume, change and complete; goal history
  - maintenance mode when the goal is reached
- [x] Roadmap review and "Accept my plan"; versioned plans (`h.plan`, `h.plans`)
- [x] Today: greeting, progress ring, targets, quick log (steps, water, weight), workout, meals with swap, other-food log, daily check-in (energy, mood, soreness, sleep, pain), coach tip
- [x] Workout engine:
  - 25-exercise library with how-to, common mistakes, muscles, equipment, easier alternatives and contraindications
  - plans by goal, experience, place, days and minutes
  - injury and condition swaps
- [x] Workout player: sets, rest timer, easier option, pain stop, effort (RPE) and pain at the end, conservative progression
- [x] Nutrition: 44 meals tagged for 6 diets and 7 cuisines (Arabic, Indian, Nepali, Pakistani, Filipino, Western, East Asian), portions scaled to the target, allergy exclusions with a label warning, daily rotation, swaps, 7-day grocery list
- [x] Weekly review (adaptive):
  - rolling 7-day weight trend and adherence
  - holds on pain, simplifies on low adherence, waits 3 weeks before proposing a plateau change
  - proposals with reason, benefit and safety; the member confirms; history kept
- [x] Progress: steps chart, weight with 7-day average, measurements, strength log, streak, downloadable report
- [x] Coach: 8 guided topics answered from the member's own plan, with fasting safety referral
- [x] Reminders: water, walks, session, wind-down, weigh-in; quiet hours; private previews; no guilt wording; calendar entries
- [x] Privacy: export JSON, delete all health data (with confirmation); the advisor does not see health answers
- [x] Health goals in Goals (category Health & fitness), kept off the money goal dial
- [x] Tests: 15 engine unit tests (units, formulas, safety classes, unsafe targets, dates, milestones, weekly review, progression, quiet hours); 6 browser journeys (loss, gain, restricted, eating-disorder risk, urgent, imperial)

## Not built yet / needs a decision ⏳

- [ ] **AI coach free-text chat** (Claude API): needs an API key on the Worker and a monthly budget. Designed server-side, with the CoachResponse schema, safety checks and user confirmation.
- [ ] **Apple Health / Google Health Connect step and weight import**: needs the native store apps (Apple and Google developer accounts).
- [ ] **Barcode scanning, food photo recognition, USDA / Open Food Facts search**: needs data licences and an API decision.
- [ ] **Push reminders when the app is fully closed**: the server push channel exists for briefings; health reminders still need to be added to it.
- [ ] **Arabic, Nepali and Hindi text for the Health tab**: uses the app's existing translation layer, still to review.
- [ ] **Admin aggregate health statistics**: no per-member health records for admins, by design.
- [ ] **Clinical review of HS-1.0** before marketing beyond general wellness.
- [ ] **Separate LifeFit app** (React Native, Supabase): deferred by Sam's decision.

## Known limitations

- Steps and weight are typed in by the member (manual fallback only).
- Reminders show while the Planner is open or running in the background with notifications allowed; calendar entries cover the rest.
- Calorie values are estimates from standard formulas, not measurements.
