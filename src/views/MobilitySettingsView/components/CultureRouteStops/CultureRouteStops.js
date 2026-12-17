import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { ButtonBase, Typography } from '@mui/material';
import styled from '@emotion/styled';
import routeUnitIcon from 'servicemap-ui-turku/assets/icons/icons-icon_culture_route.svg';
import routeUnitIconBw from 'servicemap-ui-turku/assets/icons/contrast/icons-icon_culture_route-bw.svg';
import { useMobilityPlatformContext } from '../../../../context/MobilityPlatformContext';
import { useAccessibleMap } from '../../../../redux/selectors/settings';
import useMobilityDataFetch from '../../../../components/MobilityPlatform/utils/useMobilityDataFetch';
import { getLocalizedName } from '../../../../components/MobilityPlatform/utils/utils';
import {
  cultureRouteUnitOptions,
  getCultureRouteUnits,
} from '../../../../components/MobilityPlatform/CultureRoutes/cultureRouteUtils';
import useLocaleText from '../../../../utils/useLocaleText';
import useMobileStatus from '../../../../utils/isMobile';


const CultureRouteStops = ({ routeId }) => {
  const intl = useIntl();
  const getLocaleText = useLocaleText();
  const isMobile = useMobileStatus();
  const navigator = useSelector(state => state.navigator);
  const useContrast = useSelector(useAccessibleMap);
  const { setCultureRouteUnitToShow } = useMobilityPlatformContext();

  const { data } = useMobilityDataFetch(cultureRouteUnitOptions, true);
  const stops = getCultureRouteUnits(data, routeId);

  if (!stops.length) return null;

  const showStop = id => {
    // On mobile the map is hidden while the menu is shown
    if (isMobile && navigator) navigator.openMap();
    setCultureRouteUnitToShow(id);
  };

  const headingId = `culture-route-stops-${routeId}`;

  return (
    <StyledContainer>
      <Typography id={headingId} component="p" variant="subtitle2">
        {intl.formatMessage({ id: 'mobilityPlatform.menu.cultureRoutes.stops' }, { count: stops.length })}
      </Typography>
      <StyledList aria-labelledby={headingId}>
        {stops.map(item => {
          const name = getLocalizedName(item, getLocaleText);
          return (
            <li key={item.id}>
              <StyledButton
                aria-label={intl.formatMessage({ id: 'mobilityPlatform.menu.cultureRoutes.showStop' }, { name })}
                onClick={() => showStop(item.id)}
              >
                <StyledIcon src={useContrast ? routeUnitIconBw : routeUnitIcon} alt="" />
                <Typography component="span" variant="body2">{name}</Typography>
              </StyledButton>
            </li>
          );
        })}
      </StyledList>
    </StyledContainer>
  );
};

const StyledContainer = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(0, 1.5, 1.5),
  width: '85%',
}));

const StyledList = styled.ol(({ theme }) => ({
  margin: theme.spacing(1, 0, 0),
  paddingLeft: theme.spacing(3),
}));

const StyledButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(0.5),
  textAlign: 'left',
  textDecoration: 'underline',
  '&:hover': {
    textDecoration: 'none',
  },
  '&.Mui-focusVisible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: '2px',
  },
}));

const StyledIcon = styled.img(() => ({
  width: '1.5rem',
  height: '1.5rem',
  flexShrink: 0,
}));

CultureRouteStops.propTypes = {
  routeId: PropTypes.string.isRequired,
};

export default CultureRouteStops;
