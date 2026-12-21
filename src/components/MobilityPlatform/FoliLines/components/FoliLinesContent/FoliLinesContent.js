import React from 'react';
import { PropTypes } from 'prop-types';
import { Typography } from '@mui/material';
import { useIntl } from 'react-intl';
import { StyledContainer, StyledHeaderContainer, StyledTextContainer } from '../../../styled/styled';

const FoliLinesContent = ({ item }) => {
  const intl = useIntl();

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h3">
          {intl.formatMessage(
            {
              id: 'mobilityPlatform.content.foliLines.line',
            },
            { line: item.extra.route_short_name },
          )}
        </Typography>
      </StyledHeaderContainer>
      <div>
        <StyledTextContainer>
          <Typography>{item.extra.route_long_name}</Typography>
        </StyledTextContainer>
      </div>
    </StyledContainer>
  );
};

FoliLinesContent.propTypes = {
  item: PropTypes.shape({
    extra: PropTypes.shape({
      route_short_name: PropTypes.string,
      route_long_name: PropTypes.string,
    }),
  }).isRequired,
};

export default FoliLinesContent;
