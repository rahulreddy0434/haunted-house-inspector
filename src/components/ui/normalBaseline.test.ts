/*
 * screens-polish task 11.2: removed the entry for the deleted meter component (the single
 * Urgency_Badge replaces the meter). ui/styles.ts: removed all 12 *-badge-* classes (bg, border, text for each urgency; they existed only in the old meter colour constant, now deleted; the badge keeps
 * them in results/UrgencyBadge.tsx). No other expectation changed.
 */
/*
 * screens-polish task 1.3 (Requirements 1.9, 15.2): deliberate update after task 1.2.
 *
 * Test mechanics: COLOUR_CLASS now also recognises normal-* and badge-* token colours. Without
 * that the new token classes would be invisible and the lock would be weaker, not stricter.
 * No other file's expectation changed.
 *
 * Task 8.8 review change: the copy button, confirmation and fallback box moved from results/JobBrief.tsx
 * into the shared results/CopyBriefButton.tsx (used by the homeowner and Pro pages). The colour classes
 * are unchanged; JobBrief.tsx now has none and CopyBriefButton.tsx carries them.
 *
 * ui/styles.ts
 *   removed: bg-blue-700, bg-slate-50, bg-white, border-blue-800, border-gray-500, border-slate-300,
 *     border-slate-500, focus-visible:ring-blue-600, focus-visible:ring-brand-600, hover:bg-blue-800,
 *     hover:bg-slate-100, text-gray-900, text-red-800, text-slate-600, text-slate-700, text-slate-900,
 *     text-white
 *   added: active:bg-normal-accent-hover, active:bg-normal-table-head, active:border-normal-accent-hover,
 *     active:text-normal-accent-hover, bg-badge-emergency-bg, bg-badge-monitor-bg, bg-badge-soon-bg,
 *     bg-badge-urgent-bg, bg-normal-accent, bg-normal-card, bg-normal-page, border-badge-emergency-bg,
 *     border-badge-monitor-text, border-badge-soon-text, border-badge-urgent-text, border-normal-accent,
 *     border-normal-card-border, border-normal-muted, focus-visible:ring-normal-accent,
 *     hover:bg-normal-accent-hover, hover:bg-normal-page, hover:border-normal-accent-hover,
 *     hover:text-normal-accent-hover, text-badge-emergency-text, text-badge-monitor-text,
 *     text-badge-soon-text, text-badge-urgent-text, text-normal-accent, text-normal-card,
 *     text-normal-emergency, text-normal-muted, text-normal-text
 *   renamed (old -> new): bg-white -> bg-normal-card, bg-slate-50 -> bg-normal-page,
 *     bg-blue-700 -> bg-normal-accent, border-slate-300 -> border-normal-card-border,
 *     border-gray-500 / border-slate-500 -> border-normal-muted, border-blue-800 -> border-normal-accent,
 *     text-slate-900 / text-gray-900 -> text-normal-text, text-slate-600 / text-slate-700 -> text-normal-muted,
 *     text-red-800 -> text-normal-emergency, text-white -> text-normal-card,
 *     focus-visible:ring-blue-600 / ring-brand-600 -> focus-visible:ring-normal-accent,
 *     hover:bg-blue-800 -> hover:bg-normal-accent-hover, hover:bg-slate-100 -> hover:bg-normal-page
 *
 * results/CostRange.tsx (colours come from CARD in ui/styles.ts)
 *   removed: bg-white, border-slate-300, text-slate-900
 *   added: bg-normal-card, border-normal-card-border, text-normal-text
 *   unchanged: text-slate-700 (the file's own class)
 *
 * screens-polish task 2.3 (Requirements 1.9, 15.2): header, footer, layout and Pro page chrome.
 * New locked entries (none of these files was in the baseline before; expectations are not loosened):
 *
 * ui/SiteHeader.tsx (new file)
 *   locked: bg-normal-card, bg-normal-text, border-normal-card-border, focus-visible:ring-normal-accent,
 *     focus:bg-normal-card, focus:text-normal-text, text-normal-accent, text-normal-card
 *
 * ui/SiteFooter.tsx (new file)
 *   locked: bg-normal-card, border-normal-card-border, focus-visible:ring-normal-accent
 *
 * ../app/layout.tsx (outside components/, reached through a relative path)
 *   removed: border-gray-200, focus:bg-white, focus:text-gray-900, text-gray-600 (header, footer and skip link
 *     moved into SiteHeader.tsx / SiteFooter.tsx)
 *   locked: bg-white, text-gray-900 (the body classes that remain)
 *
 * screens-polish task 2.6 (page background): ../app/layout.tsx body now uses the PAGE_BG recipe.
 *   removed: bg-white, text-gray-900
 *   added: bg-normal-page, text-normal-text (read from the PAGE_BG recipe in ui/styles.ts, so a recipe
 *     change still fails this test; the body's own haunted: classes are unchanged)
 *   test mechanics: CARD_RECIPE_USERS also maps '../app/layout.tsx' to 'PAGE_BG'
 *
 * pro/ProDashboard.tsx, pro/JobDetail.tsx, pro/ProChrome.tsx, pro/ProChromeContext.tsx
 *   no own Normal colour classes before or after task 2 (empty lists, so any raw colour class added later fails)
 *
 * screens-polish task 3.12 (Requirements 1.9, 14.1, 15.2): Emergency_Reason_Sentence.
 *
 * results/EmergencyReasonLine.tsx (new file)
 *   locked: text-normal-text (no haunted: class, no theme variant)
 *
 * results/ResultsView.tsx
 *   unchanged: bg-blue-700, border-blue-800, focus-visible:ring-blue-600, hover:bg-blue-800, text-red-800,
 *     text-slate-700, text-slate-900, text-white (the sentence adds no class here; it comes from the component)
 *
 * results/StatusPanel.tsx
 *   unchanged: empty list (the sentence adds no class here)
 *
 * pro/ProEmergencyView.tsx (new entry)
 *   locked: empty list (colours come from NOTE_BOX/BODY recipes and EmergencyReasonLine; any raw colour
 *     class added later fails)
 *
 * screens-polish task 4.7 (Requirements 1.9, 15.2): intake and upload components restyled in task 4.
 * Expectations were edited to the new classes; nothing was loosened.
 *
 * upload/DataRetentionNotice.tsx
 *   removed: bg-slate-50, border-slate-300, text-slate-900
 *   added: bg-normal-notice, border-normal-notice-border, text-normal-accent, text-normal-text
 *   renamed (old -> new): bg-slate-50 -> bg-normal-notice, border-slate-300 -> border-normal-notice-border,
 *     text-slate-900 -> text-normal-text
 *
 * upload/DropZone.tsx
 *   removed: bg-white, border-brand-200
 *   added: bg-normal-accent, bg-normal-card, bg-normal-notice, bg-normal-table-head, border-normal-accent,
 *     border-normal-card-border, border-normal-muted, focus-visible:ring-normal-accent,
 *     hover:bg-normal-accent-hover, peer-focus-visible:ring-normal-accent, text-normal-accent,
 *     text-normal-card, text-normal-muted, text-normal-text
 *   unchanged: bg-brand-100, bg-brand-50, bg-brand-700, bg-red-50, border-brand-300, border-brand-600,
 *     border-brand-700, border-red-300, focus-visible:outline-brand-900, hover:bg-brand-50,
 *     hover:bg-brand-800, peer-focus-visible:outline-brand-900, text-brand-800, text-brand-900,
 *     text-red-900, text-slate-700, text-slate-900, text-white
 *
 * intake/InspectionPanel.tsx (new file): locked: border-normal-card-border
 * intake/LiveSummary.tsx (new file): locked: text-normal-text
 * intake/StepTwo.tsx, intake/StepThree.tsx, intake/SelectField.tsx, intake/StepList.tsx,
 *   intake/ReviewList.tsx, intake/GuidedIntake.tsx: locked: empty lists (no own colour classes; any raw
 *   colour class added later fails)
 * ../app/page.tsx (new entry): locked: text-normal-muted, text-normal-text
 *
 * screens-polish task 4 follow-up: the empty-state drop area in upload/DropZone.tsx now uses the same
 * Normal tokens as the drop area shown with photos (DROP_AREA, DROP_AREA_ACTIVE, ADD_LABEL, MUTED_TEXT).
 * Expectations were edited to the new classes; nothing was loosened.
 *
 * upload/DropZone.tsx
 *   removed: bg-brand-100, bg-brand-50, border-brand-300, border-brand-600,
 *     peer-focus-visible:outline-brand-900, text-slate-900
 *   added: none (bg-normal-card, bg-normal-notice, border-normal-accent, border-normal-muted,
 *     peer-focus-visible:ring-normal-accent, text-normal-muted and text-normal-text were already listed;
 *     the empty-state area now uses them too)
 *   unchanged: bg-brand-700, border-brand-700, focus-visible:outline-brand-900, hover:bg-brand-50,
 *     hover:bg-brand-800, text-brand-800, text-brand-900, text-slate-700, text-white (the "Try again" and
 *     "Use photos instead" buttons, the "Preparing" line and the no-files line, which this follow-up leaves alone)
 *   renamed (old -> new): bg-brand-50 -> bg-normal-card, border-brand-300 -> border-normal-muted,
 *     text-slate-900 -> text-normal-text, bg-brand-100 -> bg-normal-notice, border-brand-600 -> border-normal-accent,
 *     peer-focus-visible:outline-brand-900 -> peer-focus-visible:ring-normal-accent
 *
 * screens-polish tasks 5.6 and 6.4 (Requirements 1.9, 15.2): result-page components restyled in tasks 5 and 6.
 * Expectations were edited to the new classes; nothing was loosened.
 *
 * results/ResultsView.tsx
 *   added: bg-normal-accent, border-normal-accent-hover, focus-visible:ring-normal-accent,
 *     hover:bg-normal-accent-hover, text-normal-text
 *   unchanged: bg-blue-700, border-blue-800, focus-visible:ring-blue-600, hover:bg-blue-800, text-red-800,
 *     text-slate-900, text-white (still present in the file)
 *   removed: text-slate-700
 *   renamed (old -> new): text-slate-700 -> text-normal-text (the h1 and muted text now use tokens)
 *
 * results/CostRange.tsx
 *   removed: text-slate-700 (the muted text now comes from MUTED_TEXT in ui/styles.ts)
 *   added: none
 *
 * results/JobBrief.tsx
 *   removed: bg-blue-700, bg-white, border-blue-800, border-gray-300, hover:bg-blue-800, text-white
 *     (the copy button now uses SECONDARY_BUTTON and the card uses a recipe)
 *   added: none
 *   unchanged: bg-gray-50, border-gray-500, focus-visible:ring-blue-600, text-gray-900, text-green-800, text-red-800
 *
 * results/SlotPicker.tsx
 *   removed: accent-blue-700, focus-visible:ring-blue-600
 *   added: bg-normal-card, border-normal-accent, border-normal-muted, text-normal-accent, text-normal-text
 *   renamed (old -> new): accent-blue-700 -> accent-normal-accent,
 *     focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent
 *
 * results/BookingControls.tsx (new entry): locked: bg-badge-monitor-bg, bg-normal-notice,
 *   border-badge-monitor-text, border-normal-notice-border, text-badge-monitor-text, text-normal-text
 * results/EmergencyBanner.tsx (new entry): locked: bg-normal-emergency, text-white
 *   (was bg-red-700, border-red-900, text-white before task 5)
 * results/CopyLinkButton.tsx (new file): locked: bg-gray-50, border-gray-500, focus-visible:ring-blue-600,
 *   text-gray-900, text-green-800, text-red-800
 * results/JobTracker.tsx (new file): locked: bg-current, bg-normal-accent, bg-normal-card, border-normal-accent,
 *   border-normal-muted, text-normal-accent, text-normal-card
 * results/TradeConfidenceCard.tsx (new file): locked: bg-normal-accent, bg-normal-card, bg-normal-table-head,
 *   border-normal-card-border, text-normal-text
 * results/ListCard.tsx (new file): locked: empty list (no own colour classes)
 *
 * review follow-up, tasks 5 and 6: Booking_Card border, and raw colours moved to Normal tokens.
 * Expectations were edited to the new classes; nothing was loosened.
 *
 * results/SlotPicker.tsx
 *   unchanged list: the unselected card border is border-normal-muted (3:1 form-field border, same as the
 *     FIELD recipe) instead of border-normal-notice-border. border-normal-accent (selected, 2 px) kept.
 *
 * results/ResultsView.tsx
 *   removed: bg-blue-700, border-blue-800, focus-visible:ring-blue-600, hover:bg-blue-800, text-red-800,
 *     text-slate-900, text-white
 *   added: text-normal-card, text-normal-emergency
 *   renamed (old -> new): bg-blue-700 -> bg-normal-accent, border-blue-800 -> border-normal-accent-hover,
 *     focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent, hover:bg-blue-800 ->
 *     hover:bg-normal-accent-hover, text-red-800 -> text-normal-emergency, text-slate-900 -> text-normal-text,
 *     text-white -> text-normal-card (both the LINK and EMERGENCY_LINK constants)
 *
 * results/IssueSummary.tsx
 *   removed: bg-white, border-slate-300, text-slate-600, text-slate-900
 *   added: bg-normal-card, border-normal-card-border, text-normal-muted, text-normal-text
 *   renamed (old -> new): bg-white -> bg-normal-card, border-slate-300 -> border-normal-card-border,
 *     text-slate-600 -> text-normal-muted, text-slate-900 -> text-normal-text
 *
 * results/JobBrief.tsx and results/CopyLinkButton.tsx (same changes in both)
 *   removed: bg-gray-50, border-gray-500, focus-visible:ring-blue-600, text-gray-900, text-green-800, text-red-800
 *   added: bg-normal-card, border-normal-muted, focus-visible:ring-normal-accent, text-badge-monitor-text,
 *     text-normal-emergency, text-normal-text
 *   renamed (old -> new): bg-gray-50 -> bg-normal-card, border-gray-500 -> border-normal-muted,
 *     focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent, text-gray-900 -> text-normal-text,
 *     text-green-800 -> text-badge-monitor-text, text-red-800 -> text-normal-emergency
 *
 * results/UrgencyBadge.tsx
 *   removed: bg-green-100, bg-orange-100, bg-red-100, bg-yellow-100, border-green-600, border-orange-600,
 *     border-red-600, border-yellow-600, text-green-900, text-orange-900, text-red-900, text-yellow-900
 *   added: bg-badge-{emergency,monitor,soon,urgent}-bg, border-badge-emergency-bg,
 *     border-badge-{monitor,soon,urgent}-text, text-badge-{emergency,monitor,soon,urgent}-text
 *   renamed (old -> new): red-100/red-900/red-600 -> badge-emergency-bg/-text/border-badge-emergency-bg;
 *     orange-* -> badge-urgent-*; yellow-* -> badge-soon-*; green-* -> badge-monitor-*
 *
 * review follow-up, tasks 5 and 6: Booking_Card border, and raw colours moved to Normal tokens.
 * Expectations were edited to the new classes; nothing was loosened. Also repaired the "task 1.3" comment
 * above, where a newline and a backspace character had replaced the text "\n" and "\b".
 *
 * results/SlotPicker.tsx
 *   list unchanged: the unselected card border is border-normal-muted (the 3:1 form-field border, same as
 *     the FIELD recipe) instead of border-normal-notice-border; the selected border-normal-accent is kept.
 *
 * results/ResultsView.tsx
 *   removed: bg-blue-700, border-blue-800, focus-visible:ring-blue-600, hover:bg-blue-800, text-red-800,
 *     text-slate-900, text-white
 *   added: text-normal-card, text-normal-emergency
 *   renamed (old -> new): bg-blue-700 -> bg-normal-accent, border-blue-800 -> border-normal-accent-hover,
 *     focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent,
 *     hover:bg-blue-800 -> hover:bg-normal-accent-hover, text-red-800 -> text-normal-emergency,
 *     text-slate-900 -> text-normal-text, text-white -> text-normal-card (LINK and EMERGENCY_LINK)
 *
 * results/IssueSummary.tsx
 *   removed: bg-white, border-slate-300, text-slate-600, text-slate-900
 *   added: bg-normal-card, border-normal-card-border, text-normal-muted, text-normal-text
 *   renamed (old -> new): bg-white -> bg-normal-card, border-slate-300 -> border-normal-card-border,
 *     text-slate-600 -> text-normal-muted, text-slate-900 -> text-normal-text
 *
 * results/JobBrief.tsx and results/CopyLinkButton.tsx (same changes in both)
 *   removed: bg-gray-50, border-gray-500, focus-visible:ring-blue-600, text-gray-900, text-green-800,
 *     text-red-800
 *   added: bg-normal-card, border-normal-muted, focus-visible:ring-normal-accent, text-badge-monitor-text,
 *     text-normal-emergency, text-normal-text
 *   renamed (old -> new): bg-gray-50 -> bg-normal-card, border-gray-500 -> border-normal-muted,
 *     focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent, text-gray-900 -> text-normal-text,
 *     text-green-800 -> text-badge-monitor-text, text-red-800 -> text-normal-emergency
 *
 * results/UrgencyBadge.tsx
 *   removed: bg-green-100, bg-orange-100, bg-red-100, bg-yellow-100, border-green-600, border-orange-600,
 *     border-red-600, border-yellow-600, text-green-900, text-orange-900, text-red-900, text-yellow-900
 *   added: bg-badge-emergency-bg, bg-badge-monitor-bg, bg-badge-soon-bg, bg-badge-urgent-bg,
 *     border-badge-emergency-bg, border-badge-monitor-text, border-badge-soon-text, border-badge-urgent-text,
 *     text-badge-emergency-text, text-badge-monitor-text, text-badge-soon-text, text-badge-urgent-text
 *   renamed (old -> new): red-100 / red-900 / red-600 -> badge-emergency-bg / badge-emergency-text /
 *     border-badge-emergency-bg; orange-* -> badge-urgent-*; yellow-* -> badge-soon-*; green-* -> badge-monitor-*
 *
 * screens-polish tasks 7.3 and 8.5 (Requirements 1.9, 15.2): Pro list, table, detail and action components.
 * Expectations were edited to the new classes; nothing was loosened.
 * Task 7.4 follow-up: the unselected Filter_Chip border in FILTER_CHIP_COLORS (ui/styles.ts) changed from
 * border-normal-card-border to border-normal-muted (3:1 against the page). The ui/styles.ts expectation below
 * already lists both classes (CARD still uses the card border), so its set is unchanged.
 *
 * pro/JobListItem.tsx
 *   removed: focus-visible:ring-blue-600
 *   added: focus-visible:ring-normal-accent
 *   renamed (old -> new): focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent
 *
 * pro/JobList.tsx (new entry; was an empty list)
 *   added: active:bg-normal-table-head, bg-normal-card, border-normal-accent, focus-visible:ring-normal-accent,
 *     hover:bg-normal-page
 *
 * pro/JobTable.tsx (new file)
 *   locked: bg-normal-card, bg-normal-emergency-row, bg-normal-table-head, border-normal-card-border,
 *     focus-visible:ring-normal-accent, text-normal-text
 *
 * pro/JobSections.tsx (new file)
 *   locked: bg-normal-card, border-normal-card-border, text-normal-text
 *
 * pro/PhotoGallery.tsx
 *   removed: focus-visible:ring-blue-600
 *   added: bg-normal-card, bg-normal-table-head, border-normal-card-border, focus-visible:ring-normal-accent,
 *     text-normal-text
 *   renamed (old -> new): focus-visible:ring-blue-600 -> focus-visible:ring-normal-accent
 *
 * pro/ActionPanel.tsx
 *   removed: none
 *   added: bg-normal-card-border, text-normal-text
 *
 * pro/JobDetail.tsx
 *   removed: none
 *   added: bg-normal-table-head, focus-visible:ring-normal-accent, text-normal-text
 *
 * pro/ProDashboard.tsx, pro/AcceptForm.tsx, pro/DeclineForm.tsx, pro/ProEmergencyView.tsx, pro/filterChips.ts (new)
 *   unchanged: empty lists (no own colour classes; any raw colour class added later fails)
 *
 * screens-polish task 9.2 (Requirements 13.2, 13.3): hover and pressed colours added to every control.
 * Expectations were edited to the new classes; nothing was loosened. Only added classes, none removed.
 *
 * upload/UploadStatusPanel.tsx   added: active:bg-brand-800 ("Try again" pressed colour)
 * upload/DropZone.tsx            added: active:bg-brand-100, active:bg-brand-800, active:bg-normal-accent-hover
 *   (secondaryButton "Use photos instead", "Try again", ADD_LABEL pressed colours)
 * results/ResultsView.tsx        added: active:bg-normal-accent-hover (LINK and EMERGENCY_LINK)
 * results/SlotPicker.tsx         added: active:bg-normal-table-head, hover:bg-normal-page (Booking_Card)
 * pro/JobListItem.tsx            added: active:border-normal-accent-hover, hover:border-normal-accent (job card link)
 * pro/PhotoGallery.tsx           added: active:ring-normal-accent-hover, hover:ring-normal-accent (thumbnail button)
 * ui/SiteHeader.tsx              added: active:text-normal-accent-hover, hover:text-normal-accent-hover,
 *   focus:active:text-normal-accent-hover, focus:hover:text-normal-accent-hover (logo link and skip link)
 * Files with haunted:-only or unlisted changes (ui/styles.ts, pro/JobList.tsx, intake/ChipGroup.tsx,
 *   ThemeToggle.tsx) have no baseline entry change.
 *
 * screens-polish task 11.6 (Requirements 1.9, 19.16, 19.17): header logo, urgency badge, booking countdown, copy
 * buttons. Expectations were edited to match the files; nothing was loosened. Files not listed here have the same
 * Normal colour classes as before.
 *
 * ui/HeaderLogo.tsx (new file)
 *   locked: empty list (the icon is drawn with currentColor and has no colour class of its own)
 *
 * ui/SiteHeader.tsx
 *   added: none in the set. The title group (logo + title) now carries text-normal-accent (with
 *     haunted:text-haunted-accent), so currentColor in HeaderLogo is the title colour. text-normal-accent was
 *     already locked for this file, so the set is unchanged; the class on the title group is new.
 *   removed: none
 *
 * the deleted meter component, ui/styles.ts (the old meter colour constant)
 *   already handled in task 11.2 (see the first comment block): the file entry and the 12 *-badge-* classes
 *   in ui/styles.ts are gone. Verified consistent: results/UrgencyBadge.tsx keeps all 12 badge classes.
 *
 * ui/BookingCountdownLine.tsx (new file)
 *   locked: empty list (the colour comes from MUTED_TEXT in ui/styles.ts; no own colour class)
 *
 * results/BookingControls.tsx, pro/ActionPanel.tsx, pro/JobTable.tsx, pro/JobListItem.tsx
 *   added: none. Each only mounts BookingCountdownLine, which brings no colour class of its own here.
 *   removed: none
 *
 * ui/CopyIcon.tsx (new file)
 *   locked: empty list (stroke is currentColor; no colour class)
 *
 * results/CopyBriefButton.tsx, results/CopyLinkButton.tsx
 *   added: none in the set. The inline SVGs were replaced by CopyIcon, and CopyLinkButton gained
 *     whitespace-nowrap (not a colour class). Both buttons keep the same SECONDARY_BUTTON-based colour classes.
 *   removed: none
 *
 * results/ResultsView.tsx
 *   added: none. removed: none. The old four-step meter is replaced by UrgencyBadge (its classes stay in UrgencyBadge.tsx);
 *     the notice block is now flex-col (layout class only).
 *
 * The "results/ListCard.tsx (new file)" line in the task 5/6 notes above was garbled in commit bfdf173 (the file name was lost). It was recovered from that commit's diff: ListCard.tsx was the only other empty-list entry added with the then-new meter entry.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Normal-theme baseline (haunted-mode task 3.1, Requirements 3.5, 16.8).
 *
 * Captured BEFORE any edit of styles.ts or the task 3.3 components. For each file it lists the
 * colour classes that do NOT start with `haunted:` (Normal theme and variant classes such as
 * `hover:` and `focus-visible:`). The lists are inline on purpose so nothing updates them silently.
 *
 * Allowed later change (task 3.2): the FIELD recipe border `border-gray-400` becomes
 * `border-gray-500`. Update only the `ui/styles.ts` expectation below. `ContextForm.tsx` and
 * `JobBrief.tsx` hold their own `border-gray-400` and must stay unchanged unless 3.3 says otherwise.
 *
 * Files with an empty list use no raw colour classes in Normal (they use shared recipes).
 */

