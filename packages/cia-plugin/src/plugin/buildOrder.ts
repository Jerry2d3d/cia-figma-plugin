import { ComponentSpec } from '@/shared/componentSpec';
import { libraryComponentFor } from '@/plugin/buildComponent';

/**
 * Orders a batch so that a component is built after every library component
 * its tree places. A batch of all 99 arrives in file order, which puts
 * CustomizeModal (C) before Button (B) only by accident of the alphabet, and
 * Link's eight users would mostly come before Link.
 *
 * A dependency on something not in the batch is left alone: it may already be
 * on the page from an earlier build, and if it is not, the builder says so. A
 * cycle (nothing in the library has one, but a spec could) is broken by keeping
 * file order for the members, rather than refusing the whole batch.
 */
export function orderByDependency<T extends { spec: ComponentSpec }>(specs: T[]): T[] {
  const byName = new Map<string, T>();
  specs.forEach((entry) => byName.set(entry.spec.component, entry));

  const ordered: T[] = [];
  const done = new Set<string>();
  const visiting = new Set<string>();

  const visit = (entry: T) => {
    const name = entry.spec.component;
    if (done.has(name) || visiting.has(name)) {
      return;
    }
    visiting.add(name);
    (entry.spec.tree ?? []).forEach((node) => {
      const needed = libraryComponentFor(node);
      const dependency = needed && needed !== name ? byName.get(needed) : undefined;
      if (dependency) {
        visit(dependency);
      }
    });
    visiting.delete(name);
    done.add(name);
    ordered.push(entry);
  };

  specs.forEach(visit);
  return ordered;
}
