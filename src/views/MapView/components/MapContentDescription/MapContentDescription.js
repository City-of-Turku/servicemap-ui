import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { createPortal } from 'react-dom';
import { useIntl } from 'react-intl';
import { useMap } from 'react-leaflet';
import {
  MapContentDescriptionProvider,
  useMapContentDescriptions,
  useMapContentItemSelect,
} from '../../../../context/MapContentDescriptionContext';
import { setOrRemoveAttributes } from '../../../../utils/mapPopup';

export const MAP_CONTENT_SUMMARY_ID = 'map-content-summary';

const isVectorLayerOrRenderer = layer => layer instanceof global.L.Path || layer instanceof global.L.Renderer;

/**
 * Leaflet draws all vector layers (preferCanvas) into a shared canvas that screen readers cannot read.
 * The canvas is named as a graphic that refers to the text description,
 * and hidden from screen readers while nothing is drawn into it.
 */
export const applyRendererAttributes = (map, { label, describedById }) => {
  let hasVectorLayers = false;
  const renderers = [];
  map.eachLayer(layer => {
    if (layer instanceof global.L.Path) hasVectorLayers = true;
    if (layer instanceof global.L.Renderer) renderers.push(layer);
  });

  renderers.forEach(renderer => {
    // Leaflet has no public getter for the renderer's <canvas> (or <svg>) element
    // eslint-disable-next-line no-underscore-dangle
    const element = renderer._container;
    if (!element) return;
    setOrRemoveAttributes(element, {
      role: hasVectorLayers ? 'img' : null,
      'aria-label': hasVectorLayers ? label : null,
      'aria-describedby': hasVectorLayers ? describedById : null,
      'aria-hidden': hasVectorLayers ? null : 'true',
    });
  });
};

const MapContentSummary = ({ container }) => {
  const intl = useIntl();
  const map = useMap();
  const entries = useMapContentDescriptions();
  const selectItem = useMapContentItemSelect();
  const summaryRef = useRef(null);
  const hasEntries = entries.length > 0;

  const label = intl.formatMessage({ id: hasEntries ? 'map.content.canvas.labelWithDescription' : 'map.content.canvas.label' });
  const describedById = hasEntries ? MAP_CONTENT_SUMMARY_ID : null;

  useEffect(() => {
    let frame = null;
    const update = () => {
      frame = null;
      applyRendererAttributes(map, { label, describedById });
    };
    // Many layers are added at once, so update once per frame
    const scheduleUpdate = ({ layer }) => {
      if (frame === null && isVectorLayerOrRenderer(layer)) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    map.on('layeradd layerremove', scheduleUpdate);
    return () => {
      map.off('layeradd layerremove', scheduleUpdate);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [map, label, describedById]);

  // The description is inside the map container: keep its button clicks from reaching the map,
  // where a click opens the address popup
  useEffect(() => {
    if (summaryRef.current) global.L.DomEvent.disableClickPropagation(summaryRef.current);
  }, [hasEntries]);

  if (!hasEntries) return null;

  const renderItem = (layerKey, item) => {
    if (!item.actionLabel) return item.text;
    // Visible buttons for the same actions are in the menu, so these are left out of the tab order:
    // a keyboard user would not see the focus in this visually hidden text.
    // Screen readers can still activate them while reading the description.
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={item.actionLabel}
        onClick={() => selectItem(layerKey, item.id)}
      >
        {item.text}
      </button>
    );
  };

  const renderItems = ({ layerKey, items, ordered }) => {
    if (!items?.length) return null;
    const List = ordered ? 'ol' : 'ul';
    return (
      <List>
        {items.map(item => <li key={item.id}>{renderItem(layerKey, item)}</li>)}
      </List>
    );
  };

  const summary = (
    <div className="sr-only" ref={summaryRef}>
      <h3>{intl.formatMessage({ id: 'map.content.heading' })}</h3>
      <p id={MAP_CONTENT_SUMMARY_ID}>
        {intl.formatMessage(
          { id: 'map.content.summary' },
          { items: entries.map(entry => entry.title).join('; ') },
        )}
      </p>
      {entries.map(entry => (
        <React.Fragment key={entry.key}>
          <h4>{entry.title}</h4>
          {entry.details?.map(({ text, lang }, index) => (
            // eslint-disable-next-line react/no-array-index-key
            <p key={index} lang={lang}>{text}</p>
          ))}
          {renderItems(entry)}
        </React.Fragment>
      ))}
    </div>
  );

  return container ? createPortal(summary, container) : summary;
};

MapContentSummary.propTypes = {
  container: PropTypes.instanceOf(global.Element),
};

MapContentSummary.defaultProps = {
  container: null,
};

/**
 * Provides the layers inside it a way to describe what they draw on the map,
 * and shows the descriptions in an accessible form.
 * The descriptions are rendered into the given container, e.g. one before the map, so that screen reader users
 * find them without first going through all the markers and controls of the map. Without a container they are
 * rendered after the map content.
 */
const MapContentDescription = ({ children, container }) => (
  <MapContentDescriptionProvider>
    {children}
    <MapContentSummary container={container} />
  </MapContentDescriptionProvider>
);

MapContentDescription.propTypes = {
  children: PropTypes.node,
  container: PropTypes.instanceOf(global.Element),
};

MapContentDescription.defaultProps = {
  children: null,
  container: null,
};

export default MapContentDescription;
