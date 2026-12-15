/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useMap } from 'react-leaflet';
import { useSelector } from 'react-redux';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { useMapContentDescription } from '../../../context/MapContentDescriptionContext';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import { fetchBicycleRouteNames, fetchBicycleRoutesGeometry } from '../mobilityPlatformRequests/mobilityPlatformRequests';
import useLocaleText from '../../../utils/useLocaleText';
import { formatBicycleRouteLength, getBicycleRouteDescriptionId } from './bicycleRouteUtils';
import useAbortableFetch from '../utils/useAbortableFetch';
import {
  fitPolygonsToBounds, isDataValid, blueOptionsBase, whiteOptionsBase, blackOptionsBase, getLocalizedName,
} from '../utils/utils';

const BicycleRoutes = () => {
  const [bicycleRoutes, setBicycleRoutes] = useState([]);

  const { openMobilityPlatform, showBicycleRoutes, bicycleRouteName } = useMobilityPlatformContext();

  const { Polyline } = global.rL;

  const useContrast = useSelector(useAccessibleMap);

  const blueOptions = blueOptionsBase();
  const whiteOptions = whiteOptionsBase({ dashArray: !useContrast ? '10' : null });
  const blackOptions = blackOptionsBase({ dashArray: '2 10 10 10' });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    if (openMobilityPlatform) {
      fetchBicycleRoutesGeometry(setBicycleRoutes, signal);
    }
    return () => controller.abort();
  }, [openMobilityPlatform, setBicycleRoutes]);

  const getActiveRoutes = data => {
    if (data && data.length > 0) {
      return data.filter(item => item.bicycle_network_name === bicycleRouteName);
    }
    return [];
  };

  const activeBicycleRoute = getActiveRoutes(bicycleRoutes);
  const renderData = isDataValid(showBicycleRoutes, activeBicycleRoute);

  const intl = useIntl();
  const getLocaleText = useLocaleText();

  const { data: bicycleRouteNetworks } = useAbortableFetch(
    fetchBicycleRouteNames,
    !!(openMobilityPlatform && showBicycleRoutes),
  );

  const getRouteDescription = () => {
    const route = bicycleRouteNetworks.find(item => item.name_fi === bicycleRouteName);
    const name = route ? getLocalizedName(route, getLocaleText) : bicycleRouteName;
    const descriptionId = getBicycleRouteDescriptionId(bicycleRouteName);
    const details = [
      route?.length && intl.formatMessage(
        { id: 'mobilityPlatform.menu.bicycleRoutes.length' },
        { value: formatBicycleRouteLength(route.length) },
      ),
      descriptionId && intl.formatMessage({ id: descriptionId }),
    ];
    return {
      title: intl.formatMessage({ id: 'map.content.bicycleRoute' }, { name }),
      details: details.filter(Boolean).map(text => ({ text })),
    };
  };

  useMapContentDescription('bicycleRoute', renderData ? getRouteDescription() : null);

  const map = useMap();

  useEffect(() => {
    fitPolygonsToBounds(renderData, activeBicycleRoute, map);
  }, [showBicycleRoutes, bicycleRouteName, bicycleRoutes]);

  return (
    renderData
      ? activeBicycleRoute.map(item => (
        <React.Fragment key={item.id}>
          <Polyline
            weight={useContrast ? 10 : 8}
            pathOptions={useContrast ? whiteOptions : blueOptions}
            positions={item.geometry_coords}
          />
          <Polyline
            weight={useContrast ? 6 : 4}
            pathOptions={useContrast ? blackOptions : whiteOptions}
            positions={item.geometry_coords}
          />
        </React.Fragment>
      ))
      : null
  );
};

export default BicycleRoutes;
