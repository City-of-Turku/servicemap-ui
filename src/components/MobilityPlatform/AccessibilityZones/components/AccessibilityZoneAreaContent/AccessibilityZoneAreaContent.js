import React from 'react';
import PropTypes from 'prop-types';
import { Typography } from '@mui/material';
import { useIntl } from 'react-intl';
import { StyledContainer, StyledHeaderContainer, StyledTextContainer } from '../../../styled/styled';
import { formatTransport, getAreaSpeed, getAreaTransport } from '../../utils/utils';

const AccessibilityZoneAreaContent = ({ group, item }) => {
  const intl = useIntl();
  const transport = getAreaTransport(item);

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h4">
          {group.name}
        </Typography>
      </StyledHeaderContainer>
      <StyledTextContainer>
        <Typography variant="subtitle2" component="p">
          {intl.formatMessage({ id: 'mobilityPlatform.content.accessibilityZones.title' })}
        </Typography>
      </StyledTextContainer>
      {transport ? (
        <StyledTextContainer>
          <Typography variant="body2" component="p">
            {intl.formatMessage(
              { id: 'mobilityPlatform.content.accessibilityZones.travelTimes' },
              { transport: formatTransport(intl, transport, getAreaSpeed(item)), value: item.extra?.minuutit },
            )}
          </Typography>
        </StyledTextContainer>
      ) : null}
    </StyledContainer>
  );
};

AccessibilityZoneAreaContent.propTypes = {
  group: PropTypes.shape({
    name: PropTypes.string,
  }).isRequired,
  item: PropTypes.shape({
    extra: PropTypes.shape({
      kulkumuoto: PropTypes.string,
      minuutit: PropTypes.number,
    }),
  }).isRequired,
};

export default AccessibilityZoneAreaContent;
