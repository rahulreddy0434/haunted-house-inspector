// Colour pairs are token names; hex values live only in tailwind.config.ts.
// Row ids and ratios follow the colour pair table in the haunted-mode design.
// Imports palette.ts, so this module is for tests and tooling, not the browser bundle.
import type { Theme } from '@/lib/theme';
import { contrastRatio, minimumFor, type ContrastRole } from './contrast';
import { resolveColour, type ColourRef } from './palette';

export type PairRole = ContrastRole;
export type ColourSpec = ColourRef;

export interface ColourPair {
  id: string;
  theme: Theme;
  role: PairRole;
  usage: string;
  fg: ColourSpec;
  bg: ColourSpec;
}

const FOG: ColourSpec = { base: 'haunted.bg', overlay: 'haunted.fog', alpha: 0.3 };
const COBWEB: ColourSpec = { base: 'haunted.surface', overlay: 'haunted.border', alpha: 0.3 };
const COBWEB_FIELD: ColourSpec = { base: 'haunted.field', overlay: 'haunted.border', alpha: 0.3 };

function row(
  id: string,
  theme: Theme,
  role: PairRole,
  fg: ColourSpec,
  bg: ColourSpec,
  usage: string,
): ColourPair {
  return { id, theme, role, usage, fg, bg };
}

const H = (id: string, role: PairRole, fg: ColourSpec, bg: ColourSpec, usage: string) =>
  row(id, 'haunted', role, fg, bg, usage);
const N = (id: string, role: PairRole, fg: ColourSpec, bg: ColourSpec, usage: string) =>
  row(id, 'normal', role, fg, bg, usage);

const FIXED_EMERGENCY: ReadonlyArray<Omit<ColourPair, 'theme'>> = [
  { id: 'F-01', role: 'body', fg: 'white', bg: 'red.700', usage: 'Emergency banner text and icon' },
  { id: 'F-02', role: 'non-text', fg: 'red.900', bg: 'white', usage: 'Banner border against the page' },
  { id: 'F-03', role: 'body', fg: 'red.900', bg: 'red.100', usage: 'Emergency badge text' },
  { id: 'F-04', role: 'non-text', fg: 'red.600', bg: 'red.100', usage: 'Emergency badge border' },
  { id: 'F-05', role: 'body', fg: 'slate.900', bg: 'slate.50', usage: 'Pro emergency note (NOTE_BOX)' },
];

