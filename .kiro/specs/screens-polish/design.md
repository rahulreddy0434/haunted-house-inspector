# Design Document

## Overview

This feature re-skins the existing App to match the eight Screen_Mockups, without changing the AWS calls, the safety rules, or any route's business logic except the one addition in Requirement 18 (the Emergency_Rule and Emergency_Source). It is a styling, layout and small-interaction pass over components and hooks that already exist, plus:

- A new typed Theme_Tokens surface (`src/components/ui/styles.ts`, extended, and a small new `src/lib/theme/tokens.ts` constants module) that both themes read from.
- A self-hosted Inter font, following the existing Creepster pattern in `src/app/fonts.ts`.
- Four new small, pure, presentation-only modules: a Job_Tracker view mapper, the Countdown_Function, the Emergency_Reasons_File and the Emergency_Rule_Wrapper — each a pure function with no AWS calls, each unit- and property-tested without rendering. The Urgency_Badge is a single existing component (no four-step meter, no step mapper).
- A small inline Header_Logo component, a single Urgency_Badge slot on the Results_Page, a Booking_Countdown_Line shown in three places, and a re-styled Copy_Link_Button (Requirements 7 and 19).
- A thin Emergency_Rule_Wrapper in `src/lib/emergency/` that supplies the Emergency_Rule code for a text, and one Emergency_Source tag per call site. The Emergency_Rule and Emergency_Source are saved at the three places a job becomes an emergency (`inspect` pre-check, `inspect` post-check, and the `reply`/`chat` override through `applySafetyOverride`). The routes keep deciding with `replyTriggersEmergency` and the existing checks.
- A guided-intake change (Requirement 16) that swaps two `ChipGroup`s for two native `<select>`s in `StepTwo.tsx`, with no change to `intakeReducer.ts`, `answerMapper.ts`, or `stepValidation.ts`'s contracts — only `StepTwo.tsx` and the `guided-intake` documents change.
- A Desktop_Layout (Requirement 17) added beside each existing Phone_Layout, using Tailwind breakpoint classes (`lg:`, which is 1024 px in the default Tailwind scale) rather than new component trees, so the same JSX renders both layouts.

No new npm package, no new AWS call, no new page route. Safety code (`src/lib/safety/`, `EMERGENCY_MESSAGE`, `src/components/sourceScan.test.ts`) is not edited.

### Why this is not a Correctness-Properties-free feature

Most of this feature is UI rendering, which the workflow's PBT guidance says to test with examples and snapshots, not properties. However, five small areas are pure, input-varying functions newly introduced or newly load-bearing for safety/consistency, so they get property tests: the Job_Tracker status→view mapping, the single Urgency_Badge label-and-colour lookup, the Countdown_Function, the Filter_Chip count function, the dropdown/chip answer-string equivalence (a regression property on existing code), the Live_Summary/Review_Text text equivalence, and the Requirement 18 properties (wrapper agrees with `replyTriggersEmergency`, rule→source mapping, no-homeowner-text, immutability once emergency, rule→sentence mapping). These are listed in Correctness Properties below.

## Architecture

```mermaid
flowchart TD
  subgraph Tokens
    T1[tailwind.config.ts colors] --> T2[components/ui/styles.ts recipes]
    T3["lib/theme/tokens.ts (urgency badge, tracker, filter-chip token constants)"] --> T2
  end

  subgraph Layout
    L1[Site Header + Footer in layout.tsx] --> L2[Home Page]
    L1 --> L3[Results Page]
    L1 --> L4[Pro Pages]
    L5["Layout_Definition (per-page ordered section list, Phone vs Desktop)"] --> L2
    L5 --> L3
    L5 --> L4
  end

  subgraph NewPureModules
    P1["lib/jobs/trackerView.ts (Job_Status -> tracker view)"]
    P2["lib/jobs/bookingCountdown.ts (booked time + now + zone -> countdown text)"]
    P3["lib/emergency/reasons.ts (Emergency_Reasons_File)"]
    P4["lib/emergency/ruleWrapper.ts (text -> isEmergency + Emergency_Rule)"]
    P5["lib/emergency/source.ts (Emergency_Source type)"]
  end

  subgraph ExistingUnchanged
    E1[lib/safety/safetyLayer.ts]
    E2[lib/safety/replyCheck.ts]
    E3[lib/intake/answerMapper.ts]
    E4[lib/intake/intakeReducer.ts]
    E5[lib/jobs/views.ts]
    E6[lib/aws/jobs.ts applySafetyOverride]
  end

  E1 --> P4
  P4 --> E6
  P5 --> E6
  P2 --> L3
  P2 --> L4
  P1 --> L3
  P3 --> L3
  P3 --> L4
```

### Layering rules kept from the existing codebase

- AWS calls stay inside `src/lib/aws/*`; no component or new pure module calls AWS directly.
- Route handlers stay the only bridge from the browser to AWS (per the `structure` steering doc); this feature adds no new route handler, it only adds two optional stored fields (`emergencyRule`, `emergencySource`) written by the existing write paths (`persistInspection`, `applySafetyOverride`).
- `src/lib/safety/safetyLayer.ts` and `src/lib/safety/replyCheck.ts` are unchanged; the new `lib/emergency/ruleWrapper.ts` only reads `SafetyCheckResult.triggeredCondition` (already returned today), and `lib/emergency/source.ts` is a type. Neither changes what counts as an emergency.

## Components and Interfaces

### Theme tokens

`src/components/ui/styles.ts` gains new exported recipes, read by components through classes (so `sourceScan.test.ts` keeps passing):

- `PAGE_BG`, `CARD_14` (14 px radius), `MUTED_TEXT`, `ACCENT_TEXT`, `ACCENT_BUTTON`, `ACCENT_BUTTON_HOVER` — map to the five-colour Normal_Palette of Requirement 1, criterion 1, added to `tailwind.config.ts` under a new `theme.extend.colors.normal` key (`page`, `card`, `card-border`, `text`, `muted`, `accent`, `accent-hover`, `emergency`) alongside the existing `brand`/`urgency`/`haunted` keys. Existing `slate-*`/`blue-*` utility classes used today are replaced by these named tokens where the mockups specify the Normal_Palette; `haunted.*` tokens are untouched.
- `URGENCY_BADGE_COLORS` and `FILTER_CHIP_COLORS` — small `Record`s keyed by `UrgencyLevel` / chip id, holding the exact hex-backed Tailwind classes from Requirement 7, criterion 4 (Soon `#FEF0C7` on `#7A4F01`, Urgent `#FCE3D3` on `#9A3412`, Monitor `#DCF5E6` on `#14532D`, Emergency `#B42318` on `#FFFFFF`) and Requirement 9. `URGENCY_BADGE_COLORS` replaces the ad hoc `URGENCY_CLASSES` map in `UrgencyBadge.tsx` (extended, not replaced wholesale, to avoid an unrelated rewrite), and `FILTER_CHIP_COLORS` adds the matching Filter_Chip classes. The Pro list and the Results_Page read the same badge record, so both show the same colours.
- `CARD_14` and `CARD` keep both the Haunted and Normal arms, per the existing pattern (`haunted:` variant classes beside Normal classes on the same string), so the `haunted:` pairing convention in `styles.ts` is preserved for every new recipe.

