import { Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';
import { useIntl } from 'react-intl';
import styled from '@emotion/styled';
import {
  formatBicycleRouteLength,
  getBicycleRouteDescriptionId,
} from '../../../../components/MobilityPlatform/BicycleRoutes/bicycleRouteUtils';

const RouteLength = ({ route }) => {
  const intl = useIntl();

  const descriptionId = getBicycleRouteDescriptionId(route.name_fi);

  return (
    <StyledContainer>
      <Typography component="p" variant="body2">
        {intl.formatMessage(
          { id: 'mobilityPlatform.menu.bicycleRoutes.length' },
          { value: formatBicycleRouteLength(route.length) },
        )}
      </Typography>
      {descriptionId ? (
        <StyledTypography component="p" variant="body2">
          {intl.formatMessage({ id: descriptionId })}
        </StyledTypography>
      ) : null}
    </StyledContainer>
  );
};

const StyledTypography = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const StyledContainer = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(1.5),
  width: '85%',
  marginLeft: theme.spacing(3),
}));

RouteLength.propTypes = {
  route: PropTypes.shape({
    name_fi: PropTypes.string,
    length: PropTypes.number,
  }),
};

RouteLength.defaultProps = {
  route: {},
};

export default RouteLength;
