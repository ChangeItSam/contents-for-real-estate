# Health & Fitness: safety rules (HS-1.0, 2026-12-11)

The Planner's Health section is an **adult wellness companion, not a medical device**. It screens; it does not diagnose, prescribe, change medication or recommend supplements. These rules live in `planner/health-engine.js` (`safety()`), are deterministic and versioned, and are covered by `planner/tests/health-engine.test.js`.

> ⚠️ **Status:** written by the product team from published screening guidance. They **must be reviewed by a qualified clinician** before the product is promoted as anything beyond general wellness guidance.

## Classes (most serious wins)

| Class | Triggered by | What happens |
|---|---|---|
| **urgent** | Any warning sign *right now*: chest pain or pressure, severe shortness of breath, fainting, stroke signs | Urgent-help screen (UAE ambulance 998, or local number). All coaching suspended until the member confirms the signs were checked. |
| **assess** (professional assessment) | PAR-Q+ items: heart condition or high blood pressure diagnosed, chest pain with activity, dizziness or loss of consciousness, supervised-exercise only · heart condition · pregnant or postpartum · eating-disorder risk ("yes" or skipped) · under 18 | Affected parts paused: no intensity (walking and mobility only), and for pregnancy, eating-disorder risk and under-18s no calorie deficit, no weight goal, and calorie numbers hidden. |
| **modified** | Other PAR-Q+ items (long-term condition, medication, bone or joint problem) · high blood pressure, diabetes, asthma, joint pain, other condition · an injury entered | Plan adjusted: exercises that load a sore area swap to easier alternatives, and the member is shown a note. |
| **standard** | None of the above | Standard plan. Shown as "no concerns found from your answers", explicitly *not* medical clearance. |

## Blocks

- **calc**: age, height or weight missing. No calorie or BMI numbers are shown.
- **plan**: the safety questions are unanswered, or the class is urgent.
- **deficit**: no energy deficit (calories are set to estimated maintenance).
- **weightGoal**: no weight target; the goal becomes habits, movement and energy.
- **intensity**: walking and mobility only; step target capped at 7,000.

## Goal and nutrition limits

- Weight loss is about 0.5 kg a week, never more than 0.75% of body weight a week. A requested date that needs a faster rate is replaced by the safe date, and the member is told why.
- A weight target below BMI 18.5 is raised to the BMI 18.5 weight.
- The calorie floor is 1,500 kcal (male formula) or 1,200 kcal (female formula), and the deficit is never more than 20% of estimated needs.
- Muscle gain is +0.25 kg a week, and +250 kcal over maintenance.
- On a plateau there is **never an automatic calorie cut.** After 3 weeks with ≥80% adherence the review asks about logging and weighing first, then proposes more steps. The member must confirm any change.
- Pain reported in a check-in or the workout player means no progression that week, plus advice to see a doctor or physiotherapist; chest pain → 998.
- Fasting advice is withheld (referral to a doctor) for diabetes, pregnancy, heart condition, long-term medication, eating-disorder risk or under-18s.

## Logging

Every change of safety class, and every pain event, is written to `D.health.safetyLog` with a timestamp, the rules version and the reasons.

## Sources the rules follow

- PAR-Q+ (Physical Activity Readiness Questionnaire for Everyone), the readiness questions.
- Mifflin-St Jeor resting energy equation (1990), used for estimates only and labelled as such.
- WHO adult BMI bands (18.5 / 25 / 30), used for screening only.
- General guidance that energy-restricted diets are not for pregnancy, under-18s or eating-disorder risk without specialist care.