export const CONTRAST_REGISTRY: readonly ColourPair[] = [
  // Haunted theme, text and icons
  H('H-01', 'body', 'haunted.text', 'haunted.bg', 'Page text, header and footer text'),
  H('H-02', 'body', 'haunted.text', 'haunted.surface', 'Card text'),
  H('H-03', 'body', 'haunted.text', 'haunted.field', 'Fields, status box, badges, secondary buttons'),
  H('H-04', 'body', 'haunted.muted', 'haunted.bg', 'Lead text, footer'),
  H('H-05', 'body', 'haunted.muted', 'haunted.surface', 'Card hints'),
  H('H-06', 'body', 'haunted.muted', 'haunted.field', 'Placeholders, hints in fields'),
  H('H-07', 'body', 'haunted.accent', 'haunted.bg', 'Page title, site link, links'),
  H('H-08', 'body', 'haunted.accent', 'haunted.surface', 'Card headings'),
  H('H-09', 'body', 'haunted.accent', 'haunted.field', 'Headings in the status box'),
  H('H-10', 'body', 'haunted.on-accent', 'haunted.accent', 'Primary button text'),
  H('H-11', 'body', 'haunted.on-accent', 'haunted.accent-hover', 'Primary button text on hover'),
  H('H-12', 'body', 'haunted.error', 'haunted.bg', 'Error text on page'),
  H('H-13', 'body', 'haunted.error', 'haunted.surface', 'Error text in cards and the upload error box'),
  H('H-14', 'body', 'haunted.error', 'haunted.field', 'Error text in fields'),
  H('H-15', 'body', 'haunted.ok', 'haunted.bg', '"Copied!" on page'),
  H('H-16', 'body', 'haunted.ok', 'haunted.surface', '"Copied!" in a card'),
  H('H-17', 'body', 'haunted.text', FOG, 'Footer and page text over the fog'),
  H('H-18', 'body', 'haunted.muted', FOG, 'Footer text over the fog'),
  H('H-19', 'body', 'haunted.accent', FOG, 'Links over the fog'),
  H('H-20', 'body', 'haunted.error', FOG, 'Errors over the fog'),
  H('H-21', 'body', 'haunted.text', COBWEB, 'Card text over a cobweb'),
  H('H-22', 'body', 'haunted.muted', COBWEB, 'Card hints over a cobweb'),
  H('H-23', 'body', 'haunted.accent', COBWEB, 'Card headings over a cobweb'),
  H('H-24', 'body', 'haunted.error', COBWEB, 'Errors over a cobweb'),
  // Haunted theme, non-text
  H('H-25', 'non-text', 'haunted.border', 'haunted.bg', 'Field and secondary button border on the page; switch track border'),
  H('H-26', 'non-text', 'haunted.border', 'haunted.surface', 'Field border inside a card'),
  H('H-27', 'non-text', 'haunted.border', 'haunted.field', 'Border against its own field fill'),
  H('H-28', 'non-text', 'haunted.border', FOG, 'Field border over the fog'),
  H('H-29', 'non-text', 'haunted.accent', 'haunted.bg', 'Primary button against the page; focus ring; switch track On'),
  H('H-30', 'non-text', 'haunted.accent', 'haunted.surface', 'Primary button and focus ring inside a card'),
  H('H-31', 'non-text', 'haunted.accent', 'haunted.field', 'Focus ring on fields and badge border (urgent)'),
  H('H-32', 'non-text', 'haunted.accent', FOG, 'Primary button and focus ring over the fog'),
  H('H-33', 'non-text', 'haunted.on-accent', 'haunted.accent', 'Switch thumb, On'),
  H('H-34', 'non-text', 'haunted.muted', 'haunted.field', 'Switch thumb, Off'),
  H('H-35', 'non-text', 'haunted.soon', 'haunted.field', 'Soon badge border'),
  H('H-36', 'non-text', 'haunted.ok', 'haunted.field', 'Monitor badge border, done progress'),
  // Fixed emergency pairs, once per theme (same colours)
  ...FIXED_EMERGENCY.map((p) => ({ ...p, theme: 'normal' as Theme })),
  ...FIXED_EMERGENCY.map((p) => ({ ...p, theme: 'haunted' as Theme })),
  // Normal theme, text
  N('N-01', 'body', 'gray.900', 'white', 'Body text, site link'),
  N('N-02', 'body', 'slate.900', 'white', 'Card text'),
  N('N-03', 'body', 'slate.600', 'white', 'HEADING'),
  N('N-04', 'body', 'slate.700', 'white', 'MUTED, cost label'),
  N('N-05', 'body', 'gray.700', 'white', 'Home lead text'),
  N('N-06', 'body', 'gray.600', 'white', 'Footer, hints'),
  N('N-07', 'body', 'brand.700', 'white', 'Home page title'),
  N('N-08', 'body', 'brand.800', 'white', 'Drop zone label'),
  N('N-09', 'body', 'brand.900', 'white', 'Upload status line'),
  N('N-10', 'body', 'red.800', 'white', 'Error text'),
  N('N-11', 'body', 'red.700', 'white', 'Field error text'),
  N('N-12', 'body', 'green.800', 'white', '"Copied!"'),
  N('N-13', 'body', 'slate.900', 'slate.50', 'Status box, retention notice'),
  N('N-14', 'body', 'slate.700', 'slate.50', 'Muted text in status box'),
  N('N-15', 'body', 'gray.900', 'gray.50', 'Job brief textarea'),
  N('N-16', 'body', 'red.900', 'red.50', 'Upload error box'),
  N('N-17', 'body', 'brand.800', 'brand.50', 'Drop zone button hover'),
  N('N-18', 'body', 'slate.900', 'slate.100', 'Secondary button hover'),
  N('N-19', 'body', 'white', 'brand.700', 'Upload primary button'),
  N('N-20', 'body', 'white', 'brand.800', 'Upload primary button hover'),
  N('N-21', 'body', 'white', 'blue.700', 'PRIMARY_BUTTON'),
  N('N-22', 'body', 'white', 'blue.800', 'PRIMARY_BUTTON hover'),
  N('N-23', 'body', 'orange.900', 'orange.100', 'Urgent badge text'),
  N('N-24', 'body', 'yellow.900', 'yellow.100', 'Soon badge text'),
  N('N-25', 'body', 'green.900', 'green.100', 'Monitor badge text'),
  // Normal theme, non-text
  N('N-26', 'non-text', 'gray.500', 'white', 'Field border; switch track Off; switch thumb Off'),
  N('N-27', 'non-text', 'gray.500', 'gray.50', 'Textarea border on gray-50'),
  N('N-28', 'non-text', 'slate.500', 'white', 'Secondary button border'),
  N('N-29', 'non-text', 'blue.700', 'white', 'Primary button against the page'),
  N('N-30', 'non-text', 'blue.600', 'white', 'Focus ring (blue-600)'),
  N('N-31', 'non-text', 'brand.600', 'white', 'Focus ring (brand-600)'),
  N('N-32', 'non-text', 'brand.600', 'slate.50', 'Focus ring inside a status box'),
  // Guided intake (ChipGroup, StepProgress). The other intake pairs reuse existing rows:
  //   chip text N-02/H-03, chip border N-28/H-25/H-27, selected chip text N-21/H-10,
  //   selected chip fill against the page N-29/H-29, focus ring against the page N-30/H-29,
  //   progress fill against track H-31, "Step N of 3" N-04/H-04, emergency banner F-01/F-02.
  N('N-33', 'non-text', 'blue.800', 'white', 'Selected chip border against the page'),
  N('N-34', 'non-text', 'blue.700', 'slate.300', 'Progress fill against its track'),
  // Normal_Palette base pairs (screens-polish task 1.4). The Haunted equivalents are
  // H-01/H-02 (text), H-05 (muted on card), H-07/H-08 (accent text), H-10/H-11 (accent button text),
  // H-29/H-30 (focus ring) and H-35/H-36/H-31 (badge borders), so they are not repeated here.
  N('N-35', 'body', 'normal.text', 'normal.page', 'Text on the page background'),
  N('N-36', 'body', 'normal.text', 'normal.card', 'Text on a card'),
  N('N-37', 'body', 'normal.muted', 'normal.page', 'Muted text on the page background'),
  N('N-38', 'body', 'normal.muted', 'normal.card', 'Muted text on a card'),
  N('N-39', 'body', 'normal.accent', 'normal.page', 'Accent text and links on the page'),
  N('N-40', 'body', 'normal.accent', 'normal.card', 'Accent text and headings on a card'),
  N('N-41', 'body', 'normal.card', 'normal.accent', 'Accent button text'),
  N('N-42', 'body', 'normal.card', 'normal.accent-hover', 'Accent button text on hover'),
  N('N-43', 'non-text', 'normal.accent', 'normal.page', 'Focus ring and accent button against the page'),
  N('N-44', 'non-text', 'normal.accent', 'normal.card', 'Focus ring and accent button inside a card'),
  N('N-45', 'body', 'badge.soon-text', 'badge.soon-bg', 'Soon badge text'),
  N('N-46', 'body', 'badge.urgent-text', 'badge.urgent-bg', 'Urgent badge text'),
  N('N-47', 'body', 'badge.monitor-text', 'badge.monitor-bg', 'Monitor badge text'),
  N('N-48', 'body', 'badge.emergency-text', 'badge.emergency-bg', 'Emergency badge text'),
  // Emergency badge colours are fixed, so the same pair is registered for Haunted too.
  H('H-37', 'body', 'badge.emergency-text', 'badge.emergency-bg', 'Emergency badge text (fixed colours)'),
  // Header and footer (screens-polish task 2.4). Haunted header and footer are transparent over haunted.bg.
  N('N-49', 'body', 'normal.accent', 'normal.card', 'Header title'),
  N('N-50', 'body', 'normal.card', 'normal.text', 'PRO tag text'),
  N('N-51', 'body', 'normal.text', 'normal.card', 'Log out button text'),
  N('N-52', 'non-text', 'normal.muted', 'normal.card', 'Log out button border'),
  N('N-53', 'body', 'gray.900', 'normal.card', 'Haunted_Switch label'),
  N('N-54', 'non-text', 'gray.500', 'normal.card', 'Haunted_Switch track border and thumb, Off'),
  N('N-55', 'body', 'normal.muted', 'normal.card', 'Footer text'),
  N('N-56', 'body', 'normal.accent', 'normal.card', 'Footer link'),
  // Emergency_Reason_Sentence (screens-polish task 3.12). It sits directly on the page background on the
  // results, status and Pro emergency views. EmergencyScope forces the effective theme to Normal there,
  // so no Haunted row is needed. Same colours as N-35; kept as its own row so the usage is traceable.
  N('N-57', 'body', 'normal.text', 'normal.page', 'Emergency reason sentence on the page background'),
  H('H-38', 'body', 'haunted.accent', 'haunted.bg', 'Header title'),
  H('H-39', 'body', 'haunted.on-accent', 'haunted.accent', 'PRO tag text'),
  H('H-40', 'body', 'haunted.text', 'haunted.field', 'Log out button text'),
  H('H-41', 'non-text', 'haunted.border', 'haunted.bg', 'Log out button border'),
  H('H-42', 'body', 'haunted.text', 'haunted.bg', 'Haunted_Switch label'),
  H('H-43', 'non-text', 'haunted.border', 'haunted.field', 'Haunted_Switch track border, Off'),
  H('H-44', 'body', 'haunted.muted', 'haunted.bg', 'Footer text'),
  H('H-45', 'body', 'haunted.accent', 'haunted.bg', 'Footer link'),
  // Home page (screens-polish task 4.8): "Before you send" notice (DataRetentionNotice.tsx).
  N('N-58', 'body', 'normal.text', 'normal.notice', 'Before you send notice: title and list text'),
  N('N-59', 'non-text', 'normal.accent', 'normal.notice', 'Before you send notice: icon'),
  H('H-46', 'body', 'haunted.text', 'haunted.surface', 'Before you send notice: list text'),
  H('H-47', 'body', 'haunted.accent', 'haunted.surface', 'Before you send notice: title'),
  H('H-48', 'non-text', 'haunted.accent', 'haunted.surface', 'Before you send notice: icon'),
  // Home page: photo rows and drop area (DropZone.tsx).
  N('N-60', 'body', 'normal.text', 'normal.card', 'Photo row file name; drop area text with photos added'),
  N('N-61', 'body', 'normal.muted', 'normal.card', 'Photo row file size and hints; drop area hint text'),
  N('N-62', 'non-text', 'normal.muted', 'normal.card', 'Drop area dashed border with photos added'),
  N('N-63', 'body', 'normal.text', 'normal.notice', 'Drop area text while dragging'),
  N('N-64', 'non-text', 'normal.accent', 'normal.notice', 'Drop area dashed border while dragging'),
  N('N-65', 'body', 'normal.text', 'normal.card', 'Remove button text'),
  N('N-66', 'non-text', 'normal.muted', 'normal.card', 'Remove button border'),
  N('N-67', 'body', 'normal.muted', 'normal.table-head', 'Video thumbnail icon on its background'),
  N('N-68', 'non-text', 'normal.muted', 'normal.table-head', 'Video thumbnail icon (non-text) on its background'),
  H('H-49', 'body', 'haunted.text', 'haunted.surface', 'Photo row file name; drop area text'),
  H('H-50', 'body', 'haunted.muted', 'haunted.surface', 'Photo row file size and hints; drop area hint text'),
  H('H-51', 'non-text', 'haunted.border', 'haunted.surface', 'Drop area dashed border'),
  H('H-52', 'body', 'haunted.text', 'haunted.field', 'Drop area text while dragging; Remove button text'),
  H('H-53', 'non-text', 'haunted.accent', 'haunted.field', 'Drop area dashed border while dragging'),
  H('H-54', 'non-text', 'haunted.border', 'haunted.field', 'Remove button border'),
  H('H-55', 'body', 'haunted.muted', 'haunted.field', 'Video thumbnail icon on its background'),
  // Home page: dropdowns (SelectField.tsx).
  N('N-69', 'body', 'normal.text', 'normal.card', 'Dropdown label'),
  N('N-70', 'body', 'normal.text', 'normal.card', 'Dropdown selected text on its background'),
  N('N-71', 'non-text', 'normal.muted', 'normal.card', 'Dropdown border'),
  N('N-72', 'body', 'normal.emergency', 'normal.card', 'Dropdown error text'),
  H('H-56', 'body', 'haunted.text', 'haunted.surface', 'Dropdown label inside a card'),
  H('H-57', 'body', 'haunted.text', 'haunted.field', 'Dropdown selected text on its background'),
  H('H-58', 'non-text', 'haunted.border', 'haunted.surface', 'Dropdown border against a card'),
  H('H-59', 'body', 'haunted.error', 'haunted.surface', 'Dropdown error text inside a card'),
  // Home page: Step_List states (StepList.tsx).
  N('N-73', 'body', 'normal.text', 'normal.card', 'Step list: current step'),
  N('N-74', 'body', 'normal.muted', 'normal.card', 'Step list: "Current step" caption and later steps'),
  N('N-75', 'body', 'normal.text', 'normal.card', 'Step list: finished step button text'),
  N('N-76', 'non-text', 'normal.muted', 'normal.card', 'Step list: finished step button border'),
  H('H-60', 'body', 'haunted.text', 'haunted.surface', 'Step list: current step'),
  H('H-61', 'body', 'haunted.muted', 'haunted.surface', 'Step list: "Current step" caption and later steps'),
  H('H-62', 'body', 'haunted.text', 'haunted.field', 'Step list: finished step button text'),
  H('H-63', 'non-text', 'haunted.border', 'haunted.field', 'Step list: finished step button border'),
  // Home page: Live_Summary (LiveSummary.tsx, InspectionPanel.tsx).
  N('N-77', 'body', 'normal.text', 'normal.card', 'Live summary: panel title and answers'),
  N('N-78', 'body', 'normal.muted', 'normal.card', 'Live summary: uppercase headings'),
  H('H-64', 'body', 'haunted.text', 'haunted.surface', 'Live summary: panel title and answers'),
  H('H-65', 'body', 'haunted.muted', 'haunted.surface', 'Live summary: uppercase headings'),
  // Home page: empty-state drop area (DropZone.tsx, task 4 follow-up).
  N('N-79', 'body', 'normal.text', 'normal.card', 'Empty drop area: title'),
  N('N-80', 'body', 'normal.muted', 'normal.card', 'Empty drop area: hint text'),
  N('N-81', 'non-text', 'normal.muted', 'normal.card', 'Empty drop area: dashed border'),
  N('N-82', 'body', 'normal.card', 'normal.accent', 'Empty drop area: choose button text'),
  N('N-83', 'body', 'normal.card', 'normal.accent-hover', 'Empty drop area: choose button text on hover'),
  N('N-84', 'non-text', 'normal.accent', 'normal.card', 'Empty drop area: choose button and focus ring against the area'),
  N('N-85', 'body', 'normal.text', 'normal.notice', 'Empty drop area: title while dragging'),
  N('N-86', 'body', 'normal.muted', 'normal.notice', 'Empty drop area: hint text while dragging'),
  N('N-87', 'non-text', 'normal.accent', 'normal.notice', 'Empty drop area: dashed border while dragging'),
  H('H-66', 'body', 'haunted.text', 'haunted.surface', 'Empty drop area: title'),
  H('H-67', 'body', 'haunted.muted', 'haunted.surface', 'Empty drop area: hint text'),
  H('H-68', 'non-text', 'haunted.border', 'haunted.surface', 'Empty drop area: dashed border'),
  H('H-69', 'body', 'haunted.on-accent', 'haunted.accent', 'Empty drop area: choose button text'),
  H('H-70', 'body', 'haunted.on-accent', 'haunted.accent-hover', 'Empty drop area: choose button text on hover'),
  H('H-71', 'non-text', 'haunted.accent', 'haunted.surface', 'Empty drop area: choose button and focus ring against the area'),
  H('H-72', 'body', 'haunted.text', 'haunted.field', 'Empty drop area: title while dragging'),
  H('H-73', 'body', 'haunted.muted', 'haunted.field', 'Empty drop area: hint text while dragging'),
  H('H-74', 'non-text', 'haunted.accent', 'haunted.field', 'Empty drop area: dashed border while dragging'),
  // Result page (screens-polish task 5.7): former four-step meter (removed in task 11.2; the Urgency_Badge rows below remain).
  N('N-88', 'body', 'badge.monitor-text', 'badge.monitor-bg', 'Urgency badge: Monitor text'),
  N('N-89', 'body', 'badge.soon-text', 'badge.soon-bg', 'Urgency badge: Soon text'),
  N('N-90', 'body', 'badge.urgent-text', 'badge.urgent-bg', 'Urgency badge: Urgent text'),
  N('N-91', 'body', 'badge.emergency-text', 'badge.emergency-bg', 'Urgency badge: Emergency text'),
  N('N-92', 'non-text', 'badge.monitor-text', 'normal.card', 'Urgency badge: Monitor border against a card'),
  N('N-93', 'non-text', 'badge.soon-text', 'normal.card', 'Urgency badge: Soon border against a card'),
  N('N-94', 'non-text', 'badge.urgent-text', 'normal.card', 'Urgency badge: Urgent border against a card'),
  N('N-95', 'non-text', 'badge.emergency-bg', 'normal.card', 'Urgency badge: Emergency fill and border against a card'),
  H('H-75', 'body', 'haunted.text', 'haunted.field', 'Urgency badge: text (all urgency levels)'),
  H('H-76', 'non-text', 'haunted.ok', 'haunted.field', 'Urgency badge: Monitor border'),
  H('H-77', 'non-text', 'haunted.soon', 'haunted.field', 'Urgency badge: Soon border'),
  H('H-78', 'non-text', 'haunted.accent', 'haunted.field', 'Urgency badge: Urgent border'),
  H('H-79', 'non-text', 'haunted.error', 'haunted.field', 'Urgency badge: Emergency border'),
  // Result page: Trade/confidence card (TradeConfidenceCard.tsx).
  N('N-96', 'body', 'normal.text', 'normal.card', 'Trade and confidence card: values'),
  N('N-97', 'body', 'normal.muted', 'normal.card', 'Trade and confidence card: labels'),
  N('N-98', 'non-text', 'normal.accent', 'normal.table-head', 'Confidence bar fill against its track'),
  H('H-80', 'body', 'haunted.text', 'haunted.surface', 'Trade and confidence card: values'),
  H('H-81', 'body', 'haunted.muted', 'haunted.surface', 'Trade and confidence card: labels'),
  H('H-82', 'non-text', 'haunted.accent', 'haunted.field', 'Confidence bar fill against its track'),
  // Result page: cost card (CostRange.tsx).
  N('N-99', 'body', 'normal.text', 'normal.card', 'Cost card: amount'),
  N('N-100', 'body', 'normal.muted', 'normal.card', 'Cost card: heading and "rough range, not a quote" label'),
  H('H-83', 'body', 'haunted.text', 'haunted.surface', 'Cost card: amount'),
  H('H-84', 'body', 'haunted.muted', 'haunted.surface', 'Cost card: heading and label'),
  // Result page: job brief, questions and safe-things cards (JobBrief.tsx, ListCard.tsx).
  N('N-101', 'body', 'normal.text', 'normal.card', 'Job brief, questions and safe-things cards: heading, body and list text'),
  H('H-85', 'body', 'haunted.text', 'haunted.surface', 'Job brief, questions and safe-things cards: heading, body and list text'),
  // Result page: Copy_Link_Button, "Link copied" text, fallback box, notice (CopyLinkButton.tsx, ResultsView.tsx).
  N('N-102', 'body', 'normal.text', 'normal.card', 'Copy link button text'),
  N('N-103', 'non-text', 'normal.muted', 'normal.card', 'Copy link button border'),
  N('N-104', 'body', 'green.800', 'normal.page', '"Link copied" text on the page'),
  N('N-105', 'body', 'red.800', 'normal.page', 'Copy link failure text on the page'),
  N('N-106', 'body', 'gray.900', 'gray.50', 'Copy link fallback box text'),
  N('N-107', 'non-text', 'gray.500', 'gray.50', 'Copy link fallback box border'),
  N('N-108', 'body', 'normal.muted', 'normal.page', 'Results page notice text'),
  H('H-86', 'body', 'haunted.text', 'haunted.field', 'Copy link button text'),
  H('H-87', 'non-text', 'haunted.border', 'haunted.field', 'Copy link button border'),
  H('H-88', 'body', 'haunted.ok', 'haunted.bg', '"Link copied" text on the page'),
  H('H-89', 'body', 'haunted.error', 'haunted.bg', 'Copy link failure text on the page'),
  H('H-90', 'body', 'haunted.text', 'haunted.field', 'Copy link fallback box text'),
  H('H-91', 'non-text', 'haunted.border', 'haunted.field', 'Copy link fallback box border'),
  H('H-92', 'body', 'haunted.muted', 'haunted.bg', 'Results page notice text'),
  // Job_Tracker (screens-polish task 6.5): JobTracker.tsx, inside a status box (normal.page / haunted.field).
  N('N-109', 'body', 'normal.card', 'normal.accent', 'Tracker: done mark glyph'),
  N('N-110', 'non-text', 'normal.accent', 'normal.page', 'Tracker: done mark fill against the status box'),
  N('N-111', 'body', 'normal.accent', 'normal.card', 'Tracker: current mark dot'),
  N('N-112', 'non-text', 'normal.accent', 'normal.page', 'Tracker: current mark border against the status box'),
  N('N-113', 'non-text', 'normal.muted', 'normal.page', 'Tracker: upcoming mark border against the status box'),
  N('N-114', 'body', 'normal.text', 'normal.page', 'Tracker: step labels, end state text, heading text'),
  N('N-115', 'body', 'normal.muted', 'normal.page', 'Tracker: "Current step" caption, updates note, safety line, Job progress heading'),
  N('N-116', 'body', 'normal.emergency', 'normal.page', 'Tracker: error text'),
  H('H-93', 'body', 'haunted.on-accent', 'haunted.accent', 'Tracker: done mark glyph'),
  H('H-94', 'non-text', 'haunted.accent', 'haunted.field', 'Tracker: done mark fill and current mark border against the status box'),
  H('H-95', 'body', 'haunted.accent', 'haunted.field', 'Tracker: current mark dot'),
  H('H-96', 'non-text', 'haunted.border', 'haunted.field', 'Tracker: upcoming mark border against the status box'),
  H('H-97', 'body', 'haunted.text', 'haunted.field', 'Tracker: step labels, end state text'),
  H('H-98', 'body', 'haunted.muted', 'haunted.field', 'Tracker: "Current step" caption, updates note, safety line, heading'),
  H('H-99', 'body', 'haunted.error', 'haunted.field', 'Tracker: error text'),
  // Booking_Card (SlotPicker.tsx, BookingControls.tsx). Picker card sits on normal.notice / haunted.surface.
  N('N-117', 'body', 'normal.text', 'normal.notice', 'Booking card: text'),
  N('N-118', 'body', 'normal.text', 'normal.card', 'Booking card: slot option text'),
  N('N-119', 'non-text', 'normal.muted', 'normal.card', 'Booking card: slot option border, not selected'),
  N('N-120', 'non-text', 'normal.accent', 'normal.card', 'Booking card: slot option border, selected; mark and radio'),
  N('N-121', 'body', 'badge.monitor-text', 'badge.monitor-bg', 'Booking card: confirmation text'),
  N('N-122', 'non-text', 'badge.monitor-text', 'badge.monitor-bg', 'Booking card: confirmation border'),
  H('H-100', 'body', 'haunted.text', 'haunted.surface', 'Booking card: text, confirmation text'),
  H('H-101', 'non-text', 'haunted.border', 'haunted.surface', 'Booking card: border'),
  H('H-102', 'body', 'haunted.text', 'haunted.field', 'Booking card: slot option text'),
  H('H-103', 'non-text', 'haunted.border', 'haunted.field', 'Booking card: slot option border, not selected'),
  H('H-104', 'non-text', 'haunted.accent', 'haunted.field', 'Booking card: slot option border, selected; mark and radio'),
  // Review follow-up (tasks 5 and 6): raw colours moved to Normal tokens in CopyLinkButton, JobBrief, ResultsView,
  // IssueSummary and UrgencyBadge. Fallback box text, border and ring reuse N-36, N-71 and N-44; error text
  // reuses N-116 (page) and N-72 (card); IssueSummary text reuses N-36, N-38 and N-40. Haunted classes are
  // unchanged, so the existing H rows cover them. UrgencyBadge text pairs are N-45 to N-48.
  N('N-123', 'body', 'badge.monitor-text', 'normal.page', '"Link copied" text on the page'),
  N('N-124', 'body', 'badge.monitor-text', 'normal.card', '"Copied!" text in the job brief card'),
  N('N-125', 'non-text', 'badge.monitor-text', 'normal.page', 'Monitor badge border against the page'),
  N('N-126', 'non-text', 'badge.soon-text', 'normal.page', 'Soon badge border against the page'),
  N('N-127', 'non-text', 'badge.urgent-text', 'normal.page', 'Urgent badge border against the page'),
  N('N-128', 'non-text', 'badge.emergency-bg', 'normal.page', 'Emergency badge fill and border against the page'),
  // Pro list (screens-polish task 7.4): Filter_Chip (FILTER_CHIP_COLORS, JobList.tsx), table header, emergency row,
  // status text, job cards (JobTable.tsx, JobListItem.tsx, JobList.tsx). Card and row borders are decorative.
  N('N-129', 'body', 'normal.card', 'normal.accent', 'Filter chip selected: text'),
  N('N-130', 'body', 'normal.card', 'normal.accent-hover', 'Filter chip selected: text on hover and pressed'),
  N('N-131', 'non-text', 'normal.accent', 'normal.page', 'Filter chip selected: border and focus ring against the page'),
  N('N-132', 'body', 'normal.text', 'normal.card', 'Filter chip unselected: text'),
  N('N-133', 'body', 'normal.text', 'normal.page', 'Filter chip unselected: text on hover'),
  N('N-134', 'body', 'normal.text', 'normal.table-head', 'Filter chip unselected: text pressed; table header text; status pill text'),
  N('N-135', 'non-text', 'normal.muted', 'normal.page', 'Filter chip unselected: border against the page'),
  N('N-136', 'body', 'normal.text', 'normal.emergency-row', 'Emergency row: cell text and status text'),
  N('N-137', 'body', 'normal.accent', 'normal.emergency-row', 'Emergency row: location link'),
  N('N-138', 'body', 'normal.muted', 'normal.emergency-row', 'Emergency job card: trade dash, time and status text'),
  N('N-139', 'body', 'normal.accent', 'normal.card', 'Table location link; Refresh button text'),
  N('N-140', 'non-text', 'normal.accent', 'normal.page', 'Refresh button border against the page'),
  N('N-141', 'body', 'normal.muted', 'normal.page', 'Pro list subtitle and note text'),
  N('N-142', 'body', 'normal.emergency', 'normal.page', 'Pro list error text'),
  H('H-105', 'body', 'haunted.on-accent', 'haunted.accent', 'Filter chip selected: text'),
  H('H-106', 'body', 'haunted.on-accent', 'haunted.accent-hover', 'Filter chip selected: text on hover and pressed'),
  H('H-107', 'non-text', 'haunted.accent', 'haunted.bg', 'Filter chip selected: border and focus ring against the page'),
  H('H-108', 'body', 'haunted.text', 'haunted.field', 'Filter chip unselected: text; table header and emergency row cell text; status pill text'),
  H('H-109', 'body', 'haunted.text', 'haunted.surface', 'Filter chip unselected: text on hover and pressed; table row text and job card text'),
  H('H-110', 'non-text', 'haunted.border', 'haunted.bg', 'Filter chip unselected: border against the page'),
  H('H-111', 'body', 'haunted.muted', 'haunted.field', 'Table header text'),
  H('H-112', 'body', 'haunted.muted', 'haunted.surface', 'Job card: trade heading, time and status text'),
  H('H-113', 'body', 'haunted.accent', 'haunted.surface', 'Table location link in a row'),
  H('H-114', 'body', 'haunted.accent', 'haunted.field', 'Emergency row location link; Refresh button text'),
  H('H-115', 'non-text', 'haunted.accent', 'haunted.bg', 'Refresh button border against the page'),
  H('H-116', 'body', 'haunted.muted', 'haunted.bg', 'Pro list subtitle and note text'),
  H('H-117', 'body', 'haunted.error', 'haunted.bg', 'Pro list error text'),
  // Pro job page (screens-polish task 8.6): Status_Pill (JobDetail.tsx), respond panel (ActionPanel.tsx,
  // AcceptForm.tsx, DeclineForm.tsx), photo gallery (PhotoGallery.tsx), sticky panel card and job section
  // cards (JobDetail.tsx, JobSections.tsx). Card borders are decorative.
  N('N-143', 'body', 'normal.text', 'normal.card', 'Job page card: title, body, answers, form legend and Decline button text'),
  N('N-144', 'body', 'normal.muted', 'normal.card', 'Job page card: labels, field labels, character count, photo caption and time-zone note'),
  N('N-145', 'body', 'normal.text', 'normal.card', 'Respond form: field text'),
  N('N-146', 'non-text', 'normal.muted', 'normal.card', 'Respond form: field border; Decline button border'),
  N('N-147', 'body', 'normal.card', 'normal.accent', 'Respond form: Accept button text'),
  N('N-148', 'non-text', 'normal.accent', 'normal.card', 'Respond form: Accept button border; focus ring; photo thumbnail focus ring'),
  N('N-149', 'body', 'normal.emergency', 'normal.card', 'Respond form: error text'),
  H('H-118', 'body', 'haunted.text', 'haunted.surface', 'Job page card: title, body, answers, form legend'),
  H('H-119', 'body', 'haunted.muted', 'haunted.surface', 'Job page card: labels, field labels, character count, photo caption and time-zone note'),
  H('H-120', 'body', 'haunted.text', 'haunted.field', 'Respond form: field text; Decline button text; photo thumbnail background'),
  H('H-121', 'non-text', 'haunted.border', 'haunted.surface', 'Respond form: field border and Decline button border against the card'),
  H('H-122', 'body', 'haunted.on-accent', 'haunted.accent', 'Respond form: Accept button text'),
  H('H-123', 'non-text', 'haunted.accent', 'haunted.surface', 'Respond form: Accept button border; focus ring; photo thumbnail focus ring'),
  H('H-124', 'body', 'haunted.error', 'haunted.surface', 'Respond form: error text'),
  // Haunted check (screens-polish task 9.3). Header band (SiteHeader.tsx, HeaderSilhouette.tsx): the band is drawn
  // from haunted.bg (ground, house, trees), haunted.field (moon cut-out, header fill), haunted.surface (door) and
  // haunted.text (stars, moon) and haunted.accent (windows). Text sits over the header fill and the silhouettes; the
  // lightest large art fill behind text is haunted.surface, so that is the background used for the band rows. The
  // stars, moon and windows are small shapes kept clear of the title (max 200 px wide) and the switch.
  H('H-125', 'body', 'haunted.accent', 'haunted.surface', 'Header band: title over the band art'),
  H('H-126', 'body', 'haunted.accent-hover', 'haunted.surface', 'Header band: title hover and pressed'),
  H('H-127', 'body', 'haunted.text', 'haunted.surface', 'Header band: switch label and "On/Off" text over the band art'),
  H('H-128', 'body', 'haunted.on-accent', 'haunted.accent', 'Header band: PRO tag text (own accent fill)'),
  H('H-129', 'body', 'haunted.text', 'haunted.surface', 'Header band: Log out text over the band art, pressed'),
  H('H-130', 'non-text', 'haunted.border', 'haunted.surface', 'Header band: switch track border Off and Log out border over the band art'),
  H('H-131', 'non-text', 'haunted.accent', 'haunted.surface', 'Header band: switch track On over the band art; header link focus ring'),
  H('H-132', 'non-text', 'haunted.muted', 'haunted.surface', 'Header band: switch thumb Off over the band art'),
  // Ghost tag (GhostTradeLabel.tsx): field fill, border and text, on the page or in a card.
  H('H-133', 'body', 'haunted.text', 'haunted.field', 'Ghost tag: label text'),
  H('H-134', 'non-text', 'haunted.border', 'haunted.bg', 'Ghost tag: border against the page'),
  H('H-135', 'non-text', 'haunted.text', 'haunted.field', 'Ghost tag: ghost icon against the tag fill'),
  H('H-136', 'non-text', 'haunted.border', 'haunted.surface', 'Ghost tag: border against a card'),
  // Cobweb corner (Cobweb.tsx): the web is haunted.border at 30 per cent. Cards use haunted.surface; status boxes use
  // haunted.field. H-21 to H-24 cover the surface card; these add the field card and the missing text colours.
  H('H-137', 'body', 'haunted.ok', COBWEB, '"Copied!" and done text over a cobweb'),
  H('H-138', 'body', 'haunted.text', COBWEB_FIELD, 'Status box text over a cobweb'),
  H('H-139', 'body', 'haunted.muted', COBWEB_FIELD, 'Status box hints over a cobweb'),
  H('H-140', 'body', 'haunted.accent', COBWEB_FIELD, 'Status box headings over a cobweb'),
  H('H-141', 'body', 'haunted.error', COBWEB_FIELD, 'Status box errors over a cobweb'),
  H('H-142', 'body', 'haunted.ok', COBWEB_FIELD, 'Status box done text over a cobweb'),
  H('H-144', 'non-text', 'haunted.accent', COBWEB, 'Focus ring, button border and icon over a cobweb in a card'),
  // Fog layer (FogLayer.tsx): H-17 to H-20, H-28 and H-32 cover text, errors, field borders and accent. Added here.
  H('H-145', 'body', 'haunted.ok', FOG, '"Copied!" and done text over the fog'),
  H('H-146', 'body', 'haunted.accent-hover', FOG, 'Link hover and pressed over the fog'),
  H('H-147', 'non-text', 'haunted.accent-hover', FOG, 'Focus ring and border, hover and pressed, over the fog'),
  H('H-148', 'non-text', 'haunted.muted', FOG, 'Icons and switch thumb over the fog'),
  // Hover and pressed pairs (task 9.2). Text on a surface fill: H-02 (SECONDARY_BUTTON, ThemeToggle, SlotPicker, JobList
  // REFRESH_BUTTON, chip unchecked hover and active); borders on that fill: H-26. Added here: the explicit pairs.
  H('H-149', 'body', 'haunted.text', 'haunted.surface', 'Chip unchecked, SlotPicker option, SECONDARY_BUTTON and ThemeToggle: hover and pressed text'),
  H('H-150', 'non-text', 'haunted.border', 'haunted.surface', 'Chip unchecked, SlotPicker option (not selected) and SECONDARY_BUTTON: border against the hover and pressed fill'),
  H('H-151', 'body', 'haunted.on-accent', 'haunted.accent-hover', 'Chip checked, ResultsView LINK, DropZone ADD_LABEL and Try again, UploadStatusPanel Try again: hover and pressed text'),
  H('H-152', 'non-text', 'haunted.accent-hover', 'haunted.surface', 'Chip checked: hover and pressed fill against its card (the border is the accent colour, covered by H-30)'),
  H('H-153', 'non-text', 'haunted.accent', 'haunted.surface', 'SlotPicker option selected: border against the hover and pressed fill'),
  H('H-154', 'non-text', 'haunted.accent-hover', 'haunted.bg', 'JobListItem active border against the page'),
  H('H-155', 'non-text', 'haunted.accent-hover', 'haunted.surface', 'PhotoGallery active ring against its card'),
  H('H-156', 'body', 'haunted.accent', 'haunted.surface', 'JobList REFRESH_BUTTON: text on hover and pressed fill'),
  H('H-157', 'body', 'haunted.text', 'haunted.bg', 'DropZone secondary button (Remove all): hover text'),
  H('H-158', 'body', 'haunted.text', 'haunted.field', 'DropZone secondary button (Remove all): pressed text'),
  H('H-159', 'non-text', 'haunted.accent', 'haunted.bg', 'DropZone secondary button border against its hover fill'),
  H('H-160', 'non-text', 'haunted.accent', 'haunted.field', 'DropZone secondary button border against its pressed fill'),
  N('N-150', 'body', 'slate.900', 'slate.200', 'Chip unchecked: pressed text'),
  N('N-151', 'body', 'white', 'blue.900', 'Chip checked: pressed text'),
  N('N-152', 'non-text', 'slate.500', 'slate.100', 'Chip unchecked: border against the hover fill'),
  N('N-153', 'non-text', 'slate.500', 'slate.200', 'Chip unchecked: border against the pressed fill'),
  N('N-154', 'non-text', 'normal.accent-hover', 'normal.page', 'JobListItem active border against the page'),
  N('N-155', 'non-text', 'normal.accent-hover', 'normal.card', 'PhotoGallery active ring against its card'),
  N('N-156', 'body', 'gray.900', 'normal.page', 'ThemeToggle: hover text'),
  N('N-157', 'body', 'gray.900', 'normal.table-head', 'ThemeToggle: pressed text'),
  N('N-158', 'body', 'normal.accent-hover', 'normal.card', 'Header title and ACCENT_TEXT links: hover and pressed text on a card'),
  N('N-159', 'body', 'normal.accent-hover', 'normal.page', 'ACCENT_TEXT links: hover and pressed text on the page'),
  N('N-160', 'body', 'normal.accent', 'normal.page', 'JobList REFRESH_BUTTON: hover text'),
  N('N-161', 'body', 'normal.accent', 'normal.table-head', 'JobList REFRESH_BUTTON: pressed text'),
  N('N-162', 'body', 'brand.800', 'brand.100', 'DropZone secondary button: pressed text'),
  N('N-163', 'non-text', 'brand.700', 'brand.50', 'DropZone secondary button: border against its hover fill'),
  N('N-164', 'non-text', 'brand.700', 'brand.100', 'DropZone secondary button: border against its pressed fill'),
  // Task 11.6. Header_Logo (HeaderLogo.tsx): drawn with currentColor, so its colour is the title colour (N-49, H-38,
  // H-125). The Haunted rows use the same backgrounds as the header title rows: the page fill and the band art.
  N('N-165', 'non-text', 'normal.accent', 'normal.card', 'Header logo against the header background'),
  H('H-161', 'non-text', 'haunted.accent', 'haunted.bg', 'Header logo against the header fill'),
  H('H-162', 'non-text', 'haunted.accent', 'haunted.surface', 'Header logo over the band art'),
  // Booking_Countdown_Line (BookingCountdownLine.tsx, MUTED_TEXT): Pro table cell and job card, Pro booked summary
  // (cards), and the homeowner confirmation box. It never shows on an emergency row.
  N('N-166', 'body', 'normal.muted', 'normal.card', 'Booking countdown line: Pro table cell, job card and booked summary'),
  N('N-167', 'body', 'normal.muted', 'badge.monitor-bg', 'Booking countdown line: homeowner booking confirmation box'),
  H('H-163', 'body', 'haunted.muted', 'haunted.surface', 'Booking countdown line: table cell, job card, booked summary and confirmation box'),
  // Copy_Link_Button (CopyLinkButton.tsx, SECONDARY_BUTTON, on the page in the notice section): the pairs already
  // exist, so no row is added. Text N-102 and H-03; border N-135 (normal.muted on the page) and H-25; hover and
  // pressed N-133, N-134, H-149 and H-150.
];

export { minimumFor };

export interface RegistryFailure {
  pair: ColourPair;
  ratio: number;
  minimum: number;
}

/** Returns every pair whose ratio is below its minimum. Empty means all pass. */
export function checkRegistry(): RegistryFailure[] {
  const failures: RegistryFailure[] = [];
  for (const pair of CONTRAST_REGISTRY) {
    const ratio = contrastRatio(resolveColour(pair.fg), resolveColour(pair.bg));
    const minimum = minimumFor(pair.role);
    if (ratio < minimum) failures.push({ pair, ratio, minimum });
  }
  return failures;
}

export function formatFailure(f: RegistryFailure): string {
  const { pair, ratio, minimum } = f;
  return `${pair.id} [${pair.theme}/${pair.role}] ${pair.usage}: ratio ${ratio.toFixed(2)} is below the minimum ${minimum}`;
}
