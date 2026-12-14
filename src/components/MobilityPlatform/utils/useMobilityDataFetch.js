import { fetchMobilityMapData } from '../mobilityPlatformRequests/mobilityPlatformRequests';
import useAbortableFetch from './useAbortableFetch';

const useMobilityDataFetch = (options, showData, embedded) => useAbortableFetch(
  (setData, signal) => fetchMobilityMapData(options, setData, signal),
  !!(showData || embedded),
);

export default useMobilityDataFetch;
