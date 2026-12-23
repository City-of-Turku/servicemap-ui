import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useMap } from 'react-leaflet';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import { useMapContentDescription } from '../../../context/MapContentDescriptionContext';
import useLocaleText, { useLocaleTextWithLang } from '../../../utils/useLocaleText';
import { formatTrailLength, getTrailInfo } from './trailUtils';
import {
  isDataValid, fitPolygonsToBounds, whiteOptionsBase, blackOptionsBase, getLocalizedName,
} from '../utils/utils';

/* Show selected trails on the map */

const TrailsComponent = ({
  selectedTrails, color, pattern, descriptionKey, titleId,
}) => {
  const { Polyline } = global.rL;

  const useContrast = useSelector(useAccessibleMap);

  const pathOptions = { color };
  const blackOptions = blackOptionsBase({ dashArray: pattern });
  const whiteOptions = whiteOptionsBase({ dashArray: !useContrast ? '4, 16' : null });
  const finalPathOptions = {
    first: useContrast ? whiteOptions : pathOptions,
    second: useContrast ? blackOptions : whiteOptions,
  };

  const showTrails = selectedTrails.length > 0;

  const renderData = isDataValid(showTrails, selectedTrails);

  const intl = useIntl();
  const getLocaleText = useLocaleText();
  const getLocaleTextWithLang = useLocaleTextWithLang();

  const getTrailName = item => getLocalizedName(item, getLocaleText).split(': ').pop();

  const getTrailDescription = item => {
    const lengthKm = item.extra?.length_km;
    const info = getTrailInfo(item, getLocaleTextWithLang);
    const details = [
      lengthKm != null && {
        text: intl.formatMessage(
          { id: 'mobilityPlatform.menu.markedTrails.length' },
          { value: formatTrailLength(lengthKm) },
        ),
      },
      info.text && info,
    ];
    return {
      title: intl.formatMessage({ id: titleId }, { name: getTrailName(item) }),
      details: details.filter(Boolean),
    };
  };

  useMapContentDescription(descriptionKey, renderData ? selectedTrails.map(getTrailDescription) : null);

  const map = useMap();

  useEffect(() => {
    if (renderData) {
      fitPolygonsToBounds(renderData, selectedTrails, map);
    }
  }, [renderData, selectedTrails, map]);

  const renderTrails = trailsData => (
    renderData && trailsData.map(item => (
      <React.Fragment key={item.id}>
        <Polyline weight={8} pathOptions={finalPathOptions.first} positions={item.geometry_coords} />
        <Polyline weight={4} pathOptions={finalPathOptions.second} positions={item.geometry_coords} />
      </React.Fragment>
    ))
  );

  return (
    renderTrails(selectedTrails)
  );
};

TrailsComponent.propTypes = {
  selectedTrails: PropTypes.arrayOf(PropTypes.any),
  color: PropTypes.string,
  pattern: PropTypes.string,
  /** Key of the trails in the map's text description */
  descriptionKey: PropTypes.string.isRequired,
  /** Translation id of the trail's heading in the map's text description, with a {name} argument */
  titleId: PropTypes.string.isRequired,
};

TrailsComponent.defaultProps = {
  selectedTrails: [],
  color: '',
  pattern: '',
};

export default TrailsComponent;
