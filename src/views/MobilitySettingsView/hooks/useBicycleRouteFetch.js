import { fetchBicycleRouteNames } from '../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';
import useAbortableFetch from '../../../components/MobilityPlatform/utils/useAbortableFetch';

const useBicycleRouteFetch = (showData, locale) => {
  const { data: bicycleRoutesData, isLoaded } = useAbortableFetch(fetchBicycleRouteNames, showData);

  const nameKeys = {
    fi: 'name_fi',
    en: 'name_en',
    sv: 'name_sv',
  };

  const sortRoutes = data => data.slice().sort((a, b) => a[nameKeys[locale]]?.localeCompare(b[nameKeys[locale]], undefined, {
    numeric: true,
    sensivity: 'base',
  }));

  const sortedBicycleRoutes = sortRoutes(bicycleRoutesData);

  return { sortedBicycleRoutes, isLoaded };
};

export default useBicycleRouteFetch;
