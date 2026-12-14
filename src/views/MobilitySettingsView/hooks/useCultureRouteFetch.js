import { fetchCultureRouteNames } from '../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';
import useAbortableFetch from '../../../components/MobilityPlatform/utils/useAbortableFetch';

const useCultureRouteFetch = (showData, locale) => {
  const { data: cultureRoutesData, isLoaded } = useAbortableFetch(fetchCultureRouteNames, showData);

  const nameKeys = {
    fi: 'name_fi',
    en: 'name_en',
    sv: 'name_sv',
  };

  const sortRoutes = data => data.slice().sort((a, b) => a[nameKeys[locale]]?.localeCompare(b[nameKeys[locale]]));

  const sortedCultureRoutes = sortRoutes(cultureRoutesData);
  const localizedCultureRoutes = cultureRoutesData?.filter(item => item[nameKeys[locale]]);
  const sortedLocalizedCultureRoutes = sortRoutes(localizedCultureRoutes);

  return { sortedCultureRoutes, sortedLocalizedCultureRoutes, isLoaded };
};

export default useCultureRouteFetch;
