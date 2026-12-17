/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { useMap } from 'react-leaflet';
import { useSelector } from 'react-redux';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { useMapContentDescription } from '../../../context/MapContentDescriptionContext';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import useMobilityDataFetch from '../utils/useMobilityDataFetch';
import useAbortableFetch from '../utils/useAbortableFetch';
import useLocaleText, { useLocaleTextWithLang } from '../../../utils/useLocaleText';
import { fetchCultureRouteNames } from '../mobilityPlatformRequests/mobilityPlatformRequests';
import {
  isDataValid, blueOptionsBase, whiteOptionsBase, blackOptionsBase, getLocalizedName,
} from '../utils/utils';
import CultureRouteUnits from './components/CultureRouteUnits';
import {
  cultureRouteUnitOptions,
  getCultureRouteDescription,
  getCultureRouteUnits,
} from './cultureRouteUtils';

const CultureRoutes = () => {
  const optionsGeometry = {
    type_name: 'CultureRouteGeometry',
    page_size: 50,
  };
  const {
    openMobilityPlatform, showCultureRoutes, cultureRouteId, setCultureRouteUnitToShow,
  } = useMobilityPlatformContext();

  const { Polyline } = global.rL;

  const useContrast = useSelector(useAccessibleMap);

  const blueOptions = blueOptionsBase();
  const whiteOptions = whiteOptionsBase({ dashArray: !useContrast ? '1, 8' : null });
  const blackOptions = blackOptionsBase({ dashArray: '2 10 10 10' });

  const { data: cultureRoutesGeometry } = useMobilityDataFetch(optionsGeometry, openMobilityPlatform);
  const { data: cultureRouteUnits } = useMobilityDataFetch(cultureRouteUnitOptions, openMobilityPlatform);

  const filterRoutes = data => {
    if (data && data.length > 0) {
      return data.filter(item => item.mobile_unit_group.id === cultureRouteId);
    }
    return [];
  };

  const activeCultureRoute = filterRoutes(cultureRoutesGeometry);

  const swapCoords = inputData => {
    if (inputData && inputData.length > 0) {
      return inputData.map(item => [item[1], item[0]]);
    }
    return inputData;
  };

  const renderData = isDataValid(showCultureRoutes, activeCultureRoute);

  const intl = useIntl();
  const getLocaleText = useLocaleText();
  const getLocaleTextWithLang = useLocaleTextWithLang();

  const { data: cultureRouteGroups } = useAbortableFetch(
    fetchCultureRouteNames,
    !!(openMobilityPlatform && showCultureRoutes),
  );

  const route = cultureRouteGroups.find(item => item.id === cultureRouteId)
    ?? activeCultureRoute[0]?.mobile_unit_group;
  const routeStops = getCultureRouteUnits(cultureRouteUnits, cultureRouteId);

  const getRouteDetails = () => {
    const description = getCultureRouteDescription(route, getLocaleTextWithLang);
    const stopsText = intl.formatMessage({ id: 'map.content.cultureRoute.stops' }, { count: routeStops.length });
    return [
      description.text?.trim() && { text: description.text.trim(), lang: description.lang },
      routeStops.length > 0 && { text: stopsText },
    ].filter(Boolean);
  };

  useMapContentDescription('cultureRoute', renderData && route ? {
    title: intl.formatMessage({ id: 'map.content.cultureRoute' }, { name: getLocalizedName(route, getLocaleText) }),
    details: getRouteDetails(),
    items: routeStops.map(item => {
      const name = getLocalizedName(item, getLocaleText);
      return {
        id: item.id,
        text: name,
        actionLabel: intl.formatMessage({ id: 'mobilityPlatform.menu.cultureRoutes.showStop' }, { name }),
      };
    }),
    ordered: true,
  } : null, setCultureRouteUnitToShow);

  const map = useMap();

  useEffect(() => {
    if (renderData) {
      const bounds = [];
      activeCultureRoute.forEach(item => {
        bounds.push(swapCoords(item.geometry_coords));
      });
      map.fitBounds([bounds]);
    }
  }, [showCultureRoutes, cultureRouteId, cultureRoutesGeometry]);

  return (
    <>
      {renderData
        ? activeCultureRoute.map(item => (
          <div key={item.id}>
            <Polyline
              key={item.geometry}
              weight={useContrast ? 10 : 8}
              pathOptions={useContrast ? whiteOptions : blueOptions}
              positions={swapCoords(item.geometry_coords)}
            />
            <Polyline
              key={item.geometry_coords}
              weight={useContrast ? 6 : 4}
              pathOptions={useContrast ? blackOptions : whiteOptions}
              positions={swapCoords(item.geometry_coords)}
            />
          </div>
        ))
        : null}
      {renderData ? <CultureRouteUnits cultureRouteUnits={cultureRouteUnits} /> : null}
    </>
  );
};

export default CultureRoutes;
