import { Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';
import styled from '@emotion/styled';
import useLocaleText from '../../../../utils/useLocaleText';
import { getCultureRouteDescription } from '../../../../components/MobilityPlatform/CultureRoutes/cultureRouteUtils';

const Description = ({ route }) => {
  const getLocaleText = useLocaleText();

  return (
    <StyledParagraph>
      <Typography
        component="p"
        variant="body2"
      >
        {getCultureRouteDescription(route, getLocaleText)}
      </Typography>
    </StyledParagraph>
  );
};

const StyledParagraph = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(1.5),
  width: '85%',
}));

Description.propTypes = {
  route: PropTypes.shape({
    description: PropTypes.string,
    description_en: PropTypes.string,
    description_sv: PropTypes.string,
  }),
};

Description.defaultProps = {
  route: {},
};

export default Description;