### Fonts

`src/app/fonts.ts` gains:

```ts
export const bodyFont = localFont({
  src: '../assets/fonts/inter/Inter-Variable.ttf',
  weight: '400 700',
  style: 'normal',
  variable: '--font-body',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});
```

The user supplies one variable font file, `Inter-Variable.ttf`, and `OFL.txt` in `src/assets/fonts/inter/`. That one file covers the weights 400, 500, 600 and 700, so no static weight files are used or added. `tailwind.config.ts`'s `fontFamily.sans` becomes `["var(--font-body)", "system-ui", "sans-serif"]`; `layout.tsx`'s `<html className>` gains `bodyFont.variable` beside `displayFont.variable`; `globals.css`'s `body { font-family: ... }` switches to `var(--font-body, system-ui, sans-serif)`. No `<link>` to Google Fonts is added anywhere (the mockups' Google Fonts `<link>` is the one deliberate difference already named in the Assumptions).

### Site header and footer (Requirement 2)

`layout.tsx`'s inline header/footer JSX is extracted into two components so the Pro "PRO" tag and "Log out" slot can be passed in without duplicating markup:

- `src/components/ui/SiteHeader.tsx` — props: `{ tag?: 'PRO'; onLogout?: () => void }`. Renders the `HeaderLogo` (see Header Logo below) to the left of the title, the title, the Haunted_Art band (Requirement 11.1, delegated to the existing `HeaderSilhouette`), the optional "PRO" tag, the optional "Log out" button, and `<ThemeToggle />` (which already hides itself via `inEmergency`, so no header-level emergency branching is needed — this keeps the existing `ThemeToggle`/`EmergencyScope` contract unchanged, satisfying Requirement 2 criterion 2 for free).
- `src/components/ui/SiteFooter.tsx` — static footer with the existing text and the new `Weekly_Reset_Link`.
- The root `layout.tsx` renders the single `<SiteHeader />` and `<SiteFooter />` on every route. There is no second header and no route-segment layout for `/pro`.
- The header learns about Pro pages through one small client context, `src/components/pro/ProChromeContext.tsx`. `ProDashboard.tsx` and `JobDetail.tsx` register `{ tag: 'PRO', loggedIn, onLogout }` into this context, and `SiteHeader` reads it to show the "PRO" tag and, only when `loggedIn` is true, the "Log out" button. The body-level "Log out" button in `ProDashboard.tsx` is removed (Requirement 2, criterion 4). The `/pro` access code form registers the tag with `loggedIn: false`, so it shows "PRO" and no "Log out".
- The registration mirrors the existing `EmergencyScope` / `ThemeProvider.registerEmergencyScope` pattern: the Pro page registers on mount and clears on unmount, so other routes see no tag. The context has no AWS calls. It forwards the existing log-out callback and a `loggedIn` boolean that the existing Pro hooks already compute.

### Job Tracker (Requirement 6)

