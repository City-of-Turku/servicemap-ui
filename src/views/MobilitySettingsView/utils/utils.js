/**
 * Adds the item to the selections, or removes it when it is already selected.
 * @param {Array} selections current selections
 * @param {*} item
 * @param {Function} setSelections state setter of the selections, called with a functional update
 * @param {Function} [onSelect] called when the item is added to the selections
 */
const toggleSelection = (selections, item, setSelections, onSelect) => {
  if (!selections.includes(item)) {
    setSelections(current => [...current, item]);
    if (onSelect) onSelect();
  } else {
    setSelections(current => current.filter(selected => selected !== item));
  }
};

// eslint-disable-next-line import/prefer-default-export
export { toggleSelection };
