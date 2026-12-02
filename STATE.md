# Where we are — 2026-09-28

A pick-up-from-cold note. For the latest session (2026-12-02: what each repo
does, importing the library, the HTML question), read `NEXT-START.md` first. Read this, then `ROADMAP.md` in this repo, then
`K:\repo\figma-import-export\ROADMAP.md`.

## WHERE IT ACTUALLY STANDS

Everything below this section is a **dated record**, written as each thing
landed. It contains numbers that were true when written and have been superseded
several times over, and at least one claim that was wrong and is corrected later
in the same file. A record is not maintained, because correcting it destroys it;
this section is the part that is.

The whole library builds, against `boilerplate.variables.json`:

| | |
|---|---|
| specs | 99 |
| components produced | 282 |
| bindings | 5522 |
| gaps this builder found | 79 |
| gaps the spec reports | 58 |
| arriving empty | 3 |
| tests | 228 |

Those figures are a **floor**, not a target. They are measured against one
theme's tokens, and a collection carrying several holds the union, so a real run
does better. They are pinned in `site/src/content/measured.ts` and enforced by
`libraryDryRun.test.ts`, so the runbook cannot drift from them silently.

**The Text library component exists** (2026-09-28). One variant per cia type
preset, display down to overline, each with wrap on and off, the text as a
property, size and weight bound where a variable exists and set as a number
where it does not. Line height and letter spacing are percentages of the size
and never bound: the first real-Figma run (Jerry, 2026-09-28) showed heading-4
at 18px on a 150px line, because Figma applies a bound number to those fields in
pixels whatever unit the node held. The fake could not see that; the fix is in
the builder and the audit now forbids the binding at source. **Re-tested by
Jerry in real Figma after the fix, 2026-09-28: the Text component is right.**
That is the first library primitive proven in Figma, and the alias sync with it. Upstream then
dropped the 18 percentage tokens by its own contract rule (a value Figma can
hold but cannot use is a gap, not a variable) and removed `bindAs`, whose
target no longer exists. Typography variables are 26: sizes and weights. The
sync still honours `bindAs`/`sameAs` if a file ever carries them. It is the first library piece and the shape
Jerry chose for everything: components will place a Text instance rather than
carry raw text, buttons will be Button instances, and a big component like
DataTable is cut into its top bar and action menu as components of their own.
Build order follows from that: variables, Text, Button, then what uses them.

**The 44 derived typography tokens landed upstream within the hour**, exactly as
listed: sizes in px, line heights and spacing as percentages. The test asserting
one step per axis fired, which was its job, and now asserts consistency instead.
Against the regenerated combined file, bindings go 4639 to 5226 and hardcoded
typography values fall 354 to 76, with no change to this plugin. The boilerplate
file has since been regenerated too (170 variables), and the pinned floor above
is re-measured against it: bindings 4935 to 5522, nothing else moving.

**The file also says which variable to bind instead.** cia's `line-height-normal`
is the multiplier 1.5, which the exporter must write back unchanged and which no
text node can bind (on a PERCENT node it reads as 1.5%). So the exporter keeps
1.5 and marks it `bindAs: "line-height-4"`; a size alias like `font-size-lg` is
marked `sameAs: "font-size-4"`. The sync turns either into a Figma alias of its
target in every mode, reusing the alias machinery that already existed, so
binding either name resolves to one value and they cannot drift. A target that
is not in the collection is left as declared and reported. Builders never see
the field; the Text component binds the numbered step regardless.

What is left is not in this repo. Three components cannot be scanned into an
element tree, a handful of gaps are genuine upstream asks, and the next real step
is a person composing a screen in Figma.

