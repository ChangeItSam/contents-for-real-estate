# Landlord Hub: master spec and progress

Source: Sam's "Landlord Hub" blueprint (12 Dec 2026). The hub lives inside **Portfolio › 🏠 My properties** and each property's sheet. There is no separate app and no second copy of a property.

## Architecture
- **Records:** the existing assets in `D.port.assets` (`cat: 'prop'`). They sync with the member's data as before.
- **Logic:** `planner/landlord-engine.js` (`LHE`). These are pure functions with unit tests in `planner/tests/landlord-engine.test.js`.
- **Screens:** `planner/landlord.js` (`LH`). It is loaded only when needed by `own.js`.
- **Access:** gated like the other landlord tools. They are for the advisor's buyers (`PP()`).
- **Photos:** defect photos are stored only on the device (IndexedDB `lhphotos`). They are never uploaded.

```mermaid
stateDiagram-v2
  off: Off-plan / construction
  off --> notice
  notice --> final
  final --> snag
  snag --> fix
  fix --> snag: re-inspect
  fix --> keys
  keys --> ready
  ready --> decide
  decide --> listed
  decide --> live
  decide --> sale
  listed --> leased
  leased --> moveout
  moveout --> vacant
  vacant --> listed
  sale --> sold
```

## Premium Hub UI (12 Dec 2026, Sam's design brief)
- `planner/landlord-app.js` (`LHA.app`) is a full-screen Hub, opened from the Landlord Hub card in Portfolio. It renders inside a shadow root, so Planner theme styles never restyle it.
- **Colours:** follow the Planner's current theme (one brand, Sam's call on 12 Dec 2026). Background, cards and lines are read from the live app, with the Planner's yellow/gold accents, cyan for gains and pink-red for overdue items. There is no separate Hub theme switch.
- **Screens:**
  - Overview: hero value, rings, actual vs expected rent, attention list, next 30 days.
  - Properties: photo cards, detail sheet, actual vs projected value with a growth slider.
  - Rent: tenant card, renewal countdown, cheque timeline (tap a cheque to mark it received).
  - Care: maintenance requests with on-device photos and contractor quotes; handover rings.
  - Cash flow: month calendar and 12-month in/out/net chart.
  - Tools: investment calculator, rule-based assistant that answers only from the member's records, document vault (each property's Papers tab), theme switch.
- **Photos:** each property can have the member's own photo, kept on the device. Until one is added, a licensed CC0 Dubai photo from `/planner/bg` is chosen by area. No AI-generated buildings are used.
- **Maintenance request fields** (on `a.mx` items): `req, pri, ph[], q[{who,v,at,ok}], who, fixed`. When a quote is chosen, its amount becomes the cost.

## Data added to a property (asset)

| Field | Content |
|---|---|
| `lc` | `{ st, at, hist: [{from, to, at, by, note}] }`: the lifecycle stage plus an audit trail. The owner sets the stage; it is never completed from an estimated date. If no stage is set, it is derived from `kind`, `ho` and `rent`. |
| `hov.t` | `{ key: { done, at, note } }`: the 17-item handover checklist |
| `hov.appt`, `hov.reinsp` | Handover and re-inspection dates (these also create calendar reminders) |
| `hov.d` | Defects: `{ id, room, what, sev: minor/major/critical, resp: dev/owner/contr/tenant, due, st: open/sent/fixed/ok/reopen, note, ph: [device photo keys], hist }` |
| `hov.w` | Warranties: `{ id, what, from, to, src }`. Entered from the member's own documents and never invented. A reminder is set 30 days before the end. |

## Definitions (spec §9)
- **NOI** = annual rent on the current lease − operating costs paid by the owner this year (repairs, service charge, insurance, fees, other). It excludes mortgage, capex/furnishing, tax and tenant-paid costs. If no service charge was recorded, the estimate is used and flagged.
- **Gross yield** = annual rent ÷ basis. **Net yield** = NOI ÷ basis.
- **Bases:** purchase price; all-in (price + 4% DLD + entered fees); and today's estimated value. Each is shown separately and labelled.
- **Occupancy** = days covered by a lease ÷ rentable days this year (from handover).
- Money is added in fils (integers) to avoid rounding drift.

## Compliance assumptions
- There is no simulated DLD, Ejari, DEWA or bank integration. All of these are manual entries with official links.
- Rent-increase guidance uses the existing RERA index logic in `own.js` (`rentCap`). It is a guide, not legal advice.
- Contract templates, notices and eviction steps need review by UAE counsel before release (Phase 4).

## Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Shared property records, lifecycle stages with history, handover checklist, snagging/defects, warranties, Landlord Hub overview (value, rent collected, NOI, yields, occupancy, next 30 days in/out, urgent actions), per-property performance | ✅ Done 12 Dec 2026 |
| 2 | Leasing: listing checklist, applicant pipeline, tenant portal (invite login), documents, Ejari steps | Needs tenant invite logins |
| 3 | Rent, cheques, deposit, owner ledger, statements | Partly exists (cheques, deposit, repairs); ledger to add |
| 4 | Maintenance tickets with tenant access, reminders, renewal, move-out and exit | Needs Phase 2 logins; counsel review for notices |
| 5 | Analytics, AI summaries, integrations | Needs approval and keys |
| 6 | Security review, accessibility, Arabic localisation | — |

## Phase 1 checklist
- [x] Existing features kept (Pay, Build, Landlord, My building, Papers, wizard, reminders)
- [x] Engine unit tests (8)
- [x] Phone and desktop journeys: stage change, checklist, defect with photo, warranty, hub, performance; 0 errors
- [x] Calendar reminders for appointment, re-inspection, defect deadlines and warranty end
