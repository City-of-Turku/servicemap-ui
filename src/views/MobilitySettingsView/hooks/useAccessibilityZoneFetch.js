import {
  useEffect, useMemo, useRef, useState,
} from 'react';
import {
  fetchMobilityDataWithoutGeometry,
} from '../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';
import {
  accessibilityZoneCategories,
  groupAccessibilityZones,
} from '../../../components/MobilityPlatform/AccessibilityZones/utils/utils';

// Only the names and extra fields are needed for the lists, the geometries of the selected sites
// are fetched by the map layer.
const listFields = 'name_fi,extra';
const listPageSize = 1000;

const typeNames = [...new Set(accessibilityZoneCategories.flatMap(category => category.typeNames))];

const useAccessibilityZoneFetch = openLists => {
  const [dataByTypeName, setDataByTypeName] = useState({});
  const [failedTypeNames, setFailedTypeNames] = useState([]);
  const [retryCount, setRetryCount] = useState(0);
  const requestedTypeNamesRef = useRef(new Set());
  const controllerRef = useRef(new AbortController());

  useEffect(() => () => controllerRef.current.abort(), []);

  const openTypeNames = typeNames.filter(typeName => accessibilityZoneCategories.some(
    category => category.typeNames.includes(typeName) && openLists[category.key],
  ));

  useEffect(() => {
    openTypeNames
      .filter(typeName => !requestedTypeNamesRef.current.has(typeName))
      .forEach(async typeName => {
        requestedTypeNamesRef.current.add(typeName);
        setFailedTypeNames(prevState => prevState.filter(failed => failed !== typeName));
        try {
          const data = await fetchMobilityDataWithoutGeometry(
            { type_name: typeName, only: listFields, page_size: listPageSize },
            controllerRef.current.signal,
          );
          setDataByTypeName(prevState => ({ ...prevState, [typeName]: data }));
        } catch (err) {
          if (err.name === 'AbortError') {
            return;
          }
          requestedTypeNamesRef.current.delete(typeName);
          setFailedTypeNames(prevState => [...new Set([...prevState, typeName])]);
          console.warn(err.message);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openTypeNames.join(','), retryCount]);


  const accessibilityZoneErrors = accessibilityZoneCategories.reduce((acc, category) => {
    acc[category.key] = category.typeNames.some(typeName => failedTypeNames.includes(typeName));
    return acc;
  }, {});

  const retryAccessibilityZoneFetch = () => setRetryCount(count => count + 1);

  const accessibilityZoneGroups = useMemo(() => accessibilityZoneCategories.reduce((acc, category) => {
    const isLoaded = category.typeNames.every(typeName => dataByTypeName[typeName]);
    acc[category.key] = isLoaded
      ? groupAccessibilityZones(category.typeNames.flatMap(typeName => dataByTypeName[typeName]), category)
      : [];
    return acc;
  }, {}), [dataByTypeName]);

  return { accessibilityZoneGroups, accessibilityZoneErrors, retryAccessibilityZoneFetch };
};

export default useAccessibilityZoneFetch;
