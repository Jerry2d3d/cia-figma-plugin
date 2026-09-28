import { orderByDependency } from '@/plugin/buildOrder';
import { ComponentSpec } from '@/shared/componentSpec';

const spec = (component: string, uses: string[] = []): { name: string; spec: ComponentSpec } => ({
  name: `${component}.json`,
  spec: {
    specVersion: 2,
    component,
    props: [],
    styleBlocks: [],
    tree: [
      { selector: '.root', parent: null, tag: 'div' },
      ...uses.map((tag) => ({ selector: `.${tag.toLowerCase()}`, parent: '.root', tag })),
    ],
  },
});

const names = (entries: { spec: ComponentSpec }[]) => entries.map((entry) => entry.spec.component);

describe('orderByDependency', () => {
  it('builds a component after the library pieces its tree places', () => {
    // File order puts CustomizeModal before Button, and most of Link's users before Link.
    const ordered = orderByDependency([
      spec('CustomizeModal', ['Button']),
      spec('Footer', ['Link']),
      spec('Button'),
      spec('Link'),
    ]);

    const order = names(ordered);
    expect(order.indexOf('Button')).toBeLessThan(order.indexOf('CustomizeModal'));
    expect(order.indexOf('Link')).toBeLessThan(order.indexOf('Footer'));
    expect(ordered).toHaveLength(4);
  });

  it('keeps file order where nothing depends on anything', () => {
    expect(names(orderByDependency([spec('B'), spec('A'), spec('C')]))).toEqual(['B', 'A', 'C']);
  });

  it('follows a chain: a Modal placing a Button placing an Icon', () => {
    const ordered = orderByDependency([spec('Modal', ['Button']), spec('Button', ['Icon']), spec('Icon')]);

    expect(names(ordered)).toEqual(['Icon', 'Button', 'Modal']);
  });

  it('leaves a dependency that is not in the batch alone, since it may already be on the page', () => {
    expect(names(orderByDependency([spec('CustomizeModal', ['Button'])]))).toEqual(['CustomizeModal']);
  });

  it('does not loop on a cycle, and builds every member once', () => {
    const ordered = orderByDependency([spec('A', ['B']), spec('B', ['A'])]);

    expect(names(ordered).sort()).toEqual(['A', 'B']);
  });

  it('ignores the polymorphic <Component> tag', () => {
    const ordered = orderByDependency([spec('Component'), spec('Stack', ['Component'])]);

    // Not reordered: Stack does not depend on a component called Component.
    expect(names(ordered)).toEqual(['Component', 'Stack']);
  });
});
