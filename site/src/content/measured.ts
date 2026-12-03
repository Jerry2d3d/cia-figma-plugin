/**
 * What a real build of the whole library actually produces.
 *
 * These are the numbers the runbook tells a tester to expect, so they are the
 * numbers a person compares against the plugin panel. When they and the panel
 * disagree, a tester cannot tell whether the build is wrong or the page is stale,
 * and a stale page is the more likely of the two while being the one that looks
 * like a bug.
 *
 * So they live here rather than inside prose, and the plugin's library dry run
 * asserts them against a real build of every spec. Changing the builder or
 * pulling new specs fails that test until this file is updated, which is the
 * point: a published claim that nothing checks is exactly what cost the other
 * half of this project a border mixin for a fortnight. Nothing asserts these are
 * RIGHT, only that they are still TRUE.
 */
export interface MeasuredLibrary {
  /** Spec files in the export, which is also what Ctrl+A should select. */
  specs: number;
  /** Figma components produced, counting every variant of every set. */
  variants: number;
  /** Fields bound to a Variable, so they follow the theme. */
  bindings: number;
  /** Gaps this builder found, which are fixed in this repo. */
  buildGaps: number;
  /** Gaps the spec itself reports, which are fixed in the component or in cia. */
  specGaps: number;
  /** Components whose styling is all in children this version cannot build. */
  arriveEmpty: number;
}

