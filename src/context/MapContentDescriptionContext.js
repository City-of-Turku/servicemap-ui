import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';

/**
 * Collects text descriptions of the content that map layers draw into the shared canvas,
 * so that it can be presented in an accessible form after the map.
 */
const MapContentDescriptionContext = createContext(null);
const MapContentDescriptionActionsContext = createContext(null);

const MapContentDescriptionProvider = ({ children }) => {
  const [entriesByKey, setEntriesByKey] = useState({});
  // Item handlers are kept outside of state: they change on every render of the layer
  const itemHandlers = useRef({});

  const setEntries = useCallback((key, entries) => {
    setEntriesByKey(current => ({ ...current, [key]: entries }));
  }, []);

  const removeEntries = useCallback(key => {
    setEntriesByKey(current => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const selectItem = useCallback((key, itemId) => itemHandlers.current[key]?.(itemId), []);

  const value = useMemo(() => ({
    entries: Object.entries(entriesByKey).flatMap(([key, entries]) => entries.map((entry, index) => ({
      ...entry,
      key: `${key}-${index}`,
      layerKey: key,
    }))),
  }), [entriesByKey]);

  // Layers only need these, and they never change, so registering a description
  // does not re-render the other layers
  const actions = useMemo(() => ({
    setEntries, removeEntries, itemHandlers, selectItem,
  }), [setEntries, removeEntries, selectItem]);

  return (
    <MapContentDescriptionActionsContext.Provider value={actions}>
      <MapContentDescriptionContext.Provider value={value}>
        {children}
      </MapContentDescriptionContext.Provider>
    </MapContentDescriptionActionsContext.Provider>
  );
};

MapContentDescriptionProvider.propTypes = {
  children: PropTypes.node,
};

MapContentDescriptionProvider.defaultProps = {
  children: null,
};

/** Returns the registered descriptions, or an empty list outside of the provider. */
const useMapContentDescriptions = () => useContext(MapContentDescriptionContext)?.entries ?? [];

/** Returns a function that activates an item of a description, e.g. opens a stop's popup. */
const useMapContentItemSelect = () => useContext(MapContentDescriptionActionsContext)?.selectItem ?? (() => {});

/**
 * Registers text descriptions of what a layer draws on the map, while the layer is shown.
 * Does nothing outside of the provider (e.g. in embedded or print views).
 *
 * An entry is { title, details?, items?, ordered? }:
 * - title: descriptive heading, e.g. "Kansanpuiston lenkki, luontopolku"
 * - details: paragraphs, as { text, lang? } (lang when the text is not in the UI language)
 * - items: list items, as { id, text, actionLabel? }. An item with actionLabel is shown as a button
 *   with that accessible name, and pressing it calls onItemSelect(item.id).
 * - ordered: whether the items are steps in order
 * @param {string} key unique key of the layer
 * @param {?(Object|Object[])} entries one or more entries, or null when the layer shows nothing
 * @param {function} [onItemSelect] called with the id of an item whose button is pressed
 */
const useMapContentDescription = (key, entries, onItemSelect) => {
  const {
    setEntries, removeEntries, itemHandlers,
  } = useContext(MapContentDescriptionActionsContext) ?? {};
  const entryList = [].concat(entries ?? []);
  // Entries are rebuilt on every render, so compare them by value
  const serializedEntries = entryList.length > 0 ? JSON.stringify(entryList) : null;

  useEffect(() => {
    if (!itemHandlers) return undefined;
    const handlers = itemHandlers.current;
    handlers[key] = onItemSelect;
    return () => {
      delete handlers[key];
    };
  }, [itemHandlers, key, onItemSelect]);

  useEffect(() => {
    if (!setEntries || !serializedEntries) return undefined;
    setEntries(key, JSON.parse(serializedEntries));
    return () => removeEntries(key);
  }, [setEntries, removeEntries, key, serializedEntries]);
};

export {
  MapContentDescriptionProvider,
  useMapContentDescription,
  useMapContentDescriptions,
  useMapContentItemSelect,
};