const COLOUR_NAMES =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const COLOUR_CLASS = new RegExp(
  '^(?:[a-z0-9-]+:)*(?:text|bg|border|ring|ring-offset|accent|fill|stroke|divide|placeholder|outline)-' +
    `(?:(?:${COLOUR_NAMES})-\\d{2,3}|white|black|transparent|current|brand-\\d+|haunted-[a-z]+|normal-[a-z-]+|badge-[a-z-]+)(?:/\\d+)?$`,
);

/**
 * Files whose Normal colours come from a shared recipe in `ui/styles.ts` through `<Card>`, not from
 * their own classes. The recipe's non-haunted colour classes count as the file's effective Normal
 * classes, so a change to the recipe still fails this test.
 */
const CARD_RECIPE_USERS: Record<string, 'CARD' | 'STATUS_BOX' | 'PAGE_BG'> = {
  'results/CostRange.tsx': 'CARD',
  '../app/layout.tsx': 'PAGE_BG',
};

function recipeSource(name: string): string {
  const styles = readFileSync(join(process.cwd(), 'src', 'components', 'ui', 'styles.ts'), 'utf8');
  const match = new RegExp(`export const ${name} =\\s*'([^']*)'`).exec(styles);
  if (!match) throw new Error(`Recipe ${name} not found in styles.ts`);
  return match[1];
}

