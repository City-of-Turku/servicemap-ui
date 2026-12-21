import React from 'react';
import {
  Button, Checkbox, FormControlLabel, FormGroup, Typography,
} from '@mui/material';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import styled from '@emotion/styled';
import { formatLineName } from '../../../../components/MobilityPlatform/FoliLines/utils/utils';
import { StyledCheckboxContainer, StyledContainer } from '../styled/styled';
import LoadErrorStatus from '../LoadErrorStatus';

const FoliLineList = ({
  openFoliLineList, foliLineList, foliLineSelections, setState, selectAll, selectNone, isLoading, loadError, onRetry,
}) => {
  const intl = useIntl();

  const renderStatus = () => {
    if (loadError) {
      return (
        <StyledLoadError
          message={intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.loadError' })}
          retryLabel={intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.retry' })}
          onRetry={onRetry}
        />
      );
    }
    if (isLoading) {
      return (
        <StyledStatusText variant="body2" role="status">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.loading' })}
        </StyledStatusText>
      );
    }
    if (foliLineList.length === 0) {
      return (
        <StyledStatusText variant="body2" role="status">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.empty' })}
        </StyledStatusText>
      );
    }
    return (
      <StyledButtonContainer>
        <Button variant="text" size="small" onClick={selectAll}>
          {intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.selectAll' })}
        </Button>
        <Button variant="text" size="small" onClick={selectNone}>
          {intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.selectNone' })}
        </Button>
      </StyledButtonContainer>
    );
  };

  return (openFoliLineList ? (
    <>
      <StyledContainer>
        <Typography id="foli-line-list-label" variant="body2">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.foliLines.select' })}
        </Typography>
        {renderStatus()}
      </StyledContainer>
      <StyledFormGroup role="group" aria-labelledby="foli-line-list-label">
        {foliLineList.map(line => (
          <StyledCheckboxContainer key={line.shortName}>
            <FormControlLabel
              control={(
                <StyledCheckBox
                  checked={foliLineSelections.includes(line.shortName)}
                  onChange={() => setState(line.shortName)}
                />
              )}
              label={(
                <StyledLabel>
                  <StyledLineNumber lineColor={line.color} textColor={line.textColor} aria-hidden="true">
                    {line.shortName}
                  </StyledLineNumber>
                  <Typography variant="body2">
                    {formatLineName(intl, line.shortName, line.longName)}
                  </Typography>
                </StyledLabel>
              )}
            />
          </StyledCheckboxContainer>
        ))}
      </StyledFormGroup>
    </>
  ) : null);
};

const StyledButtonContainer = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
}));

const StyledStatusText = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(1),
  fontStyle: 'italic',
}));

const StyledLoadError = styled(LoadErrorStatus)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const StyledFormGroup = styled(FormGroup)(() => ({
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'left',
}));

const StyledCheckBox = styled(Checkbox)(({ theme }) => ({
  marginLeft: theme.spacing(4),
}));

const StyledLabel = styled.div(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

const StyledLineNumber = styled('span', {
  shouldForwardProp: prop => prop !== 'lineColor' && prop !== 'textColor',
})(({ lineColor, textColor }) => ({
  minWidth: '2.5rem',
  padding: '2px 4px',
  borderRadius: '3px',
  border: '1px solid #6f7276',
  backgroundColor: lineColor || '#ffffff',
  color: textColor || '#000000',
  fontWeight: 'bold',
  textAlign: 'center',
}));

FoliLineList.propTypes = {
  openFoliLineList: PropTypes.bool,
  foliLineList: PropTypes.arrayOf(PropTypes.shape({
    shortName: PropTypes.string,
    longName: PropTypes.string,
    color: PropTypes.string,
    textColor: PropTypes.string,
  })),
  foliLineSelections: PropTypes.arrayOf(PropTypes.string),
  setState: PropTypes.func.isRequired,
  selectAll: PropTypes.func.isRequired,
  selectNone: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  loadError: PropTypes.bool,
  onRetry: PropTypes.func,
};

FoliLineList.defaultProps = {
  openFoliLineList: false,
  foliLineList: [],
  foliLineSelections: [],
  isLoading: false,
  loadError: false,
  onRetry: () => {},
};

export default FoliLineList;
