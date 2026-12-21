import { useEffect } from 'react';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { toggleSelection } from '../utils/utils';

/**
 * Handles selecting the Föli lines shown on the map. The open state of the list is owned by the view,
 * because the lines are fetched when the list is opened.
 * @param {Array} foliLineList lines with line number (shortName), from useFoliLineFetch
 * @param {boolean} openFoliLineList
 * @param {Function} setOpenFoliLineList
 * @returns {Object}
 */
const useFoliLineSelection = (foliLineList, openFoliLineList, setOpenFoliLineList) => {
  const {
    setShowFoliLines, foliLineSelections, setFoliLineSelections, selectAllFoliLinesOnLoad, setSelectAllFoliLinesOnLoad,
  } = useMobilityPlatformContext();

  useEffect(() => {
    if (selectAllFoliLinesOnLoad && foliLineList.length > 0) {
      setFoliLineSelections(foliLineList.map(line => line.shortName));
      setSelectAllFoliLinesOnLoad(false);
    }
  }, [selectAllFoliLinesOnLoad, foliLineList, setFoliLineSelections, setSelectAllFoliLinesOnLoad]);

  const foliLinesToggle = () => {
    setFoliLineSelections(openFoliLineList ? [] : foliLineList.map(line => line.shortName));
    setSelectAllFoliLinesOnLoad(!openFoliLineList && foliLineList.length === 0);
    setShowFoliLines(!openFoliLineList);
    setOpenFoliLineList(current => !current);
  };

  const setFoliLineState = lineNumber => {
    toggleSelection(foliLineSelections, lineNumber, setFoliLineSelections, () => setShowFoliLines(true));
  };

  const selectAllFoliLines = () => {
    setFoliLineSelections(foliLineList.map(line => line.shortName));
    setShowFoliLines(true);
  };

  const selectNoFoliLines = () => {
    setFoliLineSelections([]);
  };

  return {
    foliLineSelections,
    foliLinesToggle,
    setFoliLineState,
    selectAllFoliLines,
    selectNoFoliLines,
  };
};

export default useFoliLineSelection;
