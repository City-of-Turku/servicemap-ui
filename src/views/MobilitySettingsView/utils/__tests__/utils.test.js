import { toggleSelection } from '../utils';

describe('toggleSelection', () => {
  it('adds a new item with a functional update and calls onSelect', () => {
    const setSelections = jest.fn();
    const onSelect = jest.fn();

    toggleSelection(['1'], '2', setSelections, onSelect);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(setSelections.mock.calls[0][0](['1', '3'])).toEqual(['1', '3', '2']);
  });

  it('removes a selected item without calling onSelect', () => {
    const setSelections = jest.fn();
    const onSelect = jest.fn();

    toggleSelection(['1', '2'], '2', setSelections, onSelect);

    expect(onSelect).not.toHaveBeenCalled();
    expect(setSelections.mock.calls[0][0](['1', '2', '3'])).toEqual(['1', '3']);
  });

  it('works without onSelect', () => {
    const setSelections = jest.fn();

    expect(() => toggleSelection([], '1', setSelections)).not.toThrow();
    expect(setSelections).toHaveBeenCalledTimes(1);
  });
});