function normalColourClasses(relativePath: string): string[] {
  const recipe = CARD_RECIPE_USERS[relativePath];
  const source =
    readFileSync(join(process.cwd(), 'src', 'components', relativePath), 'utf8') +
    (recipe ? ' ' + recipeSource(recipe) : '');
  const tokens = source
    .split(/[\s'"`{}()<>=,;]+/)
    .filter((token) => !token.startsWith('haunted:') && COLOUR_CLASS.test(token));
  return [...new Set(tokens)].sort();
}

const BASELINE: Record<string, string[]> = {
  'ui/styles.ts': [
    'active:bg-normal-accent-hover', 'active:bg-normal-table-head', 'active:border-normal-accent-hover',
    'active:text-normal-accent-hover', 'bg-normal-accent', 'bg-normal-card', 'bg-normal-page',
    'border-normal-accent', 'border-normal-card-border', 'border-normal-muted',
    'focus-visible:ring-normal-accent', 'hover:bg-normal-accent-hover', 'hover:bg-normal-page',
    'hover:border-normal-accent-hover', 'hover:text-normal-accent-hover',
    'text-normal-accent',
    'text-normal-card', 'text-normal-emergency', 'text-normal-muted', 'text-normal-text',
  ],
  'upload/DataRetentionNotice.tsx': ['bg-normal-notice', 'border-normal-notice-border', 'text-normal-accent', 'text-normal-text'],
  'upload/UploadStatusPanel.tsx': [
    'active:bg-brand-800', 'bg-brand-700', 'bg-red-50', 'bg-slate-50', 'border-red-300', 'border-slate-300',
    'focus-visible:outline-brand-900', 'hover:bg-brand-800', 'text-brand-900', 'text-red-900',
    'text-slate-900', 'text-white',
  ],
  'upload/DropZone.tsx': [
    'active:bg-brand-100', 'active:bg-brand-800', 'active:bg-normal-accent-hover', 'bg-brand-700', 'bg-normal-accent', 'bg-normal-card', 'bg-normal-notice',
    'bg-normal-table-head', 'bg-red-50', 'border-brand-700',
    'border-normal-accent', 'border-normal-card-border', 'border-normal-muted', 'border-red-300',
    'focus-visible:outline-brand-900', 'focus-visible:ring-normal-accent', 'hover:bg-brand-50',
    'hover:bg-brand-800', 'hover:bg-normal-accent-hover',
    'peer-focus-visible:ring-normal-accent', 'text-brand-800', 'text-brand-900', 'text-normal-accent',
    'text-normal-card', 'text-normal-muted', 'text-normal-text', 'text-red-900', 'text-slate-700',
    'text-white',
  ],
  'upload/UploadProgress.tsx': [
    'bg-blue-600', 'bg-gray-200', 'bg-gray-400', 'bg-green-600', 'bg-red-600', 'border-gray-200',
    'text-gray-700', 'text-gray-800', 'text-gray-900',
  ],
  'results/ResultsView.tsx': [
    'active:bg-normal-accent-hover', 'bg-normal-accent', 'border-normal-accent-hover', 'focus-visible:ring-normal-accent',
    'hover:bg-normal-accent-hover', 'text-normal-card', 'text-normal-emergency', 'text-normal-text',
  ],
  'results/IssueSummary.tsx': ['bg-normal-card', 'border-normal-card-border', 'text-normal-muted', 'text-normal-text'],
  'results/CostRange.tsx': ['bg-normal-card', 'border-normal-card-border', 'text-normal-text'],
  'results/JobBrief.tsx': [],
  'results/CopyBriefButton.tsx': [
    'bg-normal-card', 'border-normal-muted', 'focus-visible:ring-normal-accent', 'text-badge-monitor-text',
    'text-normal-emergency', 'text-normal-text',
  ],
  'results/CopyLinkButton.tsx': [
    'bg-normal-card', 'border-normal-muted', 'focus-visible:ring-normal-accent', 'text-badge-monitor-text',
    'text-normal-emergency', 'text-normal-text',
  ],
  'results/BookingControls.tsx': [
    'bg-badge-monitor-bg', 'bg-normal-notice', 'border-badge-monitor-text', 'border-normal-notice-border',
    'text-badge-monitor-text', 'text-normal-text',
  ],
  'results/EmergencyBanner.tsx': ['bg-normal-emergency', 'text-white'],
  'results/JobTracker.tsx': [
    'bg-current', 'bg-normal-accent', 'bg-normal-card', 'border-normal-accent', 'border-normal-muted',
    'text-normal-accent', 'text-normal-card',
  ],
  'results/ListCard.tsx': [],
  'results/TradeConfidenceCard.tsx': [
    'bg-normal-accent', 'bg-normal-card', 'bg-normal-table-head', 'border-normal-card-border', 'text-normal-text',
  ],
  'results/StatusPanel.tsx': [],
  'results/EmergencyReasonLine.tsx': ['text-normal-text'],
  'pro/ProEmergencyView.tsx': [],
  'results/ReplyBox.tsx': [],
    'results/SlotPicker.tsx': [
    'accent-normal-accent', 'active:bg-normal-table-head', 'bg-normal-card', 'border-normal-accent', 'border-normal-muted',
    'focus-visible:ring-normal-accent', 'hover:bg-normal-page', 'text-normal-accent', 'text-normal-text',
  ],
  'results/UrgencyBadge.tsx': [
    'bg-badge-emergency-bg', 'bg-badge-monitor-bg', 'bg-badge-soon-bg', 'bg-badge-urgent-bg',
    'border-badge-emergency-bg', 'border-badge-monitor-text', 'border-badge-soon-text',
    'border-badge-urgent-text', 'text-badge-emergency-text', 'text-badge-monitor-text',
    'text-badge-soon-text', 'text-badge-urgent-text',
  ],
  'pro/AccessCodeForm.tsx': [],
  'pro/JobListItem.tsx': ['active:border-normal-accent-hover', 'focus-visible:ring-normal-accent', 'hover:border-normal-accent'],
  'pro/JobList.tsx': [
    'active:bg-normal-table-head', 'bg-normal-card', 'border-normal-accent', 'focus-visible:ring-normal-accent',
    'hover:bg-normal-page',
  ],
  'pro/JobTable.tsx': [
    'bg-normal-card', 'bg-normal-emergency-row', 'bg-normal-table-head', 'border-normal-card-border',
    'focus-visible:ring-normal-accent', 'text-normal-text',
  ],
  'pro/JobSections.tsx': ['bg-normal-card', 'border-normal-card-border', 'text-normal-text'],
  'pro/filterChips.ts': [],
  'pro/PhotoGallery.tsx': [
    'active:ring-normal-accent-hover', 'bg-normal-card', 'bg-normal-table-head', 'border-normal-card-border',
    'focus-visible:ring-normal-accent', 'hover:ring-normal-accent', 'text-normal-text',
  ],
  'pro/JobFacts.tsx': [],
  'pro/ActionPanel.tsx': ['bg-normal-card-border', 'text-normal-text'],
  'pro/ProDashboard.tsx': [],
  'pro/JobDetail.tsx': ['bg-normal-table-head', 'focus-visible:ring-normal-accent', 'text-normal-text'],
  'pro/ProChrome.tsx': [],
  'pro/ProChromeContext.tsx': [],
  'ui/SiteHeader.tsx': [
    'active:text-normal-accent-hover', 'focus:active:text-normal-accent-hover', 'focus:hover:text-normal-accent-hover',
    'hover:text-normal-accent-hover', 'bg-normal-card', 'bg-normal-text', 'border-normal-card-border', 'focus-visible:ring-normal-accent',
    'focus:bg-normal-card', 'focus:text-normal-text', 'text-normal-accent', 'text-normal-card',
  ],
  'ui/HeaderLogo.tsx': [],
  'ui/BookingCountdownLine.tsx': [],
  'ui/CopyIcon.tsx': [],
  'ui/SiteFooter.tsx': ['bg-normal-card', 'border-normal-card-border', 'focus-visible:ring-normal-accent'],
  '../app/layout.tsx': ['bg-normal-page', 'text-normal-text'],
  'pro/AcceptForm.tsx': [],
  'pro/DeclineForm.tsx': [],
  'intake/InspectionPanel.tsx': ['border-normal-card-border'],
  'intake/LiveSummary.tsx': ['text-normal-text'],
  'intake/StepTwo.tsx': [],
  'intake/StepThree.tsx': [],
  'intake/SelectField.tsx': [],
  'intake/StepList.tsx': [],
  'intake/ReviewList.tsx': [],
  'intake/GuidedIntake.tsx': [],
  '../app/page.tsx': ['text-normal-muted', 'text-normal-text'],
};

describe('Normal theme baseline (non-haunted colour classes)', () => {
  it.each(Object.entries(BASELINE))('%s keeps its Normal colour classes', (file, expected) => {
    expect(normalColourClasses(file)).toEqual([...expected].sort());
  });
});