**Composition has started** (2026-09-28): a tree node whose tag is another
component (`.resetButton` with tag `Button` in CustomizeModal's footer) is placed
as an instance of the library component of that name from the current page,
rather than drawn as a frame. A batch is ordered so a component is built after
what it places. When the library piece is not on the page, a frame is built and
the skip says "Build Button first". A part set with a cia type preset
(`type(heading-2)`) is placed as the Text library variant of that preset, its
text as Text's own property; when that part is the component's label, the
instance is exposed so the label stays editable on the parent, instead of a TEXT
property that could not reach it. A colour on the part is an override on the
placed text. In the dry run, 27 positions across the library would place a piece
(Text counted once per component; only six components set text through a cia
preset, the rest call `font-size()` directly and stay raw text). **Text placement proven in
real Figma by Jerry, 2026-09-28:** Heading level 4 exported as
`font-size: var(--font-size-5, 20px); font-weight: var(--font-weight-semibold,
600); line-height: 137.5%; /* 27.5px */`, which is cia's `heading-3` preset,
exactly what BoilerPlate's Heading maps level 4 to (level 1 is `display`).

**CustomizeModal was built from its overlay** (found by Jerry, 2026-09-28): its
top element is the full-page scrim, so the component WAS the scrim with the
modal inside it, and with no base block the root was unstyled. Two rules now: a
`z()` layer holding exactly one thing is stepped inside (the page draws the
scrim, the component is what it holds), and a root that is not the base block
takes its own part styling. Bindings 5725 to 5782, one fewer component arriving
empty. Jerry's second look: the modal came out as a ROW and the footer hugged
its buttons. Cause upstream: the spec carries cia calls and dimensions but not
plain `display: flex; flex-direction: column`, so the builder's default row
applied. Asked upstream for a `layout` field. Meanwhile CSS's own rules apply
here: a frame whose children are block tags stacks vertically, a block child of
a vertical frame fills its width unless it states one, and a stacking root with
`width: 100%` and a `max-width` takes the max as its fixed width so the fills
have something to fill. An explicit `flex()` call still wins.

**Upstream then shipped the `layout` field within the hour** (78373f1): 1395
plain layout declarations across 94 components that had never reached a spec,
against 55 `flex()` calls; 96% of the library's layout had been invisible. The
plugin consumes it: `display: flex` with direction, justify, align, wrap and a
literal gap becomes the same auto-layout op `flex()` makes; `align-items:
stretch` (CSS's default) fills children across; `flex: 1` fills the main axis,
`align-self: stretch` the cross axis; a variant naming only `flex-direction`
patches the base's layout rather than replacing it. Grid is stacked and
reported with its template, `display: none` is reported and built visible. The
tag rule stays as the fallback for a block that says nothing.

**Conditions** (upstream 6345158, same hour): a declaration under a media query
used to become a block whose selector was the at-rule itself, 189 of them in 32
components, so a phone `max-width: 100%` could read as the default and a frame
called `@media print` could have been built. They now sit on the real block
marked `condition`, and this builder sets every one aside before reading,
saying which and under what. Thirteen "unsupported call media-down" gaps go
with it (80 to 67) and one binding: Timeline's wide-container gap, which had
been applied as the default. The count hid the larger fix: Footer's content
had two unconditional gaps, the real one and a phone one listed later, so the
phone value won and the binding count never moved. A fact corrected without
any number moving is the seventh failure shape, the mirror of Textarea, and
the argument for pages a person looks at.

**Flags now drive visibility** (2026-09-28, Jerry: "can turn the icon on or
off, with a placeholder"). A boolean prop whose spec says which parts it
guards (`controls`, 60 of them) is a BOOLEAN property wired to those parts'
`visible`, across every variant. A slot prop such as Button's `icon: ReactNode`
is a flag too, present or absent, and the source scanner cannot see what it
guards; when the tree has a part of the same name it is taken as the part,
hidden by default, and the skip list says it was matched by name until the
rendered page states it. Button's panel now reads `icon: BOOLEAN, shows .icon`;
the `.icon` frame is the placeholder. A boolean with no known parts is still
added and still says it drives nothing.

**Two "errors" Jerry read on the panel are not** (2026-09-28). `color-static(x)`
is cia baking the light theme's value into the CSS; it is now bound to x, as
`radius-raw` already was, with a note that Figma will follow the theme where the
code would not. "No base block; the root takes its own part styling" is a note,
not a gap, since nothing is wrong. Build gaps 67 to 48. What the panel calls a
gap is now only what could not be built.

**The first page-to-spec reader landed** (figma-import-export 2312cba, for
CustomizeModal only until Jerry has compared it). A merged spec keeps the
scan's structure (it sees every position, including tabs a render cannot
reach) and takes the page's identity (what actually rendered). Three library
nodes: a Button in the header, the reset Button in the footer, and a Checkbox
the source scan never found, where this plugin had been drawing a frame. Nodes
the page never showed carry `seenInPage: false` and the panel says so. The
plugin places by `libraryComponent`, names a page-found instance by its
library, and consumes everything else unchanged. Compiled CSS resolved all 25
of CustomizeModal's tokens by name, so the second half (bindings and layout
from the page's CSS) needs no Sass knowledge. Retired upstream the same hour:
the space-2xs ask, fixed at the cause in cia (faa24cf).

**Modal and TopNav have trees now** (2026-09-29, upstream 6668617), from their
rendered pages: 7 and 20 nodes, the scan having found none. Both moved from
`blocked` to `partial`. Modal builds from the dialog itself, TopNav from its
header, and TopNav places an Avatar the scan never saw. The parts a static
render cannot reach (13 and 29, all behind runtime state) are named in a
`partial-part-tree` gap rather than silently absent. Bindings 5789 to 5959.
Modal's footer reached the tree an hour later (upstream 9481890: the fullest
render is the wrong one to read when two props exclude each other, so every
render is read now). The footer bar and the custom footer slot never co-occur,
and the three confirm classes are one button, so this builder now chooses among
alternatives by which branch holds the most parts: the bar with its two Buttons
over the empty slot, TopNav's logged-in cluster with its Avatar over the login
link, the rest set aside and named. The first run drew the empty slot and lost
the Buttons, which is why the rule exists. cia's `space(none)` is zero here now, not a missing
token.

**Sixteen small form components have pages and merged trees** (2026-09-29,
upstream 59f91a5): Checkbox, Radio, Switch, ToggleButton, Input, Textarea,
SelectButton, Dropdown, Slider, Tag, Badge, Link, Chip, Avatar, Tooltip,
Spinner. Input's help and error lines are a **Field** component the scan never
saw, placed now. Upstream also withdrew an unsound rule the batch exposed:
"never rendered together" is true of any two parts gated by different props, so
page exclusivity is now only claimed when proven (a witness render, or one
element under another class); the rest is named in an `undecided-exclusivity`
gap and both parts are built, which is this builder's safe default. The
plugin reads `alternativeFrom` (which side produced a node's alternatives),
not `from` (which side saw the node), since the two can disagree.

**Field, and a spec that holds several components** (2026-09-29). Input's
help and error lines are FieldError and FieldHelp, two declarations over one
stylesheet, and BoilerPlate's manifest names only Field, so upstream keeps one
spec and marks each placement with `libraryDeclaration`. This plugin builds
such a spec as one set with a `declaration` variant per declaration, each from
its own root, and places the variant a component asks for. That is a design
choice (one Field set with two variants, rather than two components) made
here as the default; it is reversible, and Jerry has been asked.

**A reader who only wants what is true now can stop here.**

## TYPOGRAPHY AND SIZES NOW BUILD (2026-09-27)

Four commits: `9a4a038a`, `17ac709a`, `41034157`, `fec57675`.

cia's `type(heading-1)` expands in Sass before any CSS exists, so a spec records
only the preset name, and that was reported as a gap. Five of Heading's six
variants carry nothing else, so every level built at the same size: Heading sat
in the `ready` folder and was broken by outcome. `$_type-scale`, `$font-sizes`,
`$line-heights` and `$letter-spacings` are now mirrored in `buildComponent.ts`
next to `FONT_TYPE_PRESETS`, which already mirrored `$_font-types`. Heading
builds six sizes, 36px down to 14px.

**Three things called unrepresentable were not.**

- A font size with no exported Variable. cia exports only `font-size-base`, so
  everything else was a gap and the text stayed at Figma's default. The scale is
  fixed, so the value is exact. 354 gaps became applied values.
- A line height. A unitless multiplier fits no Figma FLOAT, which is why it
  cannot be *bound*, but Figma accepts PERCENT and 1.5 is exactly 150%. 49 calls
  now apply.
- A font weight. Figma derives `fontWeight` from `fontName.style` and will not
  let you set it directly, so a missing token never cost the weight, only the
  binding. Reporting it as a gap claimed the text had lost its weight.

All three now report as skips saying the value was applied but **cannot follow a
theme**. That is the accurate claim and it is the real upstream ask: 92 values
are correct in Figma and hardcoded, so every heading in every theme is the same
size until the numbered typography tokens exist.

**Widths and heights.** figma-import-export added a `dimensions` array
(`eda398b`), 485 declarations, 76 on blocks this version builds. Container was
blocked entirely on it and now builds its five maxWidth variants. Figma applies
`minWidth`/`maxWidth` only to auto-layout frames, which every component now is,
because of the next item.

**The 100x100 frame.** A component whose spec has no `flex()` call kept Figma's
default size, which clipped a 30px heading. It now hugs its label. Side effect
worth knowing: declared padding is now visible, because Figma ignores padding on
a frame with no layout. Components that looked like they had no padding had it
all along.

**One ambiguity that used to resolve by luck.** Checkbox's base block sets
`font-size` three times, because its `[data-size]` rules are mutually exclusive
variants the exporter folded into one block. Previously an unbindable size
produced no operation, so whichever value had a token was the only one left
standing. Now all three resolve and last-wins would render every small checkbox
large. The builder prefers the candidate that has a token and reports every
candidate, saying the missing thing is the variant axis, not the values.

**Variants from tagged declarations (`275ca5fc`).** The exporter now tags each
declaration with the prop value it came from when it sat in a nested selector, so
`&[data-size="sm"]` inside a root rule is finally distinguishable from the base.
That retired the ambiguity above: Checkbox's three sizes became three variants of
a `size` axis. 8 components gained an axis. Done as a spec rewrite before
anything reads the spec, so axis discovery and op caching needed no changes.

Two cases are deliberately not split. A tagged declaration inside a `part` styles
a child, so making it a variant of the root would put styling on the wrong node.
A declaration tagged with one prop inside a block that is already a variant of
another belongs to two axes at once, which one block cannot express, so it is
reported. No cases of the second exist today.

**Measured over all 99 shipped specs:**

|                      | 09-26 | after typography | after variants |
|----------------------|-------|------------------|----------------|
| variants             | 202   | 202              | 233            |
| bindings             | 1120  | 1111             | 1142           |
| gaps                 | 131   | 70               | 61             |
| applied-unthemeable  | 0     | 92               | 92             |
| empty frames         | 21    | 21               | 21             |

Then descendant paths landed, which corrected the node a lot of that was on:

| | after descendants |
|----------------------|-------|
| variants             | 233   |
| bindings             | 891   |
| gaps                 | 51    |
| applied-unthemeable  | 69    |
| empty frames         | 25    |

Components with zero gaps: `ready` 5 of 9, `partial` 49 of 69, `blocked` 6 of 21.

The nine lost bindings are correct: Button and ToggleButton variants whose own
size has no token used to keep the base binding and silently render at the base
size. Trading a binding for the right size is the trade this whole change makes.

**None of the 61 remaining gaps is a builder fault.** In the `ready` bucket the
remaining ones are upstream: `space-2xs` (five, SUPERSEDED below: it is declared
by boilerplate and those gaps were the theme selection), `font-size-2xs` (one) and Stack's
`space($gap)`, an unresolved mixin parameter the exporter chose to leave alone
because there is one occurrence. LightDarkToggle's `onChange`, which was typed as
an enum because the union came off the callback's parameter, is fixed upstream.

**Descendant paths (`8ce48876`), and this one was a real correction.** The
exporter now records the descendant selectors a declaration sat inside, so
`.label { font-size: ... }` written inside `.inputWrapper` is distinguishable
from the wrapper setting its own size. 501 declarations carry a path, 169 on
blocks this version builds, and **those 169 were being painted onto the root
frame**. A declaration inside a descendant now becomes a synthetic `part` block,
so it stops reaching the root and flows into the existing "not built" reporting.

That took bindings from 1142 to 891. The 251 are a correction, not a regression:
they were root frames wearing their children's font sizes, colours and spacing,
which is why some components looked plausible and wrong. Four more components now
correctly report that all their styling is in children.

All five font-size folds are gone, so the ambiguity machinery from `17ac709a` has
nothing left to resolve in this library. It stays, because a block really can
state two sizes for one element, but it is no longer load-bearing.

**Three stale spec files, found and fixed at the cause.** `Calendar`,
`ConfirmPopup` and `Stack` each existed twice, in `blocked/` and in `partial/` or
`ready/`, because the bucket classifier only ever wrote and never cleaned, so a
component moving between buckets kept its old file forever. One of the stale
copies had mixin arguments leaked into its selector. Fixed upstream in `de51c3c`:
writing a spec now removes that component's file from the sibling buckets and
reports what it removed. 99 files for 99 components.

## THE ELEMENT TREE IS BUILT (`c6602bed`)

figma-import-export ships the tree read from each component's JSX: every node
with its parent and its JSX tag, for 93 of 99. That was the last missing piece.
Until now a part's styling was resolved, reported and thrown away, because there
was no node to put it on.

Every node is built as a nested frame, and each part block's styling lands on the
node it names. Unstyled nodes are built too, because a designer has to be able to
see and switch off the parts, and an unstyled node is still a real element.

| | before | after |
|--------------|------|------|
| bindings     | 891  | 3731 |
| arrive empty | 25   | 5    |
| gaps         | 51   | 165  |

**Twenty of the twenty-five empty components now build their parts.** That is the
number a person can see on the canvas.

The gaps tripling is the same shape as everything else this week: those gaps
existed all along and nothing counted them. 466 part blocks are resolved for the
first time, so their missing tokens are visible instead of being skipped before
anything looked. 53 of them named `space-2xs`, which was later found NOT to be
absent at all: boilerplate declares it and the measurement had excluded that theme.

Each built frame carries a text child, which is not decoration: an auto-layout
frame with no children collapses to nothing in Figma, so a part with only a
background would be invisible. The component's own text moves into the node that
renders it, matched against the same prop names the text prop is already found by.

**18 of 99 arrive with several nodes claiming no parent, and it is never a real
forest.** Checkbox's `.label` and `.checkboxContainer` are genuinely descendants
of `.checkboxRow` and the scan could not join them. Switch's `.disabled` and
Text's `.textMuted` are conditional classes on an element that already has one,
so they are not separate elements at all. The base style block names the root
independently of the tree, so it settles which root is real; the others are
reported and left unbuilt, because attaching them would invent containment for
Checkbox and invent an element for Text.

`radius-raw` is now bound, like `space-raw` already was. Worth 108 bindings.

**A conditional class is not an element** (`1d4d3784`). The exporter now marks one
with `modifierOf`, and 27 such nodes were being built as frames. None is now,
which removed 45 bindings sitting on invented elements. Five of the 18 phantom
roots were this, so that count is 13.

They split into two kinds:

- 18 modify another element. `.itemOpen` is `.item` while open, so there is nothing
  to build and it is reported like any other non-default state.
- 9 name their OWN element, where `modifierOf` equals `parent`. The class was the
  element's only class, chosen by a ternary, so the scanner had no unconditional
  class to attach it to and fell back to the container. Input's info button and
  MultiStepForm's slide direction, both confirmed in source. An element genuinely
  exists but nothing says which alternative is default, so none is invented.

A naming heuristic was tried and **rejected**: a real modifier usually extends its
target's name, but `.active` on `.navLink`, `.selected` on `.colorSwatch` and
`.disabled` on `.switchWrapper` are all genuine and do not. `modifierOf` equalling
`parent` is a structural fact rather than a guess about names.

**Mutually exclusive class names** (`b2abdd82`). The 9 self-contradictory
modifiers became `alternativeTo`: each branch of a conditional is its own node
with the right parent, naming the others the same node can have. One frame is
built per set, not per branch, because building both invents a sibling and
building neither loses an element. No styling is taken from any member, since
exactly one applies and nothing says which.

A set is one element only when its **closure is complete**, every member naming
every other. The first version of that check was wrong: it accepted
`.runnerArmLeft` and `.runnerArmUp` as a pair while `.runnerArmUp` also named
`.runnerArmRight`. DesignSandbox uses one class on two different lines, so the
relation collects three classes that are two elements. Left and Right never name
each other, which proves they are not the same node, so the group is refused.

**The spec's own findings were being dropped** (`16e3bce9`). The producer reports
what it could not resolve about the source and this plugin had no field for it.
149 findings across the 99 specs, and the panel never mentioned one. Same failure
as everything else this week: a count only covers what it was built to count.

They are relayed untouched and marked `origin: 'spec'`, shown as a separate
collapsed list, because a builder gap is fixed here and a spec gap is fixed in the
component or the design system. Gaps 160 to 309, and all 149 were already true.

The most useful is one this builder cannot discover: CustomizeModal's
`.helperText` is rendered under `.label`, `.section` and `.footer`. The tree keeps
one node per class, so the builder puts it in one position and had nothing to say
about the other two. 10 parts across 6 components.

**Multiplicity was asked for and declined; positions were asked for and shipped.**
The tree says a part exists, never how many times it is rendered, so nine
`.section` blocks are one node. figma-import-export offered to design a
multiplicity field. The answer given back: not needed, because a component library
wants one instance of each part and repetition is content a designer adds by
duplicating. What was wanted instead was every *position*, which is a different
thing: `.helperText` inside `.section` and inside `.footer` are two elements, not
two copies of one. That shipped as `parents` and the builder now places a node
once per position (`c2bf0e7e`).

Three readings had to change with it:

- A node is only a **root** if every one of its positions is a root position.
  Skeleton's `.skeleton` is inside `.lines` and also stands alone, so it is a
  reused child, not a second root. Two phantom roots gone with no stitching.
- **Reachability replaced acyclicity** in the validator. A class may name ITSELF
  as a position, because markup nests recursively and DesignSandbox really puts a
  `.demoRow` label inside a `.demoRow` div, so the old walk-to-root check would
  have rejected real data. What is checked now is that at least one path reaches a
  root, since a node with none could never be placed.
- A stated position is **realised once along any one path**. That is what makes
  the self-position terminable without dropping it: refusing it loses a position
  the spec states, allowing it freely descends forever.

One correction worth recording, because a fixture was pinned on the wrong value:
`.helperText` has two positions, `.section` and `.footer`, not three. The third
came from a scanner bug and was never a fact about the source.

**Ten of the fourteen multi-root trees are several components in one file**
(`456b2df7`). One `.tsx` usually declares several things that render JSX, and the
tree covers the whole file, so `Menu.tsx` produces MenuList, Menu and ContextMenu
together. `declaredIn` now names each node's declaration. The report saying the
scan "could not connect them" was asserting a cause wrong more often than right.

Selection is unchanged: the base style block names the root element and is the
only evidence independent of the JSX scan. Which of the other declarations are
separate components and which are parts of this one is left open, because a second
declaration often IS a part of the first (ScrollTop's `DEFAULT_ICON` is markup
ScrollTop renders) and the file name does not always match a declaration name.

**The root rule needed a caveat.** "Only a root if every position is a root
position" was right for Skeleton, wrong for Menu. `.menuPopup` has a root position
and its other position is `.contextTarget` from a DIFFERENT declaration, so
nothing in Menu's own markup contains it and there it really is the top. The test
is now whether a containing position shares the node's declaration, which
separates that from Skeleton's reused child and from ColorPicker's `.swatch`.

**The base block names the styled element, not always the top** (`a7e4015d`).
figma-import-export read Menu.tsx and settled the question flagged above: MenuList
is internal and Menu renders it inside its own popup, so the declarations are
joined and `.menu` sits inside `.menuPopup`. The base block and the manifest name
never disagreed; they only looked like it while containment was being discarded.

That exposed an assumption here. Root selection matched the base block against the
TOPS and fell back to the first top. Eight components have a base block that is in
the tree but not a top, and seven worked only because they had a single top. Now
the walk goes up from the styled element:

- Menu: `.menu` inside `.menuPopup`, right by luck before, first of two tops.
- Textarea: `.textarea` inside `.textareaWrapper`, and it had been **wrong**,
  building from `.toolbar`, a sibling.

Bindings 3713 to 3967. Multi-root trees 14 to 10, none of it from stitching.

**A third whole-set invariant** (`b8e3e7d9`): the component must be built from
something that contains its base block's element, and `builtFrom` is now reported
so that is checkable at all. This is the one choice here that can be wrong while
everything looks right. Textarea had correct variants, bindings and parts, all
describing the wrong element. Verified non-vacuous by reverting the fix, which
fails naming Textarea exactly.

**Which element a component is built from is now ranked evidence** (`8f0516b8`),
and the report names the one that decided. Popup was the single case with nothing
to go on: two public declarations, two tops, no base block. It took whichever came
first and reported that the base block had named it, which was a false claim in
the report rather than only a weak choice.

  1. the base style block naming a top directly
  2. the top containing the element the base block styles
  3. the declaration whose name matches the component
  4. first in the file, which is not evidence and is labelled as such

The declaration name sits third because a file name does not always match a
declaration. Measured before using it: agrees with the base block in all 22
components where both exist, disagrees in none, and is independent of both the
stylesheet and the containment scan.

A signal that matches two tops has **not** chosen, and says so (`857f2f57`). No
component is shaped that way today, because a top contained by something in its
own declaration is not a top, but the guard is in rather than waiting for the case.

The walk up to a top is also pinned as terminating. Upstream briefly had Menu's
`.menu` listing its INNER position first, so following `parent` alone looped
forever. It never reached this side for two reasons now covered by tests: every
position is followed rather than only the first, so an outer one listed second is
still found, and each node is visited once, so a cycle is crossed not fallen into.

**A tree with no top** (`8c233f6c`). Two declarations that render each other leave
every node contained by another, so no walk reaches a top. Zero components are
shaped that way, which is why it was worth checking: the guarantee that a walk
terminates was a property of today's data rather than of the contract.

This side already survived it and built flat, which is right. But the only trace
was every part reporting it is "not in the element tree", which is false: the
parts are all there and the top is what is missing. The tree-level fact is now
stated once, and the per-part message distinguishes three situations that had been
sharing two wordings. Saying the wrong one sends a reader to the wrong place.

**Variant-scoped part styling reached every variant** (`6cdd1bac`). Part blocks
were never split by variant, so Divider's line got both the start and end spacing
on every alignment, centred included. 53 declarations across 11 components. Found
by chasing a wording point upstream, not by looking for it.

Fixing that alone would have replaced one silent wrong with another. **Seven of
the eleven vary a child by a prop while the root never changes**, so no variant
block exists, no axis formed, and the styling would have applied to nothing.
Divider spaces its line per alignment, Radio sizes its dot, Drawer places its
panel by side. The prop is declared with its values and the styling names them, so
the axis is stated, just not visible on the root. Part blocks now contribute axis
discovery only, since a part styles a child and must not become root operations.

  variants  233 -> 272
  bindings 3955 -> 4326

**A local that takes several values** (`047fe4cb`). 99 consumptions had been
reported as an undecidable local when they never were: Checkbox defines
`--checkbox-size` once per `[data-size]`, the same nesting already resolved for
direct calls. They now carry every value with the qualifier that selects it.

- Refreshing the data alone was worth 188 bindings and 98 gaps, because `from`
  now carries the unqualified value where it used to be null. This builder had
  been skipping those silently as "already accounted for upstream".
- A value whose qualifier is a declared prop becomes an ordinary variant-tagged
  consumption, so the variant-scoped part machinery handles it unchanged.
- **Read `qualifier`, not `variant`.** A theme override and an internal data
  attribute are real qualifiers no prop names, and they are identical in every
  other field. Reported rather than built: a theme in Figma is a MODE on a
  variable, so a per-theme literal is not one value on one node.
- A width reached through a local is still a width. Consumed literals were going
  through the spacing path, which said "no Figma equivalent" for `width`: true of
  that path, false of the property. Size logic is now one function both use.

**A theme override names a second token, which Figma cannot bind** (`697b06fd`).
figma-import-export advised building the 29 `color()` theme overrides as ordinary
per-mode values, on the grounds they follow the mode for free. Checked before
acting: **27 of the 29 name a DIFFERENT token for dark**, not the same token at a
different value. `surface-default` becomes `surface-subtle`, and in sketchbook
Dark those are `#1a1815` and `#2a2520`. A Figma binding names one variable and the
mode chooses its value; nothing says "this variable in light, that one in dark".
Binding the unqualified token gives the light choice in every theme.

The build was already right, since these were reported rather than built. The
REASON was wrong: "no declared prop names that qualifier" is true and shallow, and
a reader would blame the theme system when it is the one part working.

**A third upstream demand heading, and the largest by count.** Not a missing
token and not a migration: 27 components override a semantic colour in dark, which
usually means the semantic token is not carrying its own dark value well enough.
If `surface-default` were right in dark, Checkbox would not reach for
`surface-subtle`. That is token design, not a token gap.

## THE COLD READ OF EVERY MESSAGE (`db09d5d4`, `69427ba5`)

Read all 41 reason strings this builder can emit, as a set, rather than one at a
time while writing them. figma-import-export's distinction is what made it worth
doing: an audit catches wording that points a reader at the wrong **place** while
missing wording that leads them to the wrong **conclusion**, and only the first is
obvious. Three messages asserted impossibility that had stopped being true.

**`width: 100%` was refused because "a component set on the canvas has no
parent".** True when written, false since the element tree landed: 34 of these sit
on a CHILD, which has a parent, and filling it is what Figma's FILL sizing is.
Now built. Applied after every frame has its layout, because Figma throws on a
sizing mode whose parent is not yet auto-layout and a root gets its layout after
its children. The fake now refuses it the same way, so that ordering fails here.
The root's own 100% is still not applied and is now SAID rather than dropped:
removing a wrong reason must not leave an absence.

**"z-index has no Figma equivalent" is false.** Figma stacks siblings by layer
order, which Jerry pointed out weeks ago. The real reason is narrower: this
version places elements in source order and never reorders, and an ordering is a
fact about a set of siblings rather than the element declaring it.

**"the spec could not resolve to one value"** was true of all 99 such
consumptions until upstream resolved them, and is now true of 14. Left alone it
would have told a reader the upstream fix had not landed.

**A fourth expired impossibility, and it was mine** (`4ea7debb`). Sweeping for the
class is what found it. `border-bottom-width skipped: Figma has no equivalent` is
false: Figma holds a stroke weight per edge and those fields are bindable. 128 of
the library's 454 border entries, and Panel's header rule was being dropped whole.
An edge declared means an edge drawn, so the other three are zeroed explicitly. An
outline is still genuinely absent, being a ring drawn outside the box.

Upstream swept its own contracts at the same time and found one with a capability
behind it: its schema claimed cia has no border-width mixin, which is false, and
**because the contract said so nothing ever looked for one**. ToggleButton's real
2px border was absent from the spec for weeks. Re-pulling brings 11 border entries
across 9 components, plus `resolvedArgs`, the mixin's arguments with defaults
filled in, so the border mixin now binds the colour it draws.

That is the strongest version of the contract point: a wrong sentence in a
contract does not only mislead a reader, it can stop the thing it describes from
ever being implemented.

**Divider draws its line now** (`a016ed9f`). Upstream's border pattern had no CSS
logical properties in it, so 19 declarations across 10 components were dropped
whole. Divider is the case worth remembering, and it is a shape neither side had
seen: its thickness never came through `borders` at all. Its line is
`border-block-start: var(--thickness) solid var(--colour)`, so it arrives as a
CONSUMPTION, and it had been resolving perfectly to 1px and `border-default` all
along. **Every value was right. Only the property naming where the value goes was
unusable**, so the component whose whole job is a line drew nothing while every
count of resolved values said it was fine.

A consumption's `physicalProperties` is therefore wired here, not only the borders
path. Thickness and colour arrive as two consumptions on one property and are told
apart by value, as the `border` shorthand already is. The vertical variant is a
`border-inline-start` and lands on the left edge, under an assumption stated
rather than buried: horizontal writing, left to right.

**The fixture audit, run on myself** (`250a7570`). Two findings, opposite shapes.

The test collection was a **superset** of reality: it claimed `font-size-xs` and
`font-weight-bold`, and cia exports neither. The entire typography contract is
`font-size-base`, `font-weight-medium`, `line-height-normal`, one step per axis,
which is the same fact as the 482 unsatisfied call sites read from the other end
and much harder to argue with. Two tests were asserting a binding that can never
happen. Defaults now mirror the export exactly, and a test wanting a token that
does not exist yet passes it explicitly, so it says it is hypothetical.

Six fields were being written to a fake that had never heard of them, four radius
corners and two padding sides. JavaScript accepts the write, so a typo or a
missing one could not have failed. All six were correct: the hole was in the
checking, not the code. Verified non-vacuous by removing one corner's write.

Both directions matter. The day before, the fake was missing a token reality has.
A fake that differs from reality either way passes tests reality would fail.

**The audit is permanent** (`fbebde62`, `fixtureAudit.test.ts`), because the hole
it looks for reopens every time a field is added and nothing about adding one
prompts a re-run of a forgotten script. It checks that every node field the
builder writes is named by some test, and that the default collection claims no
token cia does not export.

**A check that cannot see reports a clean sweep**, which is indistinguishable
from success. Upstream's equivalent broke on its first run three separate times,
each broken version producing output that looked exactly like a finding. So every
extraction here asserts it found a plausible number of things first, both halves
were mutation-tested, and the field check reads all three ways a test can name a
field, since missing one form is what produced three false findings upstream.

A third check pins that cia's typography is still one step per axis: not a claim
that it is right, but that it is still true, so the hypothetical tests written for
the day it grows get revisited on that day.

**The runbook's numbers check themselves** (`76db0be4`). The page tells a tester
what the panel should say, and those figures rot the moment either side changes
anything. When page and panel disagree a tester cannot tell whether the build is
wrong or the page is stale, and stale is likelier while looking exactly like a
bug. They now live in `site/src/content/measured.ts`, the site renders from it,
and the dry run asserts a real build of all 99 still produces them.

This is the ONE place totals are asserted, and the argument against doing it
elsewhere still stands: a test that must be edited on every real improvement gets
edited without being read. The difference is that these are published to a
person, so the edit is the doc update that would otherwise be forgotten, and the
failure is what remembers it.

**Three published numbers were wrong** (`8dfa4d39`), found by checking rather than
assuming the six pinned the day before were the only claims.

The token step was the worst. The runbook told a tester to expect "133 created, 9
modes added, no gaps" from a file holding **131 variables, 4 modes and 57 gaps**.
That is the FIRST thing a person does, and "no gaps" against a panel showing 57
looks exactly like a broken pipeline. The gaps are all CSS keywords like `none`,
which no Figma Variable can hold, so the number was fine and the claim was not.

The theme-switch step then named two modes that are not in the file. Eight themes
are exported separately; the combined one carries sketchbook and terminal only.

"42 components with real variants" was 39, **written by incrementing a number
rather than measuring one**, which is wrong on arrival rather than stale. "69
typography values applied as plain numbers" was 354.

The token figures are pinned now alongside the component ones. The dated log
entries are deliberately untouched: a log records what was true on a day, a status
claims what is true now, and only the second can rot.

**Then the token correction was itself wrong** (`402a5007`). The original 133
variables and 10 modes were CORRECT for the five-theme export the runbook was
written against. `output/` in the other repo is local scratch, so the file there
is whichever export ran last, and reading its totals looked like measuring and was
sampling. Nothing narrowed and nothing rotted: the artefact changed underneath a
claim that stayed true of the thing it described. Lowering it to match a
two-theme file was **pinning the ground to the last footprint on it**.

So the runbook carries the export COMMAND and the five themes, and tells a tester
to generate the file rather than read whatever is there. No totals are published
for it, because that exporter cannot be run from here and a number nobody measured
should not be printed. The test checks what is true of ANY export: a mode per
theme and scheme, both schemes for every theme, every variable holding a value in
every mode since Figma has no empty state, and every gap carrying a reason.

"No gaps" was wrong either way, at 57 and at 150.

**space-2xs was never missing** (`696028cc`), and this is the largest wrong claim
made here. Boilerplate declares it, worth 4, no gap, and it is the only one of the
eight themes that does. These are BoilerPlate components, and they were being
measured against a combined export that excluded boilerplate, so 53 of them
reported a missing token sitting in the theme they come from.

| | before | after |
|--------------|------|------|
| bindings     | 4639 | 4935 |
| gaps         | 210  | 137  |
| ready, clean | 5/9  | 7/9  |

73 gaps and 296 bindings were theme selection rather than anything real. Published
figures now use the boilerplate file and say so, and they are a **floor**: a
collection holding several themes carries the union, so a real run does better.

**There is no single answer to "does cia export X".** Upstream measured it
exactly: across all 24 theme files there are six distinct variable-name sets, a
union of 148, **140 present in every theme and 8 that vary**. So asking one file
is sampling, but only for those eight, which makes reading the union right and
cheap. Of the eight, `space-2xs`, `modal-radius` and `tooltip-radius` are worth
promoting into the base; the five radius and shadow tokens look deliberate, since
a theme wanting square cards simply declares no card radius.

**The evidence was already in this file.** In the dated record below, written
days earlier: "building Button against the boilerplate collection produced two
space-2xs gaps; building against boilerplate-dark produced none." That is the
same finding, recorded and then not carried forward, while newer sections went on
calling the token absent. Knowing and losing it is worse than not knowing, because
nothing goes looking for a fact it has already written down.

Final: **282 variants, 4935 bindings, 79 build gaps plus 58 relayed, 3 arriving
empty, 204 tests.**

## WHY THE WHOLE-SET CHECKS KEPT WORKING

Seven bugs across both repos were found by a property that must hold over all 99
components, and none was visible in any single output. The reason is narrower than
"invariants are good": every one was **a fact attributed to the wrong owner, or a
fact silently absent**. Neither shows up in an output that is internally
consistent, because a single component always looks fine. The wrongness lives in
the relationship between it and something else.

Textarea is the clearest instance. It built correct variants, correct bindings and
correct parts, all describing its toolbar instead of the text area. There is no
count of the described thing that could have been wrong.

Two habits came out of it, both worth keeping:

- **Check that an invariant can fail.** The containment check was verified by
  reverting the fix and watching it name Textarea. One that has never been seen to
  fail is a claim about the code rather than a check on it.
- **Report counts with their source attached.** Every correction that landed
  between the two repos landed because the claim carried a file and a line. The
  count alone would have been believed, in both directions.

**The dry run is now permanent** (`libraryDryRun.test.ts`), because of a failure
class neither repo's own suite can see. Every number either side publishes is a
count of things *present*, so a thing that never arrived is invisible: the
selector that vanished from an export was not mis-reported, it was absent, and
absence cannot show up in a total. To catch it you need a count taken from
outside the pipeline being measured, which is what the builder counting the
exporter's output is. It asserts one spec per component and that every spec
validates; the totals are printed rather than asserted, because they move
legitimately with every upstream improvement. It skips when the other repo is not
checked out, so this repo still passes alone.

Fixtures now pin the real shipped Button, Heading and Container specs, so the
exporter and the builder fail together rather than drifting apart.

## THEMING: ONE LIBRARY, FIVE THEMES (2026-09-27)

**Decided and built.** A component binds to a variable inside a specific
collection, so a library built against a collection named `boilerplate` could
never follow another theme: switching would mean rebuilding all 202
components. Figma allows **10 modes per collection** on this plan, which is
exactly five themes with light and dark each. So the theme is a *mode*, and
the collection is theme-neutral.

  collection: `cia`
  modes: sketchbook / boilerplate / terminal / glass / press, each Light + Dark
  133 variables, 26 alias values

Switching theme is selecting a mode on a frame. No rebuild, and a page frame
and a modal beside it can show different themes at once. **This had to land
before the full library import**, or 202 components would have been bound to
a collection named after one theme and need importing twice.

**Alias values** (`{ "aliasOf": "radius-md" }`) landed in commit `53b4ceee`.
cia emits `--btn-radius: var(--radius-md, …)`, so a theme that does not
override it *is* `radius-md`; copying the number would silently stop following
the moment someone edited `radius-md`. The sync runs two passes so an alias can
name a variable declared later. Missing target, type mismatch and loops are
gaps with the mode left unset, never a literal.

**specVersion now accepts 1.0.0 or 1.1.0.** The rule, which came from the other
side and is better than what I would have written: a payload declares the
minimum version needed to **read** it, not the version that produced it. That
makes it a property of the payload rather than of either tool, so it protects a
reader written before the feature existed. Single-theme exports stay 1.0.0 and
keep working with any build of this plugin.

**The "how do we represent missing" question was the wrong question.** Eight
variables looked absent. Four were a real css-is-awesome bug: press emitted its
page-surface tokens inside `@media print` and outside any selector, so they
applied to nothing in any browser. Their deriving script inserted before the
last closing brace, and press is the only theme whose file ends with a media
query. Four more were never missing: they follow a documented library default
and now alias to it. One remains, `space-2xs`, honestly unset because the
library states no default to follow.

Two further upstream bugs fell out of the parity check css-is-awesome added in
response: terminal-light had rounded buttons in a square-cornered family, and
boilerplate base lacked a spacing alias both its variants set. Still open there:
sketchbook declares `--space-2xs` in its `-light` variant only.

**Lesson worth keeping:** we were an hour from building machinery to represent
absence faithfully, for eight cases where almost nothing was absent. Jerry's
"why do we need this" is what caught it. Ask it whenever either side proposes
new structure: is this a real hole, or a symptom?

**Caveat for a person, not a session:** the press fix is on css-is-awesome's
`main` but not in production. Their chain is main → qa → production with a
manual approval only Jerry can run. Our export reads the checkout so we are
unaffected; the published package and live site are not.

## THE LOOP IS CLOSED (2026-09-27)

**The whole chain now has a real working example at every link**, proven on a
real Figma file, and verified independently by both sides reading the same
document and agreeing exactly.

Jerry wrapped the `Login` frame in auto-layout and bound its spacing. Every
binding resolves through the variable map this plugin writes:

| Field | Resolves to |
|---|---|
| itemSpacing (`VariableID:7:330`) | `space-md` |
| padding, all four (`VariableID:7:331`) | `space-lg` |
| fill (`VariableID:7:227`) | `paper` |

Six bindings, six names, zero unresolved, same ids on both sides. So a screen
reads back as `gap: space-md`, not `gap: 16`. That is the difference between an
AI rebuilding a page and guessing at it.

Also confirmed on the same read: three Button instances with distinct variants
and real label overrides (`Sumit`, `Cancel`, `Notes`), identity resolved
through `componentId` so renaming a layer does not break it, and a Prompt
carrying its rule, scope, kind and target.

**I can now read Figma directly from this session**, using the token in
`K:
epoigma-import-export\.env.local`, so verifying a file no longer
needs a round trip to the other session:

```
curl -s -H "X-Figma-Token: $TOKEN"   "https://api.figma.com/v1/files/<key>?depth=4"
```

Add `?depth=1&plugin_data=shared` to read the variable map off the document
node. Note the map lives on the *document*, so a nodes request for a page or
frame never returns it however deep it goes.

**Three bugs this read found, all in the other side's reader, all fixed
(their `e88ec35`):** paint bindings were ignored entirely, so a frame with a
bound background reported no token; a Prompt on the canvas was described as
being inside a frame called "Page 1" because the root node's name was used as
a fallback; and the enclosing frame was tracked by name, so two frames called
`Card` would have merged.

**Open on this side:** a Prompt dropped into an auto-layout frame becomes a
laid-out sibling of the content. The plugin panel now says to set
`Position: Absolute`, which keeps it inside the frame (so the rule still
attaches) while floating it over the screen. Whether a main component can
carry `layoutPositioning` to its instances is unverified: that is exactly the
kind of thing the test fake would allow and real Figma might refuse, so it has
not been guessed at. Needs one check in Figma.

**Next genuinely new thing to prove:** a second screen with more than one
frame, so per-frame component references and Prompt attachment can be checked
when there is more than one place for them to go.

## WHERE IT STANDS NOW (2026-09-26)

**The whole library builds.** The other side landed variant classification, so
all 99 specs now build: 202 components, 1072 bindings, 26 with real variants,
up from 35 components and 243 bindings. Nothing is rejected and nothing throws.

**Both of my earlier findings were wrong, and were corrected:**
- `border-width` was never missing from the contract. It has been there since
  their commit `13d2e91` on 09-24; our fixture was copied on 09-17. Fixture
  re-synced, Button strokes are 2px from the spec, and the false gap is gone.
- `space-2xs` is not an exporter merge bug. The base boilerplate theme never
  declared it, so it belongs to css-is-awesome. They now report it as
  `missingVsVariants` per theme.

**Three problems the 99-spec survey found, all fixed here:** 7 specs were
rejected because `borders[].style` is null for a longhand width (validator was
too strict); `Flex` multiplies out to 600 variant combinations so the builder
now declines above `MAX_VARIANT_COMBINATIONS` and names the axes; and calls
setting a CSS custom property or using compound mixins (`border`, `elevation`,
`stack`, `contain`, `container`) are now skipped with a reason rather than
called unsupported.

**The variable map is written** (`src/plugin/variableMap.ts`, commit
`fad0ee20`). Figma only reports a variable *id* over REST and resolving ids to
names is Enterprise-only, so the plugin saves the map as shared plugin data on
`figma.root` after every sync, namespace `cia`, key `variableMap`. Covers every
local variable (`coverage: "all-local"`), rewritten wholesale each sync. The
other side has pinned its reader against this exact payload (their `77302da`).
This is what lets layout read back as `space-md` instead of an id, on Starter.

**121 gaps remain, all genuine and all upstream:** 60 missing typography
tokens, 14 components with no base block, 7 missing spacing tokens, 5 Sass type
presets. The other side measured the same typography gap from the component
side: 13 tokens across 482 call sites, with `font-size-sm` and `font-size-xs`
alone accounting for 311. Their `docs/token-demand.md` is written up for
Gremlin Forge.

**Open decision for Jerry, not for either session:** whether layout primitives
(`Flex`, `Grid`, `Stack`) belong in a Figma library at all. Their axes are
props a developer sets per usage, not variants a designer picks from a list.
`Container` is the genuine edge case: five deliberate widths.

**Nothing is blocked except one thing: a real composed screen in Figma.** Both
halves are built and idle waiting for it.

## THE SITE (added 2026-09-26)

`site/` is a Next.js app documenting both halves of the pipeline, built with
the design system it documents: css-is-awesome for tokens and the SCSS API,
and BoilerPlate v2's own React components. Run it with `npm install` then
`npm run dev` from `site/`, which serves on **port 3210** (not 3000, which
boiler-project-ai and most other Next apps here already use).

Five routes, all prerendering static: `/` (landing), `/how-it-works`,
`/plugins` (public), plus `/docs` (the test runbook, with a copy button on
every path and command) and `/log` (this build log, newest first). The two
internal routes are linked separately in the nav so they can be dropped in
one edit before a public launch.

**Editing it:** status, log entries, next steps and every copyable path live
in `site/src/content/pipeline.ts`. One edit, not five pages. `site/README.md`
records the three integration details that were not obvious (aliasing
`@boilerai/react` source as `@bp/*`, `sassOptions.loadPaths` needing cia's
own `scss` dir, and why `src/styles` must stay off that list).

The site is the human-facing source; this file stays the agent-facing one.

## ROUND 2 PASSED TOO (2026-09-26)

Jerry re-ran everything in Figma after the day's work and reported it all
working: Button rebuilt with its new `label: TEXT` and `disabled: BOOLEAN`
component properties, and the **Prompt component builds and works** (8
variants over scope x kind, with `rule` and `target` editable per instance).

One real bug was found and fixed in between (`8d82d29c`): the Prompt build
threw *"node must be an auto-layout frame or a child of an auto-layout
frame"* because `layoutSizingHorizontal` was set on each text node before
`appendChild`, so it had no auto-layout parent yet. The text nodes now carry
an explicit width and the frame hugs them. The test fake was made strict —
it throws on that same misuse and flags any frame resize — so the mistake
cannot return unnoticed. Only real Figma could have caught this; the
permissive fake let it through.

**Still unconfirmed:** whether the Fill row on `variant=secondary,
size=large` names `action-secondary-default`. Jerry reported everything
working, which implies yes, but it was never read back explicitly.

**Everything this plugin can build today is proven in Figma.** The next
move is not here — it is the variant-classification fix upstream (below),
without which 34 of the 35 components build flat.

## THE BLOCKING TEST PASSED (2026-09-25)

Jerry ran the first real-Figma run. **No errors.** Both halves work inside
Figma for the first time:

- **Tokens:** `boilerplate.variables.json` → "Collection boilerplate: 128
  created, 0 updated, 1 mode(s) added." Figma's Variables panel shows the
  collection with Light and Dark columns: colors as swatches, `r-sm/md/lg`
  and `duration-*` as numbers, `font-*` as strings. No gaps.
- **Components:** Button built as a **12-variant component set**, with
  **235 bindings** against `boilerplate` and **247** against
  `boilerplate-dark`. Variant properties show up in Figma's own UI as
  `variant` and `size` dropdowns on the instance.
- **Auto-layout resolves from the bound variables:** the `size=large`
  variant hugs at 89 × 41, which is text width plus `space-lg` (24) each
  side and `space-sm` (12) top and bottom. Padding, gap, radius and fills
  are all live Variable bindings, not baked numbers.
- **Gaps came back exactly as predicted**, no surprises: 9 against
  `boilerplate` (the 5 known causes, reported per style block) and 7
  against `boilerplate-dark` (no `space-2xs` gaps there, because the
  single-mode export has that token). 18 skipped items, which is precisely
  the count the v1 scope predicts.

**Conclusion: Phases 1 and 2 are proven in real Figma.** Everything
reported was a known upstream gap, not a plugin fault.

**One visual item still to confirm:** a screenshot of
`variant=secondary, size=large` shows a near-white button with blue text.
The code binds its fill and stroke to `action-secondary-default` (#dc2626
red in Light) and its text to `text-inverse` (white), verified by a
one-off run of the real builder against the real spec. Either the
screenshot is too small to read or Figma disagrees with the code. Ask
Jerry to select that variant and read the **Fill** row in the right
sidebar: it should name `action-secondary-default`. Resolve before
scaling to other components.

## Built since the test passed (2026-09-26, committed)

The test unblocked real work. All of it is unit-tested; none of it has been
re-run inside Figma yet.

**Builder coverage widened after surveying all 35 real specs.** Button was
the only component the v1 resolver fully understood. Now also handled:
- `background` as well as `background-color` (cia emits both; the old code
  silently skipped the first, which would have left Badge and Avatar unfilled).
- `brand(x)` as a colour, resolving to the `brand-x` variable.
- `font-size(x)` and `font-weight(x)` as independent bindings, rather than
  only the combined `font()`.
- `font()`'s first argument read as a **cia type preset**, not a weight key.
  `$_font-types` is copied from css-is-awesome, so `font(reg, ...)` correctly
  looks up `font-weight-normal` and `medium-it` yields Figma's "Medium
  Italic". Before this it looked up a nonexistent `font-weight-reg`.
- `padding: a b` arriving as two same-property calls, collapsed per CSS
  shorthand rules.
- `line-height()`, `z()`, `animate()`, `shadow()` reported as skipped with
  reasons instead of "unsupported".
- `type(preset)` reported as a **gap**: it is a Sass preset with no token to
  bind, and guessing its expansion is exactly what the contract forbids.

**Figma component properties.** Every component now exposes its text prop as a
TEXT property and its boolean props as BOOLEAN properties, so a PM sets them
on an instance and the screen read-back can report them. Button gets
`label: TEXT` and `disabled: BOOLEAN`. Booleans carry intent only for now;
that limitation is reported in the skipped list rather than left implicit.

**The Prompt component is built** (`src/plugin/buildPrompt.ts`), matching the
decided shape: 8 variants over `scope` (app/page/section/component) and
`kind` (page/tooling), plus `rule` and `target` as TEXT properties. It uses
flat colours, never Variables, so it looks the same in every theme and is
never mistaken for a design element. A new Prompt panel in the plugin UI adds
it with one click.

33 tests pass, lint and build clean.

## The one thing blocking every component except Button

Surveying all the real specs showed the same structural problem everywhere:
**figma-import-export classifies their variant blocks as `part`, not
`variant`**, so they build flat with no variants at all.

Button works only because its SCSS class names happen to equal its prop enum
values (`.primary`, `.small`). Everywhere else the selector is prefixed and
camelCased, and the classifier gives up:

| Component | Prop and value | Selector in the spec |
|---|---|---|
| Badge | `variant=primary` | `.badgePrimary` |
| Badge | `size=sm` | `.badgeSm` |
| Text | `weight=medium` | `.textWeightMedium` |
| Text | `size=sm` | `.textSm` |
| Avatar | `size=lg` | `.avatarLg` |
| Heading | `level=1` | `.heading1` |
| Card, Container, Spinner | same pattern | same pattern |

The plugin reports this as a named contract gap and refuses to invent a
selector naming convention, because a wrong mapping would silently produce
wrong components. **The fix belongs upstream**, in the spec producer, which
already knows both the prop enums and the selectors.

Two smaller upstream items found in the same survey: `Heading` and
`Container` have **no base style block at all** (every block is a part), and
`Card` uses `shadow(sm)`, which has no Figma Variable type.

---

# Earlier snapshot — 2026-09-23

A pick-up-from-cold note. If a session is lost, read this, then
`ROADMAP.md` in this repo, then `K:\repo\figma-import-export\ROADMAP.md`.

## The one-line answer

Phases 0, 1 and 2 of this plugin are written, tested and committed.
**Nothing has ever run inside real Figma.** That test is the blocker for
everything else and it needs a person at Figma. Both repos are waiting on
it.

## The goal, in Jerry's framing

Two libraries build every app: **css-is-awesome** (tokens, themes, layout
mixins) and **BoilerPlate v2** (`boiler-project-ai`'s 35 React components,
styled with those tokens). A PM designs a new app, or a new page for an
existing app, in Figma using a faithful copy of both. Then an AI reads the
screen back and builds the app: page layout from css-is-awesome, components
from BoilerPlate, matching each instance's variant props and on/off flags.
A `Prompt` component carries PMO rules ("this login is Google") next to the
part of the design they apply to.

For that, Figma must be a design surface whose output is **structured
facts, not a picture**. One direction of truth per thing:
tokens and components flow code → Figma; screens flow Figma → code; a
designer restyling a component in Figma is drift to flag, never an import.

## Done and committed (this repo, branch `main`)

| Commit | What |
|---|---|
| `594e2502` | Phases 0-1: from-scratch `packages/cia-plugin/` + token sync |
| `8b945a9e` | Phase 2: build components from specVersion 2 specs |
| `c8f5f20c` | ROADMAP.md moved into this repo |
| `56ec0720`, `27089487` | Prompt component decision, Starter-plan note |

Unit tests pass, lint clean, production build clean. Run `yarn test` from
`packages/cia-plugin/`. If `yarn` is missing from PATH, run `corepack enable`
once: it installs a shim for the pinned yarn 1.18.0, which is what turbo
shells out to, so without it any root-level `yarn start` fails with
`exec: "yarn": executable file not found`. The vendored copy still works
directly as `node ..\..\.yarn\releases\yarn-1.18.0.cjs test`.

Sibling repo `figma-import-export` is committed through `93eea50`, which
includes its Phase 3 (the token contract this plugin consumes) and all of
our shared decisions.

## The blocking test (Jerry's hands, not startable by Claude)

1. New Figma file (Starter plan = library, Prompts and screens all in one file).
2. Plugins → Development → Import plugin from manifest →
   `K:\repo\cia-figma-plugin\packages\cia-plugin\manifest.json`. `dist/` is
   current. If Figma rejects the placeholder `id`, delete the `id` line and
   re-import.
3. Run "cia (dev)". Tokens panel → load
   `K:\repo\figma-import-export\output\boilerplate.variables.json`
   (or `sketchbook.variables.json` — same variable names; the sibling's
   notes say sketchbook, Jerry said boilerplate, **either is fine, just say
   which**). Expect: collection `boilerplate`, 1 mode added, no gaps.
4. Figma's Variables panel shows that collection with Light and Dark columns.
5. Components panel → the dropdown now lists the collection → load
   `packages\cia-plugin\src\__fixtures__\Button.component-spec.json` → Build.
6. Expect a 12-variant Button component set, selected, and **5 gaps**:
   border width, `space-2xs`, `font-weight-semibold`, `font-size-sm`,
   `font-size-lg`. These are known and correct, not plugin bugs.
7. Select `variant=primary, size=medium`: fill and stroke should read
   `action-primary-default`, radius `radius-lg`, padding `space-xs` /
   `space-md`.
8. Send back: screenshots of the plugin result panel, the Variables panel,
   and the selected variant's design panel; any error text verbatim.

## Known open items

- **Bug to relay to the figma-import-export session (still open, confirmed
  in Figma 2026-09-25):** the combined two-mode exports
  (`boilerplate.variables.json`, `sketchbook.variables.json`) are missing
  `space-2xs`, while the single-mode `-light` / `-dark` files each have it.
  The Light+Dark merge drops it. Proven by the real run: building against
  `boilerplate` produced two `space-2xs` gaps, building against
  `boilerplate-dark` produced none. Regenerating the exports on 2026-09-24
  did not fix it.
- **Contract gaps** the builder reports on every Button build, all real,
  all upstream: spec has `border-color` but no width (SCSS says 2px,
  defaults to 1px); `font-weight-semibold`, `font-size-sm`, `font-size-lg`
  have no cia token at all; line height deliberately unbound (cia's token
  is a unitless 1.5, Figma binds px).
- **Uncommitted here:** `packages/tokens-studio-for-figma/manifest.json`
  has a leftover name change to "cia Tokens (dev)". Left alone on purpose;
  that package is read-only until removal.

## Next steps, in order (revised 2026-09-26)

1. **Jerry, in Figma:** rebuild from the current `dist/`, then (a) check the
   Fill row on `variant=secondary, size=large`, (b) click **Add Prompt
   component** in the new Prompt panel and confirm the 8 variants and the
   `rule`/`target` fields, (c) rebuild Button and confirm the new `label`
   and `disabled` properties appear on an instance.
2. **Jerry, relay:** paste the message below into the figma-import-export
   session. The variant-classification fix there unblocks every component
   except Button.
3. **figma-import-export session:** the variant classification fix, then
   per-instance detail from `figma_map_screen` (component name, variant
   props, flags, text overrides, enclosing frame), then `Prompt` reading,
   then layout read-back reporting token *names* not pixels.
4. **Claude, once specs carry real variants:** re-run the builder across
   all 35 components and fix whatever that surfaces.
5. **Both sessions together:** specVersion 3 with child structure, for the
   components a single frame + label cannot express (DataTable, Modal,
   DashboardNav, MultiStepForm, Card).
6. **Later:** Phase 3 read-back here, drift diff there.

## Message to paste into the figma-import-export session

```
THE BIG ONE: your spec classifier marks variant blocks as "part" for every
component except Button, so the plugin builds them flat with no variants.
Button only works because its SCSS class names happen to equal its prop enum
values (.primary, .small). Everywhere else the selector is the component name
plus the value, camelCased, and the classifier gives up:

  Badge   variant=primary -> .badgePrimary      size=sm -> .badgeSm
  Text    weight=medium   -> .textWeightMedium  size=sm -> .textSm
  Avatar  size=lg         -> .avatarLg
  Heading level=1         -> .heading1
  Card, Container, Spinner: same pattern

You already have both halves (the prop enums from the TSX, the selectors from
the SCSS), so please match them there and emit kind:"variant" with prop/value.
The plugin deliberately will not invent this naming convention, because a
wrong mapping produces silently wrong components.

Also found while surveying all 35 specs:
- Heading and Container have NO base style block at all; every block is a
  part, so they build unstyled.
- Card uses shadow(sm), which has no Figma Variable type. The plugin skips it
  with a reason, matching how your token export reports shadows as gaps.
- border-width is still missing from the spec (Button's SCSS says 2px).

The first real-Figma run happened on 2026-09-25 and it worked. Three things:

1. UNBLOCKED: a real 12-variant Button component set now exists in a Figma
   file, built by the plugin, with variant/size exposed as Figma component
   properties and padding/gap/radius/fills bound to Variables. That is what
   figma_map_screen needs to read. Please start the "Next on this side"
   list in order: per-instance detail (component name, variant props,
   flags, text overrides, enclosing frame), then Prompt component reading,
   then layout read-back reporting token names rather than pixel values.

2. BUG, confirmed in Figma and still present after the 2026-09-24
   regeneration: output/boilerplate.variables.json and
   output/sketchbook.variables.json are missing space-2xs, while the
   -light and -dark files each have it. The Light+Dark merge drops it.
   Proof: building Button against the boilerplate collection produced two
   space-2xs gaps; building against boilerplate-dark produced none.

3. FYI, the token sync itself was clean: 128 variables created, 1 mode
   added, no gaps, colors and numbers and strings all landed correctly in
   Figma's Variables panel.
```


## Message to paste into the Figma-export session
Built Button (12 variants) with 235 bindings to boilerplate.

9 gap(s) to route upstream:

.button: no variable named "font-weight-semibold" in the collection (needed for font(semibold, base, normal) as font weight)
.small: no variable named "space-2xs" in the collection (needed for pad-asym(2xs, sm) as vertical padding)
.small: no variable named "font-weight-semibold" in the collection (needed for font(semibold, sm, normal) as font weight)
.small: no variable named "font-size-sm" in the collection (needed for font(semibold, sm, normal) as font size)
.small: no variable named "space-2xs" in the collection (needed for space(2xs) as gap)
.medium: no variable named "font-weight-semibold" in the collection (needed for font(semibold, base, normal) as font weight)
.large: no variable named "font-weight-semibold" in the collection (needed for font(semibold, lg, normal) as font weight)
.large: no variable named "font-size-lg" in the collection (needed for font(semibold, lg, normal) as font size)
contract: spec carries border-color but no border width; stroke weight defaulted to 1px
18 thing(s) not built in v1
