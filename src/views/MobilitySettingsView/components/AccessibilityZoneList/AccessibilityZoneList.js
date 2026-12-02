import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import styled from '@emotion/styled';
import {
  Button, FormControlLabel, Checkbox, TextField, Typography,
} from '@mui/material';
import { isDataValid } from '../../../../components/MobilityPlatform/utils/utils';
import {
  formatTransport,
  getAccessibilityZoneLineStyle,
  getCategoryLegend,
} from '../../../../components/MobilityPlatform/AccessibilityZones/utils/utils';
import { useAccessibleMap } from '../../../../redux/selectors/settings';
import { StyledCheckboxItem } from '../styled/styled';
import Pagination from '../Pagination';

const staticLabelStyles = {
  position: 'static',
  transform: 'none',
  maxWidth: 'none',
  textAlign: 'left',
  whiteSpace: 'normal',
  marginBottom: 1,
};

const AccessibilityZoneList = ({
  openList, itemsPerPage, items, selections, setState, searchLabelId, loadError, onRetry, onRetryGeometry,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const intl = useIntl();
  const useContrast = useSelector(useAccessibleMap);

  const isListValid = isDataValid(openList, items);

  const normalizedSearchText = searchText.trim().toLowerCase();
  const filteredItems = normalizedSearchText
    ? items.filter(item => item.name.toLowerCase().includes(normalizedSearchText))
    : items;

  const handleSearchChange = event => {
    setSearchText(event.target.value);
    setCurrentPage(1);
  };

  const getSelection = id => selections.find(item => item.id === id);
  const isSelected = id => !!getSelection(id);

  const renderLoadError = item => {
    const isLoaded = item.areas?.every(area => area.geometry_coords);
    let msgId = null;
    if (item.geometryError || (isLoaded && !item.areas.length)) {
      msgId = 'mobilityPlatform.menu.accessibilityZones.loadError';
    } else if (item.missingAreas) {
      msgId = 'mobilityPlatform.menu.accessibilityZones.partialLoadError';
    }
    if (!msgId) {
      return null;
    }
    return (
      <StyledLoadError role="status">
        <Typography component="p" variant="body2">
          {intl.formatMessage({ id: msgId })}
        </Typography>
        {item.geometryError ? (
          <Button variant="outlined" size="small" onClick={() => onRetryGeometry(item.id)}>
            {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.retry' })}
          </Button>
        ) : null}
      </StyledLoadError>
    );
  };

  const renderLegendLine = ({
    color, weight, dashArray, swatch = false,
  }) => (
    <svg aria-hidden="true" width="40" height="10" viewBox="0 0 40 10">
      {swatch ? <rect width="40" height="10" rx="2" fill="rgb(0, 0, 0)" /> : null}
      <line
        x1="0"
        y1="5"
        x2="40"
        y2="5"
        stroke={color}
        strokeWidth={weight}
        strokeDasharray={dashArray ?? undefined}
      />
    </svg>
  );

  const renderLegend = () => {
    const legend = getCategoryLegend(items);
    return (
      <StyledLegend>
        <Typography component="p" variant="body2">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.legend' })}
        </Typography>
        <StyledLegendList role="list">
          {legend.minutes.map((minutes, ringIndex) => {
            const { color, weight } = getAccessibilityZoneLineStyle(ringIndex, 'cycling', useContrast);
            return (
              <StyledLegendItem key={minutes}>
                {renderLegendLine({ color, weight, swatch: useContrast })}
                <Typography component="span" variant="body2">
                  {intl.formatMessage(
                    { id: 'mobilityPlatform.menu.accessibilityZones.minutes' },
                    { value: minutes },
                  )}
                </Typography>
              </StyledLegendItem>
            );
          })}
        </StyledLegendList>
        <StyledLegendTitle component="p" variant="body2">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.transport' })}
        </StyledLegendTitle>
        <StyledLegendList role="list">
          {legend.modes.map(mode => (
            <StyledLegendItem key={mode.transport}>
              {renderLegendLine({
                color: 'currentColor',
                weight: 3,
                dashArray: getAccessibilityZoneLineStyle(0, mode.transport, useContrast).dashArray,
              })}
              <Typography component="span" variant="body2">
                {formatTransport(intl, mode.transport, mode.speed)}
              </Typography>
            </StyledLegendItem>
          ))}
        </StyledLegendList>
      </StyledLegend>
    );
  };

  const renderList = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedItems = filteredItems.slice(startIndex, endIndex);

    return paginatedItems.map(item => (
      <StyledCheckboxItem key={item.id}>
        <FormControlLabel
          control={(
            <Checkbox
              checked={isSelected(item.id)}
              aria-checked={isSelected(item.id)}
              onChange={() => setState(item)}
            />
          )}
          label={(
            <Typography variant="body2" aria-label={item.name}>
              {item.name}
            </Typography>
          )}
        />
        {isSelected(item.id) ? renderLoadError(getSelection(item.id)) : null}
      </StyledCheckboxItem>
    ));
  };

  if (openList && loadError) {
    return (
      <StyledListError role="status">
        <Typography component="p" variant="body2">
          {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.listLoadError' })}
        </Typography>
        <Button variant="outlined" size="small" onClick={onRetry}>
          {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.retry' })}
        </Button>
      </StyledListError>
    );
  }

  if (!isListValid) {
    return null;
  }

  return (
    <div>
      <StyledSearch>
        <TextField
          fullWidth
          size="small"
          type="search"
          label={intl.formatMessage({ id: searchLabelId })}
          InputLabelProps={{ shrink: true, sx: staticLabelStyles }}
          InputProps={{ notched: false }}
          value={searchText}
          onChange={handleSearchChange}
        />
      </StyledSearch>
      {filteredItems.length ? (
        <>
          <div>{renderList()}</div>
          <Pagination
            items={filteredItems}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </>
      ) : (
        <StyledNoResults role="status">
          <Typography component="p" variant="body2">
            {intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.noResults' })}
          </Typography>
        </StyledNoResults>
      )}
      {renderLegend()}
    </div>
  );
};

const StyledSearch = styled.div(({ theme }) => ({
  padding: theme.spacing(1, 2),
}));

const StyledNoResults = styled.div(({ theme }) => ({
  textAlign: 'left',
  padding: theme.spacing(0, 2, 1.5, 2),
}));

const StyledListError = styled.div(({ theme }) => ({
  textAlign: 'left',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1),
  padding: theme.spacing(1, 2, 1.5, 2),
}));

const StyledLoadError = styled.div(({ theme }) => ({
  textAlign: 'left',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: theme.spacing(1),
  paddingBottom: theme.spacing(1.5),
  marginLeft: theme.spacing(4),
}));

// Same frame as the info texts of the menu (InfoTextBox).
const StyledLegend = styled.div({
  textAlign: 'left',
  borderTop: '1px solid rgb(193, 193, 193)',
  padding: '1rem',
});

const StyledLegendTitle = styled(Typography)(({ theme }) => ({
  paddingTop: theme.spacing(1),
}));

const StyledLegendList = styled.ul(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: theme.spacing(0.5, 0, 0, 0),
}));

const StyledLegendItem = styled.li(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

AccessibilityZoneList.propTypes = {
  openList: PropTypes.bool,
  items: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    modes: PropTypes.arrayOf(PropTypes.shape({
      transport: PropTypes.string,
      minutes: PropTypes.arrayOf(PropTypes.number),
      speed: PropTypes.string,
    })),
    legendMinutes: PropTypes.arrayOf(PropTypes.number),
  })),
  itemsPerPage: PropTypes.number,
  selections: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
  })),
  setState: PropTypes.func.isRequired,
  searchLabelId: PropTypes.string.isRequired,
  loadError: PropTypes.bool,
  onRetry: PropTypes.func,
  onRetryGeometry: PropTypes.func,
};

AccessibilityZoneList.defaultProps = {
  openList: false,
  items: [],
  itemsPerPage: 10,
  selections: [],
  loadError: false,
  onRetry: () => {},
  onRetryGeometry: () => {},
};

export default AccessibilityZoneList;
