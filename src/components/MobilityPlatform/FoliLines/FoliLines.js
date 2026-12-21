import React, { useEffect, useMemo } from 'react';
import { useMap } from 'react-leaflet';
import { useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import AccessibleMarker from '../../AccessibleMarker';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import {
  isDataValid, fitPolygonsToBounds, blueOptionsBase, whiteOptionsBase, blackOptionsBase,
} from '../utils/utils';
import { StyledPopupWrapper, StyledPopupInner } from '../styled/styled';
import FoliLinesContent from './components/FoliLinesContent';
import {
  contrastPatterns, formatLineName, getFirstRoutePerLine, getFoliLineList, getLabelPositions,
} from './utils/utils';
import {
  createMapLabelIcon, escapeHtml, forcedColorsNone, getLabelColors, useLabelIconCache,
} from '../utils/mapLabelIcon';

const createLabelIcon = lineNumber => {
  const { foreground, background } = getLabelColors();
  return createMapLabelIcon({
    className: 'foli-line-label',
    iconSize: [36, 24],
    style: `display: flex; align-items: center; justify-content: center;
      box-sizing: border-box; width: 100%; height: 100%; border: 2px solid ${foreground}; border-radius: 4px;
      background: ${background}; color: ${foreground}; font: bold 12px/1 sans-serif; white-space: nowrap;
      ${forcedColorsNone}`,
    content: escapeHtml(lineNumber),
  });
};

const FoliLines = () => {
  const { showFoliLines, foliLineSelections, foliLines } = useMobilityPlatformContext();

  const { Polyline, Popup } = global.rL;

  const intl = useIntl();

  const useContrast = useSelector(useAccessibleMap);

  const getCachedLabelIcon = useLabelIconCache(createLabelIcon);

  const whiteOptions = whiteOptionsBase();

  const lineNumbers = useMemo(() => getFoliLineList(foliLines).map(line => line.shortName), [foliLines]);

  const getContrastOptions = item => {
    const index = Math.max(lineNumbers.indexOf(item.extra.route_short_name), 0);
    return blackOptionsBase({ dashArray: contrastPatterns[index % contrastPatterns.length] });
  };

  const getLineOptions = item => {
    if (useContrast) {
      return getContrastOptions(item);
    }
    return item.extra.route_color ? { color: item.extra.route_color } : blueOptionsBase();
  };

  const filterLines = data => data.filter(item => foliLineSelections.includes(item.extra.route_short_name));

  const selectedLines = filterLines(foliLines);

  const renderData = isDataValid(showFoliLines, selectedLines);

  const getLabelIcon = lineNumber => getCachedLabelIcon(lineNumber, lineNumber);

  const getLineName = item => formatLineName(intl, item.extra.route_short_name, item.extra.route_long_name);

  const labelPositions = useMemo(() => getLabelPositions(foliLines), [foliLines]);

  const renderPopup = item => (
    <StyledPopupWrapper>
      <Popup>
        <StyledPopupInner>
          <FoliLinesContent item={item} />
        </StyledPopupInner>
      </Popup>
    </StyledPopupWrapper>
  );

  const map = useMap();

  // Fit the map only when the lines are shown, not every time a single line is selected.
  useEffect(() => {
    fitPolygonsToBounds(renderData, selectedLines, map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderData]);

  return (
    renderData ? (
      <>
        {selectedLines.map(item => (
          <Polyline
            key={`outline-${item.id}`}
            weight={useContrast ? 10 : 8}
            pathOptions={whiteOptions}
            positions={item.geometry_coords}
          />
        ))}
        {selectedLines.map(item => (
          <Polyline
            key={item.id}
            weight={useContrast ? 6 : 5}
            pathOptions={getLineOptions(item)}
            positions={item.geometry_coords}
          >
            {renderPopup(item)}
          </Polyline>
        ))}
        {getFirstRoutePerLine(selectedLines).filter(item => labelPositions[item.extra.route_short_name]).map(item => (
          <AccessibleMarker
            key={`label-${item.extra.route_short_name}`}
            typeId="mobilityPlatform.marker.foliLine"
            name={getLineName(item)}
            icon={getLabelIcon(item.extra.route_short_name)}
            position={labelPositions[item.extra.route_short_name]}
          >
            {renderPopup(item)}
          </AccessibleMarker>
        ))}
      </>
    ) : null
  );
};

export default FoliLines;
