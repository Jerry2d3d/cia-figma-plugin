import { addSpecs } from './specList';

const spec = (name: string, json: unknown = {}) => ({ name, json });

describe('addSpecs', () => {
  it('adds a second pick to the first, so three folders make one build', () => {
    const ready = [spec('Tooltip.component-spec.json')];
    const partial = [spec('Button.component-spec.json'), spec('Text.component-spec.json')];
    const blocked = [spec('SvgIcons.component-spec.json')];

    const all = addSpecs(addSpecs(addSpecs([], ready), partial), blocked);

    expect(all.map((s) => s.name)).toEqual([
      'Button.component-spec.json',
      'SvgIcons.component-spec.json',
      'Text.component-spec.json',
      'Tooltip.component-spec.json',
    ]);
  });

  it('replaces a file picked again instead of listing it twice', () => {
    const first = addSpecs([], [spec('Button.component-spec.json', { v: 1 })]);
    const again = addSpecs(first, [spec('Button.component-spec.json', { v: 2 })]);

    expect(again).toEqual([spec('Button.component-spec.json', { v: 2 })]);
  });
});
