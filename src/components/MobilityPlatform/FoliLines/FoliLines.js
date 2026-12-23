import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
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

// Opacity of the other lines while one line is highlighted.
const dimmedOpacity = 0.35;

const FoliLines = () => {
  const {
    showFoliLines, foliLineSelections, setFoliLineSelections, foliLines, selectAllFoliLinesOnLoad,
    setSelectAllFoliLinesOnLoad,
  } = useMobilityPlatformContext();

  const { Polyline, Popup } = global.rL;

  const intl = useIntl();

  const useContrast = useSelector(useAccessibleMap);

  const getCachedLabelIcon = useLabelIconCache(createLabelIcon);

  // Line number of the line whose popup is open. The line is drawn on top of the other lines and highlighted,
  // so that it can be followed where several lines use the same streets.
  const [highlightedLine, setHighlightedLine] = useState(null);

  // Leaflet layers of the lines by route id, used to bring the highlighted line to the front.
  const layersRef = useRef(new Map());

  const whiteOptions = whiteOptionsBase();

  const lineNumbers = useMemo(() => getFoliLineList(foliLines).map(line => line.shortName), [foliLines]);

  // The lines are selected here and not in the settings view, because the view can be left before the lines are loaded.
  useEffect(() => {
    if (selectAllFoliLinesOnLoad && lineNumbers.length > 0) {
      setFoliLineSelections(lineNumbers);
      setSelectAllFoliLinesOnLoad(false);
    }
  }, [selectAllFoliLinesOnLoad, lineNumbers, setFoliLineSelections, setSelectAllFoliLinesOnLoad]);

  const getContrastOptions = item => {
    const index = Math.max(lineNumbers.indexOf(item.extra.route_short_name), 0);
    return blackOptionsBase({ dashArray: contrastPatterns[index % contrastPatterns.length] });
  };

  const getColorOptions = item => {
    if (useContrast) {
      return getContrastOptions(item);
    }
    return item.extra.route_color ? { color: item.extra.route_color } : blueOptionsBase();
  };

  const filterLines = data => data.filter(item => foliLineSelections.includes(item.extra.route_short_name));

  const selectedLines = filterLines(foliLines);

  const renderData = isDataValid(showFoliLines, selectedLines);

  const activeLine = renderData && foliLineSelections.includes(highlightedLine) ? highlightedLine : null;

  const isHighlighted = item => item.extra.route_short_name === activeLine;

  // The highlighted line is wider, the other lines are dimmed.
  const getHighlightOptions = (item, weight) => {
    if (!activeLine) {
      return { weight, opacity: 1 };
    }
    return isHighlighted(item) ? { weight: weight + 3, opacity: 1 } : { weight, opacity: dimmedOpacity };
  };

  const getOutlineOptions = item => ({ ...whiteOptions, ...getHighlightOptions(item, useContrast ? 10 : 8) });

  const getLineOptions = item => ({ ...getColorOptions(item), ...getHighlightOptions(item, useContrast ? 6 : 5) });

  // The popups of the routes and labels open by click and by keyboard, so the highlight follows the popup.
  const getPopupHandlers = lineNumber => ({
    popupopen: () => setHighlightedLine(lineNumber),
    popupclose: () => setHighlightedLine(current => (current === lineNumber ? null : current)),
  });

  const setLayerRef = (id, part) => layer => {
    const key = `${part}-${id}`;
    if (layer) {
      layersRef.current.set(key, layer);
    } else {
      layersRef.current.delete(key);
    }
  };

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

  // Draw the highlighted line on top of the other lines, the outline first so that it stays under the line.
  useEffect(() => {
    if (!activeLine) {
      return;
    }
    selectedLines.filter(isHighlighted).forEach(item => {
      layersRef.current.get(`outline-${item.id}`)?.bringToFront();
    });
    selectedLines.filter(isHighlighted).forEach(item => {
      layersRef.current.get(`line-${item.id}`)?.bringToFront();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLine, foliLineSelections]);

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
            ref={setLayerRef(item.id, 'outline')}
            pathOptions={getOutlineOptions(item)}
            positions={item.geometry_coords}
          />
        ))}
        {selectedLines.map(item => (
          <Polyline
            key={item.id}
            ref={setLayerRef(item.id, 'line')}
            eventHandlers={getPopupHandlers(item.extra.route_short_name)}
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
            eventHandlers={getPopupHandlers(item.extra.route_short_name)}
            zIndexOffset={isHighlighted(item) ? 1000 : 0}
          >
            {renderPopup(item)}
          </AccessibleMarker>
        ))}
      </>
    ) : null
  );
};

export default FoliLines;
