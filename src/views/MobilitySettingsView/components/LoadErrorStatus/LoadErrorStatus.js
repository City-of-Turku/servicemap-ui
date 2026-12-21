import React from 'react';
import PropTypes from 'prop-types';
import styled from '@emotion/styled';
import { Button, Typography } from '@mui/material';


const LoadErrorStatus = ({
  message, retryLabel, onRetry, className,
}) => (
  <StyledLoadErrorStatus role="status" className={className}>
    <Typography component="p" variant="body2">
      {message}
    </Typography>
    {onRetry ? (
      <Button variant="outlined" size="small" onClick={onRetry}>
        {retryLabel}
      </Button>
    ) : null}
  </StyledLoadErrorStatus>
);

const StyledLoadErrorStatus = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1),
}));

LoadErrorStatus.propTypes = {
  message: PropTypes.string.isRequired,
  retryLabel: PropTypes.string,
  onRetry: PropTypes.func,
  className: PropTypes.string,
};

LoadErrorStatus.defaultProps = {
  retryLabel: '',
  onRetry: null,
  className: undefined,
};

export default LoadErrorStatus;