- `src/lib/jobs/trackerView.ts` (new, pure, no AWS): `export type TrackerView = { kind: 'steps'; steps: readonly TrackerStepState[]; currentIndex: number } | { kind: 'end'; reason?: string }` and `export function trackerViewFromStatus(status: Exclude<JobStatus, 'emergency'>, declineReason?: string): TrackerView`. The four step labels are a module constant `TRACKER_STEPS = ['Result', 'Tradesperson reviewing', 'Pick a time', 'Booked'] as const`.
- `src/components/results/JobTracker.tsx` (new) — renders `TrackerView` plus the existing `role="status"` text (reusing `HOMEOWNER_STATUS_TEXT` from `lib/jobs/copy.ts`), "Updates every 30 seconds.", and a Refresh button. It takes the same `polling: UseStatusPollingReturn` prop shape `StatusPanelBody` already takes, so `ResultsView.tsx`'s `NormalResult` swaps `StatusPanelBody`'s status-text block for `JobTracker` while keeping `StatusPanelBody`'s booking-render delegation (`hideBooking` stays `true` there; `JobTracker` itself never renders booking controls, keeping single-responsibility).
- Emergency check: `JobTracker` is only ever mounted from `NormalResult`, which is only ever mounted when `isEmergency` is false (see `ResultsView.tsx`'s existing branch), so "no Job_Tracker and no status request on an Emergency_Page" (Requirement 6.10) holds by the same structural guarantee that already keeps `useStatusPolling` out of the emergency branch today — no new conditional is needed.

### Urgency Badge (Requirements 7 and 19.5)

The Results_Page shows one Urgency_Badge and nothing else for urgency. The earlier four-step meter design is removed: there is no `urgencyMeter.ts`, no `UrgencyMeter.tsx`, no `URGENCY_METER_COLORS` and no `currentMeterIndex`. If those files exist from earlier work, the tasks phase deletes them together with their tests (Requirement 19.16).

- The existing `src/components/results/UrgencyBadge.tsx` is the only component. It shows the text label of the urgency (Monitor, Soon, Urgent, or Emergency), a visible mark from the existing `URGENCY_ICON` map, and the colours from `URGENCY_BADGE_COLORS` in `styles.ts`. Text label and mark are always rendered, so colour is never the only signal (Requirement 7.2, 7.3).
- `RESULTS_LAYOUT` names the slot `'urgency'`. `NormalResult` renders one `UrgencyBadge` in that slot, above the `issue-title` section. It is rendered only by `NormalResult`, never in the `isEmergency` branch of `ResultsView.tsx`, so an Emergency_Page shows only the existing Emergency badge of Requirement 5 (the same structural guarantee as the Job_Tracker).
- Haunted: the badge keeps the plain wording and the badge colours of `haunted-mode` Requirement 8; only its surrounding card changes.
- The label-and-colour lookup is a plain function of the urgency (`URGENCY_BADGE_COLORS[urgency]` plus the label text), which is what Property 2 covers.

### Header Logo (Requirement 19.1 to 19.4)

- `src/components/ui/HeaderLogo.tsx` (new): a small presentational component that returns an inline `<svg>` with the house outline copied from `src/app/icon.svg`. It uses `viewBox` from that file, `width` and `height` of 24, `fill="none"` and `stroke="currentColor"` (or `fill="currentColor"`, whichever the source icon uses), and `aria-hidden="true"` with `focusable="false"`. No new file type, image import or package.
- `SiteHeader.tsx` renders `<HeaderLogo />` and the title text inside one flex row, logo first, with a small gap. The title text stays the accessible name of the header. The logo takes its colour from the title's text colour, so it follows the Normal_Theme and the Haunted_Theme without a theme class of its own.
- Emergency header: the header on an Emergency_Page is unchanged in structure (no Haunted_Switch, no Haunted_Art) and still renders the logo and the title, because `HeaderLogo` sits in the part of `SiteHeader` that has no emergency branch. The logo uses `currentColor` on the plain header, so it carries no `haunted:` class.
- The Contrast_Registry gains a row for the logo on the header background in both themes (see Testing Strategy).

### Booking Countdown (Requirement 19.6 to 19.12)

- `src/lib/jobs/bookingCountdown.ts` (new, pure, no AWS, no network, no stored data): `export function bookingCountdownText(bookedIso: string, now: Date, timeZone?: string): string`. The result is one of "Today", "Tomorrow", "In N days" (N is 2 or more) and "The booked time has passed." This is the Countdown_Function.
- Algorithm:
  1. Parse `bookedIso` to a `Date`. The function expects a valid ISO string, which the stored slots already guarantee through their Zod schema. If the string does not parse, the function throws a `RangeError` and `useBookingCountdown` catches it (see Error Handling).
  2. If `booked.getTime() < now.getTime()`, return "The booked time has passed."
  3. Reduce both instants to calendar dates in the viewer's zone with `Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(...)`. Read `year`, `month` and `day` from the parts. When `timeZone` is omitted, the formatter uses the viewer's zone from `Intl.DateTimeFormat().resolvedOptions().timeZone` (the Viewer_Time_Zone).
  4. Convert each `{ year, month, day }` to a day number with `Date.UTC(year, month - 1, day) / 86_400_000`. Both values are UTC midnights of a calendar date, so their difference is a whole number of days with no daylight saving effect. This is why the function does not subtract the two instants and divide by 24 hours: on a daylight saving change day a calendar day is 23 or 25 hours long, so 24-hour arithmetic gives the wrong day.
  5. `diff = bookedDay - nowDay`. Return "Today" for 0, "Tomorrow" for 1, and `In ${diff} days` for 2 or more. Because step 2 already returned for earlier instants, `diff` is never negative here. A booked time later today than now gives 0.
- Where it is shown (display-only, with no change to stored data, routes, status rules or polling):
  - Homeowner booking confirmation: `BookingControls.tsx`, in the `booked` branch, directly under the `<time>` element of the confirmed slot and before the Status_Safety_Line.
  - Pro job page: the booked summary inside `RespondPanel` in `ActionPanel.tsx`, directly under the booked slot.
  - Pro list: the Status column of the table row in `JobTable.tsx` and the status line of the card in `JobListItem.tsx`, as the text "Booked" with the countdown line under it, only for jobs whose status is `booked` and that have a booked slot. The list item view already carries the booked slot for the list; if it does not, the tasks phase adds the existing `bookedSlot` field to the list item view, which is a read-only addition to a response and is named in that task.
  - The Pro job list shows the countdown once GSI1 projects bookedSlot; that index change waits until after judging.
- Client-side only, hydration-safe: the Viewer_Time_Zone and the current time exist only in the browser. A small hook, `useBookingCountdown(bookedIso)` in `src/hooks/useBookingCountdown.ts`, returns `undefined` on the server and on the first client render, then sets the text in a `useEffect` after mount (calling `bookingCountdownText(bookedIso, new Date())`). Callers render nothing for the line while the value is `undefined`, so the server HTML and the first client render match. The hook does not poll and does not start a timer; the text is recomputed when the component mounts or `bookedIso` changes, and when the existing status poll re-renders the parent with a new slot. The Pro list computes the line once per row after mount through the same hook.
- Emergency pages: `BookingControls`, `RespondPanel` and the list rows only render the line for the `booked` status. An emergency job has status `emergency`, so no component in the emergency branches calls the hook (Requirement 19.8).
- Haunted: the line is plain text in both themes, with no Haunted wording.

### Copy Link Button (Requirements 4.5 to 4.8 and 19.13, 19.14)

- `src/components/results/CopyLinkButton.tsx` keeps its existing behaviour (copy the page address, "Link copied" in an `aria-live="polite"` element for at least 2 seconds, `Copy_Fallback_Box` with the address selected when `writeText` rejects). The change is its look and placement:
  - It is a secondary button drawn with the same recipe as `CopyBriefButton` (shared class string from `styles.ts`, for example `SECONDARY_BUTTON`), with the same copy icon component that `CopyBriefButton` uses (extracted into one shared `CopyIcon` if it is currently inline, so there is one icon source).
  - The label is "Copy link to this page" on one line (`whitespace-nowrap`; the button grows to its content and wraps nowhere at 320 px because the label fits in 280 px at the button's text size), at least 44 px high.
  - It is rendered directly under the Results_Page_Notice in the same section (`notice-copy-link`), so in the DOM the notice text comes first and the button after it.
- Emergency pages never mount it (the same structural guarantee as the Job_Tracker).

### Emergency Reason (Requirement 18)

- `src/lib/emergency/reasons.ts` (new, next to `messages.ts`, not under `src/lib/safety/`):

  ```ts
  import type { EmergencyConditionCode } from '@/lib/safety/safetyLayer';

  export const EMERGENCY_REASON_SENTENCES: Record<EmergencyConditionCode, string> = {
    GAS_SMELL: 'This may be a gas leak.',
    ELECTRICAL_FIRE: 'This may be an electrical fire risk.',
    WATER_ELECTRICAL: 'Water near electricity can cause shocks or a fire.',
    CO_ALARM: 'A carbon monoxide alarm means the air may be unsafe to breathe.',
  };

  /** Total: unknown or absent codes (older jobs, or a job saved before this feature) get no sentence. */
  export function emergencyReasonSentence(code: string | undefined): string | undefined {
    return code !== undefined && code in EMERGENCY_REASON_SENTENCES
      ? EMERGENCY_REASON_SENTENCES[code as EmergencyConditionCode]
      : undefined;
  }
  ```

  This file imports only a type from `safetyLayer.ts` (erased at compile time), so it adds no runtime coupling and does not change `src/lib/safety/`.

- `src/lib/emergency/ruleWrapper.ts` (new, Emergency_Rule_Wrapper, outside `src/lib/safety/`): `export function emergencyRuleFor(text: string): { isEmergency: boolean; rule?: EmergencyConditionCode }`. It calls the unchanged `checkEmergency` with the same single-answer input that `replyTriggersEmergency` uses (`{ location: text, duration: '', recentChanges: '' }`) and returns `isEmergency` and `triggeredCondition` as `rule`. It decides nothing itself. `src/lib/safety/replyCheck.ts` is not changed, and the routes keep calling `replyTriggersEmergency` to decide whether a text is an emergency. The wrapper is called only after that decision is true, to get the rule code. For the inspect route, the rule comes from the `SafetyCheckResult` that the route already holds, so the wrapper is used only for reply and chat text.

- `src/lib/emergency/source.ts` (new): `export type EmergencySource = 'precheck' | 'postcheck' | 'override';`, a type only. Call sites pass the literal directly (`'precheck'` in `inspect/route.ts`'s pre-Bedrock branch, `'postcheck'` in its post-Bedrock branch, `'override'` in the reply and chat override). A booking request carries no Homeowner text and never creates an emergency, so it never sets a source.

- **Data model additions** (see Data Models below): `JobRecord` gains optional `emergencyRule?: EmergencyConditionCode` and `emergencySource?: EmergencySource`. `InspectionResult` gains the same two optional fields so the inspect-response and GET-by-id response can carry them. `HomeownerStatusView`'s `emergency` variant gains an optional `reasonSentence?: string` (pre-computed server-side via `emergencyReasonSentence`, never the raw code, so the client never needs the mapping table — keeping `EMERGENCY_REASON_SENTENCES` a server-only concern is not required by the requirements, but sending the already-resolved sentence is simpler and avoids shipping the mapping to the client twice; the Pro `ProJobDetailEmergency` gains the same `reasonSentence?: string`).

- **Write paths** (no new route, three existing call sites gain one field write each):
  1. `src/app/api/inspect/route.ts`: both `applyOverrides` calls already receive `preCheck`/`postCheck` (a `SafetyCheckResult`). `finish()` is extended to also persist `emergencyRule: safetyResult.triggeredCondition` and `emergencySource: 'precheck' | 'postcheck'` (chosen by which branch called `finish`) when `safetyResult.isEmergency` is true. `applyOverrides` itself is not changed (it stays a pure merge function); the two new fields are added to the `OverrideContext`/`InspectionResult` object assembled right after it, in the route, mirroring how `id`/`createdAt`/`s3Keys` are already assembled there rather than inside `applyOverrides`.
  2. `src/lib/aws/jobs.ts`'s `applySafetyOverride(id, replyText, nowIso)` gains a fourth parameter, `rule: EmergencyConditionCode`, threaded from its two callers (`reply/route.ts`, `chatRoute.ts`). Each caller keeps deciding with `replyTriggersEmergency(text)` (unchanged, still boolean). When it returns true, the caller calls `emergencyRuleFor(text)` from the Emergency_Rule_Wrapper to get the code and passes it on. `applySafetyOverride`'s `OVERRIDE_SET` expression gains `emergencyRule = :rule, emergencySource = :override`. The `book` route does not call `applySafetyOverride` with new data: it only returns the existing emergency (HTTP 409) and writes nothing.
  3. `persistInspection` (dynamodb.ts) already spreads `...result`, so once `InspectionResult` carries the two optional fields from step 1, they are persisted with no change to `persistInspection` itself.
  4. Route order (Requirement 18.6): the new fields do not change the step order of `POST /api/inspect`. The pre-check stays before the rate limiter and before Bedrock. The fields are only added to the object that the route already assembles when it persists. `route.emergencyOverLimit.test.ts` and the existing route-order tests stay unchanged and must keep passing.
  5. Immutability (Requirement 18.8): all three write paths already use a `ConditionExpression` that fails once `status = 'emergency'` (`OVERRIDE_NOT_EMERGENCY` in `jobs.ts`; the `inspect` route only ever runs on a brand-new, not-yet-persisted job, so it cannot double-write). No new condition logic is needed — the existing conditional-write guard that already protects `status`/`urgency`/`isEmergency` is extended to cover the same attributes it already covers, since `emergencyRule`/`emergencySource` are written in the exact same `UpdateExpression` string that is already gated by `OVERRIDE_NOT_EMERGENCY`.

- **Read/display paths**:
  - `toHomeownerStatusView` (views.ts) and `toProEmergencyDetail`/`toProDetail` (views.ts) gain the one extra field, computed with `emergencyReasonSentence(job.emergencyRule)`.
  - `ResultsView.tsx`'s `isEmergency` branch and `StatusPanelBody`'s `view?.status === 'emergency'` branch both already have a `view`/`result` object in scope; each gains one line rendering the sentence (a new small `EmergencyReasonLine.tsx` component: a `<p>` with the fixed `NOTE_BOX`-sibling style described in Requirement 18.9 — no `haunted:` class, same pattern as the existing `NOTE_BOX` recipe that already documents "no haunted: class" for the Pro emergency note).
  - `ProEmergencyView.tsx` gains the same `EmergencyReasonLine` directly under `PRO_EMERGENCY_NOTE`.
  - Requirement 18.15 ("shown with the response that returns it, not after a reload") is satisfied because every place that already returns an emergency result in its HTTP response (`inspect` POST, `reply` POST, `chat` POST/GET, `book` POST's 409 for an existing emergency, `status` GET) is extended to include the same new optional field on the same response body it already returns, and every client-side consumer of those responses (`toEmergencyResult` in `emergencyView.ts`, `viewFromChat`, `applyView`/`applyLive`) is extended to carry the field through unchanged, following the existing pattern where those functions already forward `likelyIssue`/`trade`/etc. verbatim.

### Guided Intake dropdowns (Requirement 16)

- All guided intake components live in `src/components/intake/`. `StepTwo.tsx`'s two `ChipGroup`s for Location and Duration are replaced with two `<select>` elements, each wrapped in a small new `src/components/intake/SelectField.tsx` (mirroring the existing `FreeTextField.tsx` for a label+control+error pattern), reusing `LOCATION_OPTIONS`/`DURATION_OPTIONS` from `lib/intake/options.ts` unchanged, and dispatching the same `setLocation`/`setDuration` actions `intakeReducer.ts` already defines. No reducer, answer-mapper, or validation change: `IntakeChoices.location`/`.duration` keep the same `LocationOption | null` / `DurationOption | null` types, so `mapAnswers`, `exactPlaceLimit`, `validateStep`, and every existing test of those pure functions is untouched (Requirement 16.8 holds structurally, not just by a new test — see Property 5).
- The Sample_Button handler in `GuidedIntake.tsx` already dispatches `applySample` with `location`/`duration` values from `SAMPLE_MANIFEST`; this is unchanged, satisfying Requirement 16.5.
- The guided-intake spec's own `requirements.md`/`design.md`/`tasks.md` are updated in the tasks phase of *this* feature (named in Requirement 16.12) to describe the two `<select>`s in place of the two chip groups; this design does not restate guided-intake's full document, only the touch points above.

### Desktop Layout (Requirement 17)

- `src/lib/layout/sections.ts` (new, pure, no rendering): exports a `LayoutDefinition` type and three constants — `HOME_LAYOUT`, `RESULTS_LAYOUT`, `PRO_JOB_LAYOUT` — each `{ phone: readonly SectionId[]; desktop: { left: readonly SectionId[]; right: readonly SectionId[] } }`, where `SectionId` is a string-literal union naming each section (`'urgency' | 'issue-title' | 'who-to-call' | ...`). These constants are the Layout_Definition the requirements name; they are data, not components, so Requirement 15.9's tests read the constant directly rather than inspecting rendered DOM order, which is both simpler and exactly what "testable without rendering" calls for elsewhere in this design (the same style already used for `trackerViewFromStatus`).
- One DOM order serves both layouts (Requirement 17.12, 17.13). The DOM lists the left column first, then the right column. The Phone_Layout shows that same order in one column. At `lg:` (1024 px) the two columns sit side by side with a CSS grid. No CSS `order` or grid-area reordering is used, so the keyboard Tab order follows the visual reading order in both layouts. The `desktop.left` list followed by the `desktop.right` list always equals the `phone` list.
- The components render their sections by mapping over the Layout_Definition constants, so the constant is the single source of truth for section order. `RESULTS_LAYOUT` is:
  - `phone`: `back-link`, `urgency`, `issue-title`, `likely-diagnosis-line`, `who-to-call`, `likely-cost`, `job-brief`, `questions`, `safe-things`, `chat`, `job-tracker`, `booking`, `notice-copy-link`, `help`.
  - `desktop.left`: `urgency`, `issue-title`, `likely-diagnosis-line`, `who-to-call`, `likely-cost`, `job-brief`, `questions`, `safe-things`, `chat`.
  - `desktop.right`: `job-tracker`, `booking`, `notice-copy-link` (the Results_Page_Notice with the Copy_Link_Button directly under it; the `urgency` slot holds the single Urgency_Badge).
  - Above the two columns on desktop: `back-link`. Below both columns, full width: `help`.
  - Concatenated in order, `back-link` + left + right + `help` equals `phone`.
- `HOME_LAYOUT` and `PRO_JOB_LAYOUT` follow the same rule. On the Home_Page the left column holds the current Step and the right column holds the Inspection_Panel. On the Pro_Job_Page the left column holds job brief with questions, photos, homeowner's answers and chat; the right column holds trade, likely cost, AI confidence and the Respond_Panel. In both, the phone list equals left then right (with `help` last on the Pro_Job_Page), and the DOM follows that order.
- Sticky behaviour (Requirement 17.9): the Inspection_Panel and the Results and Pro-job desktop right columns use a `STICKY_PANEL` class in `styles.ts`, `lg:sticky lg:top-4` (the site header is not sticky, so the offset is a 16 px gap). It is applied by one shared hook, `useStickyPanel` in `src/hooks/useStickyPanel.ts`, only when the panel fits. The decision is one pure function, `shouldStick({ panelHeight, topOffset, viewportHeight })` in `src/lib/layout/stickyFits.ts`, true when `panelHeight + topOffset <= viewportHeight` (false for zero or non-finite inputs). The hook measures the panel with `getBoundingClientRect` and the window with `innerHeight`, re-checks on window `resize` and on a `ResizeObserver` for the panel (guarded where `ResizeObserver` is missing, as in jsdom), renders non-sticky on the server and first render, and removes its listener and observer on unmount. There is no custom `tall` screen and no media query. In a shorter window the panel is a normal block that scrolls with the page, the whole panel is shown, and no `overflow-y-auto`, `max-height` or inner scroll box is used. The final checkpoint checks this in a short window.

## Data Models

```ts
// src/lib/emergency/source.ts
export type EmergencySource = 'precheck' | 'postcheck' | 'override';

// src/types/inspection.ts (additions)
export interface InspectionResult {
  // ...existing fields unchanged...
  emergencyRule?: EmergencyConditionCode;   // only set when isEmergency is true
  emergencySource?: EmergencySource;        // only set when isEmergency is true
}

// src/types/job.ts (additions)
export interface JobRecord extends InspectionResult {
  // ...existing fields unchanged... (emergencyRule/emergencySource inherited from InspectionResult)
}

export type HomeownerStatusView =
  | { status: 'new' }
  | { status: 'info_requested'; question: string }
  | { status: 'accepted'; offeredSlots: TimeSlot[] }
  | { status: 'declined'; reason?: string }
  | { status: 'booked'; bookedSlot: TimeSlot }
  | { status: 'emergency'; message: string; reasonSentence?: string }; // + reasonSentence

export interface ProJobDetailEmergency {
  id: string; createdAt: string; status: 'emergency'; urgency: 'emergency';
  likelyIssue: string; answers: ContextAnswers;
  emergencyNote: string;
  reasonSentence?: string; // +
}

// src/lib/jobs/trackerView.ts
export const TRACKER_STEPS = ['Result', 'Tradesperson reviewing', 'Pick a time', 'Booked'] as const;
export interface TrackerStepState { label: (typeof TRACKER_STEPS)[number]; state: 'done' | 'current' | 'upcoming' }
export type TrackerView =
  | { kind: 'steps'; steps: readonly TrackerStepState[]; currentIndex: number }
  | { kind: 'end'; reason?: string };

// src/lib/jobs/bookingCountdown.ts (pure; no stored data changes)
export type BookingCountdownText = 'Today' | 'Tomorrow' | `In ${number} days` | 'The booked time has passed.';
export function bookingCountdownText(bookedIso: string, now: Date, timeZone?: string): BookingCountdownText;

// src/hooks/useBookingCountdown.ts
export function useBookingCountdown(bookedIso: string | undefined): BookingCountdownText | undefined; // undefined until after mount

// src/lib/layout/sections.ts
export type SectionId = string; // concrete literal union enumerated per page, see Components section
export interface LayoutDefinition {
  phone: readonly SectionId[];
  desktop: { left: readonly SectionId[]; right: readonly SectionId[] };
}
```

### Response/stored-shape changes (Requirement 18.16 inventory)

Every shape below gains exactly the two fields shown, both optional, both absent unless the job is an emergency (rule/source) or the view is the emergency view (reasonSentence). No existing field is renamed, removed, or retyped.

| Shape | File | New field(s) |
|---|---|---|
| `InspectionResult` (stored job, inspect response, GET-by-id response) | `types/inspection.ts`, `lib/validation/inspectionSchema.ts` (`inspectionResultSchema`), `lib/validation/jobSchema.ts` (`storedJobSchema`) | `emergencyRule?`, `emergencySource?` |
| `JobRecord` (DynamoDB item shape) | `types/job.ts` | inherited from `InspectionResult` |
| `HomeownerStatusView` emergency variant (status GET, reply POST 200, chat POST/GET emergency body) | `types/job.ts`, `lib/validation/jobSchema.ts` (`homeownerStatusViewSchema`), `types/chat.ts` (`ChatEmergencyResponse`) | `reasonSentence?` |
| `ProJobDetailEmergency` (pro job GET, pro chat emergency body) | `types/job.ts`, `lib/validation/jobSchema.ts` (`proDetailEmergencySchema`) | `reasonSentence?` |
| `ApiErrorBody` 409 `JOB_IS_EMERGENCY` body (book/reply/chat/pro-action conflict responses) | `types/job.ts`, `lib/jobs/conflict.ts`, `lib/jobs/proAction.ts` | `reasonSentence?` (same optional field, added to `errorBody(...)`'s status-carrying variant). The `book` route only reads the stored rule of an existing emergency to fill this field. It never sets or changes `emergencyRule` or `emergencySource`. |

Existing tests that fix these shapes exactly (e.g. snapshot-style `toStrictEqual`/`toEqual` assertions on a full response body, rather than `toMatchObject`) are the ones the tasks phase must update on purpose, one by one, named in the task that touches them; tests using `toMatchObject` or field-by-field assertions need no change since the new fields are additive and optional. `emergencyIrreversible.property.test.ts` is explicitly named in Requirement 18.16 to keep passing: it asserts the existing immutable fields (`status`, `urgency`, `isEmergency`, costs, etc.) never change after an override; it does not assert the full object shape, so adding two new fields written at the same time as the existing ones does not change what it tests, and its own property (first-write-wins) extends naturally to the two new fields without modifying the test.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Job_Tracker maps every non-emergency status to exactly one view

For all `Job_Status` values other than `emergency`, and for all optional decline reasons, `trackerViewFromStatus` returns exactly one `TrackerView` (either a `steps` view with exactly one step marked `'current'` and every earlier step marked `'done'`, or an `end` view for `declined`), and the view is a pure function of its inputs (calling it twice with the same inputs returns deep-equal results).

**Validates: Requirements 6.3, 6.4, 6.5, 6.6, 6.11**

### Property 2: The Urgency_Badge shows the label and colours of its urgency and no other

*(Replaces the removed "Urgency_Meter marks exactly one current step" property. The number is kept so other documents that cite Property 2 stay valid.)*

For all `Urgency` values of `monitor`, `soon` and `urgent`, the badge description for that urgency (its text label, its visible mark and its colour classes from `URGENCY_BADGE_COLORS`) contains the label and colour classes of that urgency, contains no label text and no colour classes of any other urgency, and the label is non-empty.

**Validates: Requirements 7.2, 7.3, 7.4, 7.7**

### Property 3: Filter_Chip counts always match their filtered result

For all arrays of `ProJobListItem` (of any length, with statuses drawn from the six `JobStatus` values), for every `Filter_Chip` other than "All", the number shown in that chip equals the number of items in the array whose `status` equals the chip's status; the "All" chip's count equals the array's length; and filtering the array by a chip's predicate yields exactly that many items.

**Validates: Requirements 9.4, 9.14**

### Property 4: Live_Summary text equals the Step 3 Review_Text for the same state

For all `IntakeChoices` and their corresponding `ContextAnswers` (as produced by `mapAnswers`), the text the Live_Summary renders for the safety answers, location, duration and "anything else" equals the text `ReviewList` renders for the same `choices`/`answers`, field for field.

**Validates: Requirements 17.4, 17.5**

### Property 5: Dropdown answer strings equal chip answer strings (regression)

For all `IntakeChoices` values reachable through the Step 2 dropdowns, `mapAnswers(choices)` is unchanged from (deep-equal to) the `ContextAnswers` `mapAnswers` would have produced for the same `choices` before this feature, because `mapAnswers`, `intakeReducer`, and the `IntakeChoices` type are not modified by the dropdown swap — only `StepTwo.tsx`'s rendering changes. The existing `answerMapper` property tests are re-run unmodified as the executable form of this property.

**Validates: Requirements 16.8**

### Property 6: Emergency_Rule and Emergency_Source are a total, consistent pair

For all `SafetyCheckResult` values with `isEmergency: true` and for each of the three call sites (`precheck`, `postcheck`, `override`), the job saved after that call site carries `emergencyRule` equal to the result's `triggeredCondition` and `emergencySource` equal to that call site's fixed literal; for all `SafetyCheckResult` values with `isEmergency: false`, no job write sets either field.

**Validates: Requirements 18.1, 18.2**

### Property 7: No homeowner text reaches the stored emergency attributes

For all strings a homeowner could submit (as `location`, `duration`, `recentChanges`, a reply, or a chat message) that trigger an emergency under `checkEmergency`, the job record saved as a result contains neither the submitted string nor any non-empty substring of it in `emergencyRule`, `emergencySource`, or any other attribute that did not already exist before this feature (the existing `replies`/`infoRequests` text-storing fields are exempted, since Requirement 18.3 is about the *new* attributes only).

**Validates: Requirements 18.7, 18.13**

### Property 8: Once emergency, the saved rule and source never change

For all jobs already saved with `emergencyRule` and `emergencySource` set, and for all further attempts to trigger an emergency on that job (any call site, any trigger text), the job's `emergencyRule` and `emergencySource` after the attempt equal their values before the attempt, and no write occurs (mirroring the existing `OVERRIDE_NOT_EMERGENCY` guard's effect on `status`/`urgency`/`isEmergency`).

**Validates: Requirements 18.8**

### Property 9: The reason-sentence mapping is total and exact

For all values of `emergencyRule` (each of the four `EmergencyConditionCode`s, `undefined`, and any string that is not one of the four codes), `emergencyReasonSentence` returns the exact fixed sentence for a known code, and returns `undefined` for `undefined` or an unrecognised code — never throwing, never returning text derived from anything other than the fixed map.

**Validates: Requirements 18.9, 18.10, 18.14**

### Property 10: The Emergency_Rule_Wrapper agrees with replyTriggersEmergency (required)

For all strings `text`, `emergencyRuleFor(text).isEmergency` equals `replyTriggersEmergency(text)`, and when `isEmergency` is true, `rule` is one of the four Emergency_Rule codes, and when it is false, `rule` is `undefined`.

**Validates: Requirements 18.4, 18.5**

### Property 11: The Countdown_Function counts calendar days in the viewer's zone

For all booked instants, current instants and IANA time zones (including zones with daylight saving changes, with instants placed on and around the change days), `bookingCountdownText` returns "The booked time has passed." when the booked instant is earlier than the current instant, and otherwise returns "Today", "Tomorrow" or "In N days" where the number of days is exactly the difference between the booked and current calendar dates in that zone (0, 1, or 2 and more), and the result is a pure function of its three inputs.

**Validates: Requirements 19.10, 19.11, 19.15**

## Error Handling

- **Font load failure / missing files at build time**: `next/font/local` fails the build if a referenced file is missing, which is the desired behaviour here (the build constraint already states the user adds the files before the fonts task is finished); no runtime fallback branch is needed beyond the existing `fallback: ['system-ui', 'sans-serif']` option, which next/font already applies while the font is loading or if it 404s at the CDN layer (not applicable here since the font is bundled, not fetched).
- **`applySafetyOverride`'s new parameter arriving as an unrecognised code**: cannot happen in practice because `triggeredCondition` is only ever produced by `checkEmergency`'s own `detect()` function, which returns one of the four literal codes or `undefined`; the call sites only invoke the override path when `isEmergency` is `true`, which Zod's `EmergencyConditionCode`-shaped union (if added to `jobSchema.ts`'s `storedJobSchema`) would reject on read if it were ever wrong, failing safely into the existing `RESULT_INVALID`/`LOAD_FAILED` error paths already in place for any malformed stored job — no new error path is introduced, the existing "job fails Zod validation → 500 with a generic message" path extends to cover this.
– **A pre-feature job with no `emergencyRule`/`emergencySource`**: both fields are optional and the mapping function (`emergencyReasonSentence`) is total over `undefined`, so old jobs render exactly as before (no sentence), satisfying Requirement 18.14 without a migration or a special-cased error branch.
- **Desktop/Phone layout CSS failing to load (e.g. Tailwind purge misses a class)**: out of scope for runtime error handling — caught at build/lint time by `next lint`/`tsc --noEmit`, and at review time by the Requirement 15.13 browser checkpoint, consistent with how the rest of the App treats styling as a build-time concern rather than a runtime error case.
- **Copy_Link_Button clipboard failure**: `navigator.clipboard.writeText` rejecting (unsupported browser, permission denied, non-HTTPS context) is caught and falls back to the `Copy_Fallback_Box`, following the exact existing pattern already implemented for "Copy job brief" (`JobBrief.tsx`'s existing fallback box), reused rather than reinvented.
- **Booking_Countdown_Line with an unusable time or zone**: stored booked slots are already validated as ISO strings by Zod. If `bookedIso` still does not parse, or `Intl` rejects an unknown `timeZone`, the function throws a `RangeError`, and `useBookingCountdown` catches it and returns `undefined`, so the line is simply not shown. The line is display-only, so no failure can block booking, the status poll or the page.
- **Sticky_Panel in a short window**: handled by the `useStickyPanel` hook. It applies the sticky classes only when the panel plus its top offset fits in the window height, so in a shorter window the panel is a normal block that scrolls with the page and is shown whole, with no inner scroll box. There is no error state (Requirement 17.9).

## Testing Strategy

**Unit tests** (examples, edge cases, integration points — one or a few concrete cases each):

- Header/footer: title and switch render on a non-emergency page; switch absent and title present on an Emergency_Page; "PRO" tag on `/pro` and `/pro/jobs/[id]`; "Log out" shown only when `ProChrome` reports a logged-in session, and not duplicated in the page body; footer text and `Weekly_Reset_Link` with `rel="noopener noreferrer"` on every page type, including an Emergency_Page; one `main` element and a working skip link.
- Home page: heading/subheading text; photo card heading and count text for 0/1/5 photos and for a video (the count *formula* itself is simple enough that a half-dozen examples give full confidence without a property, since the domain is `{0, 1, 2, 3, 4, 5 photos} ∪ {1 video}`, a fixed enumerable set); drag/drop area text in both the empty and non-empty states; Remove/Clear selection behaviour keeping `choices` unchanged (an example per action, backed by Property-adjacent reasoning but asserted concretely since the reducer already has its own tests); Step 3 notice card text and button sizing; no horizontal scroll at 320–1920 px (a Playwright/browser checkpoint item per Requirement 15.13, not a unit test).
- Results page: section order for the Phone_Layout (reads `RESULTS_LAYOUT.phone` and asserts the rendered DOM order matches it, one test); confidence card layout; cost card text/size; Copy_Link_Button success text with fake timers (`vi.useFakeTimers()`), the 2-second minimum, and the fallback box on a mocked rejected `writeText`; notice text exact match; Copy_Link_Button placement (in the DOM, the notice text precedes the button, inside the `notice-copy-link` section), its label "Copy link to this page" on one line, its height of at least 44 px and its shared copy icon; emergency page renders none of Copy_Link_Button/Notice/Tracker/Urgency_Badge slot/Chat/Help/Booking_Countdown_Line (one test asserting all are absent, since it is a single boolean branch).
- Emergency page: exact section order and content inside `main`; Emergency_Banner's fixed classes and absence of any `haunted:` class (grepping the rendered class list, following the existing `sourceScan.test.ts` style); Normal_Theme forced even when Haunted is on (reuses the existing `EmergencyScope` test pattern).
- Job Tracker: one example per `Job_Status` (`new`, `info_requested`, `accepted`, `booked`, `declined`) asserting the rendered current step and the `Tracker_End_State` text; status text, "Updates every 30 seconds.", and Refresh button presence; no tracker and no status request mounted on an Emergency_Page (asserted by checking `useStatusPolling`/`fetch` is never called, reusing the existing mock-fetch test harness).
- Single Urgency_Badge: for each of Monitor, Soon and Urgent, the Results_Page renders exactly one badge in the `urgency` slot with that text label, a visible mark and that urgency's colour classes; no other urgency label and no four-step display is rendered; no badge in the `urgency` slot on an Emergency_Page (only the Emergency badge).
- Header_Logo: the logo is present in the header on a normal page and on an Emergency_Page, has `aria-hidden="true"`, uses `currentColor` and is about 24 px; the header's accessible name is still the title text.
- Booking_Countdown_Line and Countdown_Function: unit tests of `bookingCountdownText` for a booked time later today ("Today"), the next calendar day ("Tomorrow", including a time just after midnight, with now late the evening before), several days ahead ("In 3 days"), an earlier time ("The booked time has passed."), and across a daylight saving change (for example `America/Toronto` with now on the evening before the spring-forward day and booked on the next calendar day, and the same across the autumn change, expecting "Tomorrow" in both, which 24-hour arithmetic would get wrong), plus a case where an explicit `timeZone` changes the calendar day of the same instants. Component tests: the line shows under the booked time in `BookingControls`, in the `RespondPanel` booked summary, and in the Status column of `JobTable` and `JobListItem` for booked jobs only; it is absent for every other status and on every Emergency_Page; and nothing is rendered by `useBookingCountdown` on the first (server-like) render, so no hydration mismatch occurs.
- Booking section: heading/legend text when `accepted`; Booking_Card structure, `dateTime` attribute, 2 px border plus visible mark on selection; Confirm button disabled/enabled; booked confirmation text; placement after Chat_Panel; absence of booking UI for `new`/`info_requested`/`declined`/`emergency`.
- Pro job list: heading/subtext/Refresh; existing refresh/loading/empty/error behaviour (already covered, kept); Filter_Chip rendering, `aria-pressed`, no-match text, selection kept after Refresh (interaction examples; the count *correctness* is the property, see below); desktop table columns and header background; emergency row "—" trade, background, no action, and the note text; phone card parity with table rows.
- Pro job page: top section content and `Status_Pill` text; section order (Phone_Layout, one DOM-order test reading `PRO_JOB_LAYOUT.phone`); desktop two-column placement and Sticky_Panel; Photos section heading, grid, and expiry text; cost/confidence text format; Respond_Panel heading, control order, decline/accept behaviour (already covered by existing `pro-dashboard-and-booking` tests, kept); emergency Pro view content and the absence of Chat/Respond/Photos/cost/trade/Help/Sticky_Panel.
- Haunted mode: header art height per page type and `aria-hidden`; Cobweb presence; Ghost_Icon + "No spirits caught yet." in the empty photo box; Ghost_Trade_Label content (reuses existing `tradeMapper`/`TradeText` tests); Fog_Layer presence and `pointer-events: none`; plain wording for urgency/cost/status/error/safety texts; no Haunted_Art/Ghost_Trade_Label/Haunted wording on an Emergency_Page; same section order and text as Normal_Theme on each of the three main pages (one parity test per page, asserting the rendered text content — not styling — is identical between themes).
- Accessibility: touch target size (`getBoundingClientRect().height >= 44`) for the header switch, Copy_Link_Button, Filter_Chips, Location_Select/Duration_Select, Booking_Cards, Refresh buttons; visible focus indicator contrast (reuses the existing `contrastRegistry`/`contrast.ts` machinery, extended with new rows, not new logic); the new Contrast_Registry rows (including the Header_Logo on the header background, the Copy_Link_Button and the Booking_Countdown_Line, each in both themes, per Requirement 19.17) pass through the *existing* property test unmodified (Requirement 14.2's property already exists in `haunted-mode`; this feature does not duplicate it, it adds rows that the existing test iterates over).
- Step 2 dropdowns: labels, options and order match `LOCATION_OPTIONS`/`DURATION_OPTIONS`; empty-first-option text; required marking when `location === 'Other'`; Sample_Button sets both selects; validation error, `aria-invalid`, `aria-describedby`, and focus move on empty submission; error clears on selection; 44 px height and keyboard behaviour of a native `<select>` (mostly implied by using a real `<select>`, asserted once).
- Emergency Reason: one test per `EmergencyConditionCode` asserting the saved rule, saved source, and shown sentence; one test for a job with no saved rule showing no sentence; one test per `EmergencySource` (`precheck`, `postcheck`, `override`) asserting the right literal is stored at the right call site; one test asserting the sentence element carries no `haunted:`-prefixed class.
- Layout_Definition: one test per page (Home, Results, Pro job) and per layout (Phone, Desktop) asserting the exported constant's section order matches Requirement 4.1/10.3/10.4's prose order, and that the rendered DOM order follows the constant (so the constant cannot silently drift from the requirement or from the rendering).

**Property tests** (fast-check, ≥100 iterations each, tagged with the design property they implement):

- `src/lib/jobs/trackerView.property.test.ts` — **Feature: screens-polish, Property 1: Job_Tracker maps every non-emergency status to exactly one view**. Generator: `fc.constantFrom('new','info_requested','accepted','declined','booked')` crossed with `fc.option(fc.string())` for the decline reason.
- `src/components/results/urgencyBadge.property.test.ts` — **Feature: screens-polish, Property 2: The Urgency_Badge shows the label and colours of its urgency and no other**. Generator: `fc.constantFrom('monitor','soon','urgent')`; the test reads `URGENCY_BADGE_COLORS` and the label function, so it needs no rendering.
- `src/lib/jobs/bookingCountdown.property.test.ts` — **Feature: screens-polish, Property 11: The Countdown_Function counts calendar days in the viewer's zone**. Generator: `fc.date()` pairs plus `fc.constantFrom('UTC','America/Toronto','Europe/London','Australia/Sydney','Pacific/Auckland')`, with an extra arbitrary that places instants within two days of each zone's daylight saving change. The oracle is an independent calendar-date comparison built from `Intl.DateTimeFormat` parts.
- `src/components/pro/filterChipCounts.property.test.ts` — **Feature: screens-polish, Property 3: Filter_Chip counts always match their filtered result**. Generator: `fc.array(fc.record({ status: fc.constantFrom(...JOB_STATUSES), ... }))` using the existing `jobFixtures.ts` builder for the non-status fields.
- `src/components/intake/liveSummary.property.test.ts` — **Feature: screens-polish, Property 4: Live_Summary text equals the Step 3 Review_Text for the same state**. Generator: the existing `lib/intake/testArbitraries.ts` `IntakeChoices` arbitrary (reused, not duplicated).
- `src/lib/intake/answerMapper.test.ts` (existing file, unmodified) — **Property 5** is this file re-run as-is; the design note above documents why no new test file is needed.
- `src/app/api/inspect/emergencySourceMapping.property.test.ts` and a chat/reply-side counterpart — **Feature: screens-polish, Property 6: Emergency_Rule and Emergency_Source are a total, consistent pair**. Generator: `fc.record` over context-answer strings drawn from the existing trigger-phrase fixtures already used by `replyCheck.test.ts`/`safetyLayer.test.ts`, crossed with the three call sites (mocking persistence to a `fakeDynamoTable.ts`, already in `src/test/`).
- `src/lib/emergency/noTextLeak.property.test.ts` — **Feature: screens-polish, Property 7: No homeowner text reaches the stored emergency attributes**. Generator: `fc.string()` filtered or mapped to include one of the existing trigger phrases (reusing the trigger-phrase corpus from `replyCheck.test.ts`) plus random padding, asserting the saved `emergencyRule`/`emergencySource` values never contain the padding or the trigger phrase as a substring (they are always one of the four fixed codes/sources, which the test also checks is never equal to or containing the input).
- `src/lib/aws/jobs.emergencyImmutable.property.test.ts` (extends the existing `emergencyIrreversible.property.test.ts` fixture style rather than duplicating its harness) — **Feature: screens-polish, Property 8: Once emergency, the saved rule and source never change**. Generator: an already-emergency `JobRecord` fixture crossed with a second arbitrary trigger attempt.
- `src/lib/emergency/ruleWrapper.property.test.ts` — **Feature: screens-polish, Property 10: The Emergency_Rule_Wrapper agrees with replyTriggersEmergency**. Required. Generator: `fc.string()` mixed with `fc.oneof` of the existing trigger-phrase corpus embedded in random padding, so both emergency and non-emergency texts are covered. `replyCheck.ts` is imported as is, with no change.
- `src/lib/emergency/reasons.property.test.ts` — **Feature: screens-polish, Property 9: The reason-sentence mapping is total and exact**. Generator: `fc.oneof(fc.constantFrom('GAS_SMELL','ELECTRICAL_FIRE','WATER_ELECTRICAL','CO_ALARM'), fc.constant(undefined), fc.string())`.

All property tests use the project's existing `fast-check` dependency and Vitest integration (no new package), configured for at least 100 runs (fast-check's default is already 100; tests that need more coverage for a small discrete domain — Properties 1, 2, 5, 9 — set `{ numRuns: 100 }` explicitly for consistency even though the input domain itself is small, per the workflow's minimum-iteration rule).

**Baseline test**: `normalBaseline.test.ts` is updated on purpose for the changed Normal-theme classes (the Urgency_Badge colour tokens, the secondary-button class now shared by the Copy_Link_Button, the header logo row, the countdown line), with each class listed in the comment at the top of the test. The tasks phase also deletes the removed four-step display's component, mapper and tests (Requirement 19.16).

**Final checkpoint** (Requirements 15.13 and 15.14, recorded in `BUILD_LOG.md`):

- Playwright MCP on localhost: the Home_Page and the `/pro` access code screen at 390 px and 1280 px, in the Normal_Theme and the Haunted_Theme, plus a check of the Sticky_Panel rule in a window shorter than the panel (the panel scrolls with the page, is shown whole, and has no inner scroll box).
- The owner checks the Results_Page, the booking section and the Pro_Job_Page by hand on the live site. These need a real job and the Pro access code, so the checkpoint lists them and notes that in `BUILD_LOG.md`.
