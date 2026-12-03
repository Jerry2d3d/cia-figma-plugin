export interface LoadedSpec {
  name: string;
  json: unknown;
}

/**
 * Adds a new pick of spec files to the ones already chosen. The export is split
 * across folders (ready, partial, blocked) and a file dialog selects in one
 * folder at a time, so a second pick must add to the first rather than replace
 * it, or the whole library can never be built in one go. A file picked again
 * replaces its earlier copy, so re-picking a regenerated folder takes the new
 * files. Sorted by name so the canvas order matches the list.
 */
export function addSpecs(chosen: LoadedSpec[], picked: LoadedSpec[]): LoadedSpec[] {
  const byName = new Map(chosen.map((spec) => [spec.name, spec]));
  for (const spec of picked) {
    byName.set(spec.name, spec);
  }
  return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
}
