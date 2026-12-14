import { ButtonBase, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import PropTypes from 'prop-types';
import React, { useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';
import { useMap } from 'react-leaflet';
import { useSelector } from 'react-redux';
import styled from '@emotion/styled';
import routeUnitIcon from 'servicemap-ui-turku/assets/icons/icons-icon_culture_route.svg';
import routeUnitIconBw from 'servicemap-ui-turku/assets/icons/contrast/icons-icon_culture_route-bw.svg';
import { useMobilityPlatformContext } from '../../../../../context/MobilityPlatformContext';
import { useAccessibleMap } from '../../../../../redux/selectors/settings';
import { createIcon } from '../../../utils/utils';
import { getCultureRouteUnits } from '../../cultureRouteUtils';
import useLocaleText from '../../../../../utils/useLocaleText';
import AccessibleMarker from '../../../../AccessibleMarker';

const CultureRouteUnits = ({ cultureRouteUnits }) => {
  const { cultureRouteId, cultureRouteUnitToShow, setCultureRouteUnitToShow } = useMobilityPlatformContext();
  const markerRefs = useRef({});

  const intl = useIntl();

  const locale = useSelector(state => state.user.locale);
  const getLocaleText = useLocaleText();
  const map = useMap();

  const { Popup } = global.rL;
  const { icon } = global.L;

  const useContrast = useSelector(useAccessibleMap);

  const customIcon = icon(createIcon(useContrast ? routeUnitIconBw : routeUnitIcon));

  const closePopup = () => {
    if (map) {
      map.closePopup();
    }
  };

  const activeCultureRouteUnits = getCultureRouteUnits(cultureRouteUnits, cultureRouteId);

  useEffect(() => {
    if (!cultureRouteUnitToShow) return;
    const marker = markerRefs.current[cultureRouteUnitToShow];
    if (!marker) {
      if (activeCultureRouteUnits.length > 0) setCultureRouteUnitToShow(null);
      return;
    }
    setCultureRouteUnitToShow(null);
    map.invalidateSize();
    marker.openPopup();
    marker.getElement()?.focus({ preventScroll: true });
  }, [cultureRouteUnitToShow, activeCultureRouteUnits.length, setCultureRouteUnitToShow, map]);

  /**
   * Returns description based on locale
   * Renders linebreaks as well
   * If description does not exists, return message
   * @param {string} descriptionFi
   * @param {string} descriptionEn
   * @param {string} descriptionSv
   */
  const renderDescription = (descriptionFi, descriptionEn, descriptionSv) => {
    const obj = { key: undefined, text: '' };
    if (descriptionFi && locale === 'fi') {
      obj.key = 'fi';
      obj.text = descriptionFi;
    } else if (descriptionEn && locale === 'en') {
      obj.key = 'en';
      obj.text = descriptionEn;
    } else if (descriptionSv && locale === 'sv') {
      obj.key = 'sv';
      obj.text = descriptionSv;
    }
    if (obj.key) {
      return obj.text.split('\n\n\n').map(paragraph => (
        <Typography key={Math.random()} variant="body2">
          {paragraph.split('\n').reduce((total, line) => [total, <br key={Math.random()} />, line])}
        </Typography>
      ));
    }
    return (
      <Typography variant="body2">
        {intl.formatMessage({ id: 'mobilityPlatform.content.description.notAvailable' })}
      </Typography>
    );
  };

  const getRouteUnitName = (name, nameEn, nameSv) => {
    const routeUnitName = {
      fi: name,
      en: nameEn,
      sv: nameSv,
    };
    return getLocaleText(routeUnitName);
  };

  /**
   * Default close button is set to false, because it would overlap with the scrollbar
   * It is easier to make a custom close button than to edit the default close button
   */

  return (activeCultureRouteUnits
          && activeCultureRouteUnits.length > 0 ? (
      activeCultureRouteUnits.map(item => (
        <AccessibleMarker
          key={item.id}
          ref={marker => {
            markerRefs.current[item.id] = marker;
          }}
          typeId="mobilityPlatform.marker.cultureRouteUnit"
          name={{ fi: item.name, sv: item.name_sv, en: item.name_en }}
          icon={customIcon}
          position={[item.geometry_coords.lat, item.geometry_coords.lon]}
        >
          <Popup closeButton={false} maxHeight={400} className="culture-route-unit-popup">
            <StyledContent>
              <StyledHeader>
                <Typography variant="subtitle1" component="h3">
                  {getRouteUnitName(item.name, item.name_en, item.name_sv)}
                </Typography>
                <StyledButton
                  aria-label={intl.formatMessage({ id: 'general.close' })}
                  onClick={() => closePopup()}
                >
                  <StyledCloseIcon />
                </StyledButton>
              </StyledHeader>
              <div>
                {renderDescription(
                  item.description,
                  item.description_en,
                  item.description_sv,
                )}
              </div>
            </StyledContent>
          </Popup>
        </AccessibleMarker>
      ))
    ) : null
  );
};

const StyledContent = styled.div(({ theme }) => ({
  padding: theme.spacing(1.5),
}));

const StyledHeader = styled.div(({ theme }) => ({
  width: '98%',
  marginBottom: theme.spacing(1),
  borderBottom: '1px solid rgba(0, 0, 0, 255)',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
}));

const StyledButton = styled(ButtonBase)(({ theme }) => ({
  padding: theme.spacing(1),
  '&:hover': {
    cursor: 'pointer',
    borderRadius: '5px',
    border: '1px solid rgba(0, 0, 0, 255)',
  },
}));

const StyledCloseIcon = styled(Close)(() => ({
  fontSize: '1.25rem',
  width: '1.25rem',
  height: '1.25rem',
  lineHeight: '1.4rem',
}));

CultureRouteUnits.propTypes = {
  cultureRouteUnits: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name_fi: PropTypes.string,
    name_en: PropTypes.string,
    name_sv: PropTypes.string,
    description: PropTypes.string,
    description_en: PropTypes.string,
    description_sv: PropTypes.string,
    geometry_coords: PropTypes.objectOf(PropTypes.number),
  })),
};

CultureRouteUnits.defaultProps = {
  cultureRouteUnits: [],
};

export default CultureRouteUnits;
