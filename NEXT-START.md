# Next start — 2026-12-02

Written at the end of a Q&A session, for picking up cold. `STATE.md` (top
section) is still the main record of where the library build stands; this file
covers what was asked and decided this session.

---

## 1. What each repo is for

| Repo | Job | Touches Figma? |
|---|---|---|
| **figma-import-export** | Reads your code and writes files. From **css-is-awesome** it writes the theme tokens (`.variables.json`, one per theme). From **boiler-project-ai** it writes one `.component-spec.json` per component. It can also read a finished Figma screen back out. | No |
| **cia-figma-plugin** (`packages/cia-plugin`) | Runs inside Figma. Loads the token files and creates Figma variables (one mode per theme). Loads the spec files and builds real Figma components bound to those variables. | Yes |

BoilerPlate and css-is-awesome are the source. figma-import-export turns them
into files, and cia-plugin turns the files into a Figma library. Neither one
takes a design from outside your code.

---

## 2. Importing the whole library into Figma

Full runbook: `TEST-STEPS.md`. Short version:

1. In the Figma **desktop app**, go to **Plugins → Development → Import plugin
   from manifest** and pick
   `K:\repo\cia-figma-plugin\packages\cia-plugin\manifest.json`. The plugin is
   already built, so skip this if it's imported from before.
2. Under **Tokens**, click the first **Choose File** and pick
   `K:\repo\figma-import-export\output\variables\cia.variables.json`.
3. Under **Components**, check the Collection dropdown says `cia`. Click the
   second **Choose File**, select all the specs, then click **Build N
   components**.

**`TEST-STEPS.md` is out of date on two points:**

- **Folder:** it says Ctrl+A in `output\components`. That folder is now split
  into `ready` (9), `partial` (70) and `blocked` (23), so Ctrl+A at the top
  level gets you folders, not files. `output\figma-all` holds 101 specs in one
  folder and is the easiest to select from. It hasn't been checked against the
  newest split.
- **Numbers:** it expects 202 components and about 1146 bindings. The last full
  count (`STATE.md`) was 99 specs, 282 components and 5522 bindings.

`partial` specs build with some gaps listed, and `blocked` ones mostly won't
build fully. That's expected, not a plugin failure.

---

## 3. Can HTML + CSS be imported straight into a Figma library?

**Not today.** Nothing in either repo takes HTML.

**It can be built, and it wouldn't break anything.** The HTML reader would go
in **figma-import-export** and write the same spec files the plugin already
builds from. The existing BoilerPlate and css-is-awesome path wouldn't change.
cia-plugin should need little or no change.

There are two catches:

- **Your CSS decides the quality.** If it uses cia tokens (`var(--…)`, cia
  classes), the import is bound to your variables and switches themes. Raw
  values like `#3366ff` or `16px` come in as fixed numbers, listed as gaps.
- **It becomes a component only if the HTML says it is.** Mark components with
  `data-component="Name"`. A page with no markers comes in as one big frame.

**Recommendation:** prove the current library in real Figma first (Part 2 of
the runbook), fix what turns up, and compose a screen from it. Then build the
HTML reader, especially once there's a steady stream of HTML written with cia.

Other options: compose screens by hand from library components (works now), or
use a third-party HTML-to-Figma plugin (fast, but no variables, instances or
theme switching).

### Prompt to paste into a figma-import-export session

```
New input: HTML + CSS → component spec.

Goal: add a third source to the component-spec exporter. Today specs come
only from boiler-project-ai components. Add a path that takes an HTML file
plus its CSS and writes the SAME versioned component-spec cia-figma-plugin
already builds from. Do not change the existing boiler path or the schema's
meaning; if the schema needs a field, add it as optional and bump the
version the way earlier additions were done.

Rules:
1. Component boundaries come from the HTML, not guessing. An element with
   data-component="Name" is a component. Its data-variant / data-prop-*
   attributes become variants and props. A page with no markers is one
   frame, and the report says so.
2. A data-component element inside another one is placed as an instance of
   that library component (same composition rule the plugin uses for a tree
   node whose tag is a component name), not drawn as a frame.
3. Values: var(--token) that resolves to a cia token becomes that token's
   binding. cia classes resolve to their tokens. A raw value (#hex, px) with
   no token behind it is kept as a literal AND listed as a named gap — never
   matched to a "close enough" token.
4. Layout: display:flex / direction / gap / align / justify / flex:1 go into
   the existing `layout` field exactly as the boiler path writes them.
   Grid is reported, not faked.
5. @media rules go on the real block marked `condition`, same as now.
6. Text set through a cia type preset is recorded as that preset, so the
   plugin places it as a Text library instance.

Deliver:
- the reader, with a CLI/MCP entry next to the existing spec export
- fixture tests: one tokenized HTML component, one raw-CSS one (gaps
  listed), one page with a nested data-component (instance, not frame)
- output written to output/components/html/ so it never mixes with the
  boiler specs

Before starting: `npm test` currently has one failure in
test/component-spec.test.mjs (~line 1985, expected 13, got 12). Find out
why and fix it first, so the new work starts from a green suite.
```

When it's done, bring the result back to a cia-figma-plugin session to check
that the new specs build, especially the instance placement in rule 2.

---

## 4. Open items

- **Failing test, cia-figma-plugin:** `packages/cia-plugin/src/plugin/libraryDryRun.test.ts`
  (around line 406). The measured library numbers no longer match the pinned
  floor. 276 of 277 tests pass. Not investigated.
- **Failing test, figma-import-export:** `test/component-spec.test.mjs`
  (around line 1985) expects 13 and gets 12. Not investigated.
- **`TEST-STEPS.md`** needs the folder and numbers fixed (see section 2).
- **Repos:** as of 2026-12-02, both `main` branches match GitHub. 23
  cia-figma-plugin commits (`75a6f921` to `46519e91`) were pushed this session.
  Both failing tests are in the pushed code.
