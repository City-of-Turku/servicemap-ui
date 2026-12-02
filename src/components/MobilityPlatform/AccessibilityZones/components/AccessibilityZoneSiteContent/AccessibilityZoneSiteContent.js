import React from 'react';
import PropTypes from 'prop-types';
import { Typography } from '@mui/material';
import { useIntl } from 'react-intl';
import { StyledContainer, StyledHeaderContainer, StyledTextContainer } from '../../../styled/styled';
import { formatTransport } from '../../utils/utils';

const AccessibilityZoneSiteContent = ({ marker }) => {
  const intl = useIntl();

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h4">
          {marker.name}
        </Typography>
      </StyledHeaderContainer>
      <StyledTextContainer>
        <Typography variant="subtitle2" component="p">
          {intl.formatMessage({ id: 'mobilityPlatform.content.accessibilityZones.title' })}
        </Typography>
      </StyledTextContainer>
      {marker.groups.map(group => (
        <React.Fragment key={group.id}>
          {marker.groups.length > 1 ? (
            <StyledTextContainer>
              <Typography variant="subtitle2" component="p">
                {group.name}
              </Typography>
            </StyledTextContainer>
          ) : null}
          {group.modes.map(mode => (
            <StyledTextContainer key={mode.transport}>
              <Typography variant="body2" component="p">
                {intl.formatMessage(
                  { id: 'mobilityPlatform.content.accessibilityZones.travelTimes' },
                  {
                    transport: formatTransport(intl, mode.transport, mode.speed),
                    value: mode.minutes.join(', '),
                  },
                )}
              </Typography>
            </StyledTextContainer>
          ))}
        </React.Fragment>
      ))}
      {marker.approximate ? (
        <StyledTextContainer>
          <Typography variant="body2" component="p">
            {intl.formatMessage({ id: 'mobilityPlatform.content.accessibilityZones.approximateLocation' })}
          </Typography>
        </StyledTextContainer>
      ) : null}
    </StyledContainer>
  );
};

AccessibilityZoneSiteContent.propTypes = {
  marker: PropTypes.shape({
    name: PropTypes.string,
    approximate: PropTypes.bool,
    groups: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string,
        name: PropTypes.string,
        modes: PropTypes.arrayOf(
          PropTypes.shape({
            transport: PropTypes.string,
            minutes: PropTypes.arrayOf(PropTypes.number),
            speed: PropTypes.string,
          }),
        ),
      }),
    ),
  }).isRequired,
};

export default AccessibilityZoneSiteContent;