/**
 * Measured against the BOILERPLATE token file, because these are BoilerPlate
 * components and boilerplate is the only one of the eight themes that declares
 * `space-2xs`, which 53 of them use. Measuring against a combined export that
 * excluded it showed 73 gaps that were the theme selection rather than a missing
 * token. A collection holding boilerplate and others can only do better, since it
 * carries the union, so these are the floor for a real run rather than a target.
 *
 * Re-measured 2026-09-28 after the exporter began emitting the tokens cia
 * computes (font sizes, weights, line heights as percentages): bindings rose
 * from 4935 to 5522 with nothing else moving, which is the 44 typography
 * tokens being bound instead of set as numbers.
 *
 * Re-measured again the same day after every spec was regenerated upstream at
 * 08:48 (between figma-import-export a7c02bf and c0cd0c9): 282 to 288 variants
 * and 5522 to 5717 bindings. The dry run now prints which sets carry variants
 * so the next such move can be named from this side; this one could not be,
 * because the previous per-set figures were never printed. (Upstream later
 * named them: ChunkProgressBar and Rating each gained a size axis, because
 * `--chunk-height` now resolves per qualifier.)
 *
 * And once more when BoilerPlate gained AvatarGroup (4437654) and the export
 * was regenerated: 100 specs, 289 variants, 5725 bindings, 80 build gaps. One
 * component, one variant, eight bindings, one gap, all its own.
 *
 * Then a change on this side: a root that is not the base block takes its own
 * part styling (CustomizeModal's .modal, Menu's .menuPopup), and a full-page
 * z() layer holding one thing is stepped inside. Bindings 5725 to 5782 and one
 * of the three components that arrived empty now has styling on its root.
 *
 * Then upstream added the `layout` field (78373f1: 1395 plain layout
 * declarations that had never reached a spec) and regenerated: a block whose
 * only content is layout now earns a place, which is one more variant and one
 * more binding. 290 variants, 5783 bindings.
 *
 * Then conditions (upstream 6345158): a declaration under a media query had
 * been a block of its own named after the at-rule, and is now marked on the
 * real block and set aside by this builder. The 13 "unsupported call
 * media-down" gaps go (80 to 67), one binding goes with them (a phone-only
 * token that was being bound as the default), and the spec reports six more
 * gaps of its own (58 to 64).
 *
 * Upstream then diffed the lost binding against a worktree rather than
 * reasoning about it (e1e081a). It was Timeline's WIDE-container gap, not a
 * phone value: the direction was inverted. And the count hid the bigger fix:
 * Footer's content had two unconditional gaps, the real one and a phone one
 * listed later, so the phone value won; now there is one, and the binding
 * count is identical while the value changed. A fact corrected without any
 * number moving is invisible to this file, which is why the rendered pages
 * exist.
 *
 * Why the specs kept moving under this file, found upstream (figma-import-export
 * 560cc97): its own test suite rewrote every spec in output/components on every
 * run, so these figures were a function of who ran what. The writes were
 * correct, only unscheduled. Tests there no longer write, so from that commit
 * on a move in these numbers means a deliberate regeneration.
 *
 * Then two gap kinds stopped being gaps, after Jerry read them as errors on
 * the panel: `color-static(x)` is bound to x and noted (7 bindings gained),
 * and "no base block; the root takes its own part styling" is a note, since
 * nothing is wrong. Build gaps 67 to 48, bindings 5789.
 *
 * Then the page-to-spec reader widened to Modal and TopNav (upstream 6668617):
 * two components that had no tree at all now have one from their rendered
 * page, 7 and 20 nodes, and bind their parts. Bindings 5789 to 5959. Gaps
 * stayed at 48 only because one new gap, Modal's `padding: none md` asking for
 * a token named space-none, was fixed here the same hour: cia's `none` is zero.
 *
 * Then Modal's footer reached its tree (upstream 9481890, reading every render
 * rather than the fullest) and this side learned to choose among alternatives
 * by richness: the footer bar with its buttons over the empty slot, the
 * logged-in cluster over the login link. Bindings 5959 to 5947, since the
 * footer's blocks replaced part of what the fuller tree had bound; 33
 * positions place a piece, Modal's two footer Buttons and TopNav's Avatar
 * among them.
 *
 * Then sixteen small form components got pages and merged trees (upstream
 * 59f91a5), Input gaining two Field placements the scan never saw, and four
 * components an `undecided-exclusivity` spec gap (64 to 68) where parts never
 * rendered together but nothing proves they exclude each other, so both are
 * built. Bindings 5947 to 5929. This note first blamed BoilerPlate's
 * DesignSandbox rewrite; upstream diffed it and DesignSandbox moved bindings
 * UP by 65, so that was the wrong owner. The mechanism that fits is the one
 * the merge asks this builder to do less of: eleven parts newly folded as
 * proven alternatives in the form set (Radio's and Textarea's error/help
 * lines, Input's status icons, Chip's icon/image) carrying about that many
 * bindable calls. Given as upstream's arithmetic, not diffed here.
 *
 * Then Field got a spec (upstream d5010ea): FieldError and FieldHelp over one
 * stylesheet, which the export had skipped as "no single Field.tsx". 101 specs,
 * one more variant, three more bindings, one more build gap (two roots and
 * nothing to choose on), two more spec gaps.
 *
 * Then Field is built as one set with a variant per declaration (FieldError,
 * FieldHelp) instead of the first in the file, and a component placing it
 * picks the variant by `libraryDeclaration`: 292 variants, 5935 bindings, and
 * the "chosen by file order" gap is gone (48). Only Field takes this path
 * today; every other multi-declaration file has a base block or a name to
 * choose by.
 *
 * Re-measured 2026-12-03 against the export regenerated upstream at 08:18 that
 * day, while figma-import-export had uncommitted work in progress. 102 specs:
 * FlowChart is new, and alone it is 3 variants, 93 bindings and 1 build gap,
 * measured with CIA_SHOW. The other 101 specs moved too, by -124 bindings,
 * -6 build gaps and +2 spec gaps, variants unchanged. That part is NOT
 * attributed: output/ is untracked, so the previous specs cannot be diffed
 * from here. Upstream can name it from its own history.
 */
export const MEASURED: MeasuredLibrary = {
  specs: 102,
  variants: 295,
  bindings: 5904,
  buildGaps: 43,
  specGaps: 72,
  arriveEmpty: 2,
};

/**
 * The token file is deliberately NOT given expected totals, and the reason is a
 * mistake worth not repeating.
 *
 * `output/` in the other repo is local scratch, so the file sitting there is
 * whichever export somebody last ran. Reading it and publishing its totals looked
 * like measuring; it was sampling. The runbook had said 133 variables and 10
 * modes, which was correct for the five-theme export it was written against, and
 * lowering it to match a two-theme file on disk would have been pinning the
 * ground to the last footprint on it.
 *
 * So the runbook carries the COMMAND instead, and the test checks what is true of
 * any export rather than of one: a mode per theme and scheme, and every gap
 * carrying a reason. A tester who runs the command gets whatever that theme set
 * produces, and nothing here has to be right about a number nobody measured.
 */
export const TOKEN_EXPORT = {
  /** The themes Jerry chose. Up to five fit in one collection. */
  themes: ['sketchbook', 'boilerplate', 'terminal', 'glass', 'press'],
  tool: 'figma_export_tokens',
} as const;
