import { Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';
import { useIntl } from 'react-intl';
import styled from '@emotion/styled';

/**
   * Tell whether the routes are still loading, none were found, or one can be selected from the list
   * @property {Array} route
   * @property {boolean} isLoading
   * @return {JSX Element}
   */

const getMessageId = (route, isLoading) => {
  if (route.length > 0) return 'mobilityPlatform.menu.routes.info';
  if (isLoading) return 'mobilityPlatform.menu.routes.loading';
  return 'mobilityPlatform.menu.routes.emptyList';
};

const EmptyRouteList = ({ route, isLoading }) => {
  const intl = useIntl();

  if (route) {
    return (
      // Screen readers announce the end of loading, but not the list's instructions on every opening
      <StyledParagraph role={route.length > 0 ? undefined : 'status'}>
        <Typography
          component="p"
          variant="subtitle2"
        >
          {intl.formatMessage({ id: getMessageId(route, isLoading) })}
        </Typography>
      </StyledParagraph>
    );
  }
  return null;
};

const StyledParagraph = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(1.5),
}));

EmptyRouteList.propTypes = {
  route: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string,
  })),
  isLoading: PropTypes.bool,
};

EmptyRouteList.defaultProps = {
  route: [],
  isLoading: false,
};

export default EmptyRouteList;
