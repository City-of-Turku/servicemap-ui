import { useEffect, useMemo, useState } from 'react';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { fetchMobilityMapDataOrThrow } from '../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';
import { getFoliLineList } from '../../../components/MobilityPlatform/FoliLines/utils/utils';

const options = {
  type_name: 'FoliRoute',
  latlon: true,
  only: 'name,description,geometry_coords,extra',
};

/**
 * Fetches the Föli lines when showData is true. The lines are fetched only once, they are kept in the context,
 * also when the settings view is left before the fetch has finished.
 * @param {boolean} showData
 * @returns {Object} the sorted line list, whether the lines are being loaded or failed to load, and a retry function
 */
const useFoliLineFetch = showData => {
  const { foliLines, setFoliLines } = useMobilityPlatformContext();
  const [hasFetched, setHasFetched] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const hasLines = foliLines.length > 0;
  // Derived instead of set in the effect, so that the first render after showing the lines is already loading.
  const isLoading = showData && !hasLines && !hasFetched && !hasError;

  useEffect(() => {
    if (!showData || hasLines) {
      return undefined;
    }
    // The fetch is not aborted when the settings view is left, because the map layer stays on
    // and needs the lines. Only the state of this hook is not updated after that.
    let ignore = false;
    setHasError(false);
    fetchMobilityMapDataOrThrow(options)
      .then(data => {
        setFoliLines(data);
        if (!ignore) {
          setHasFetched(true);
        }
      })
      .catch(err => {
        console.warn(err.message);
        if (!ignore) {
          setHasError(true);
        }
      });
    return () => {
      ignore = true;
    };
  }, [showData, hasLines, retryCount, setFoliLines]);

  const retryFoliLineFetch = () => setRetryCount(count => count + 1);

  const foliLineList = useMemo(() => getFoliLineList(foliLines), [foliLines]);

  return {
    foliLineList, isLoading, hasError, retryFoliLineFetch,
  };
};

export default useFoliLineFetch;
