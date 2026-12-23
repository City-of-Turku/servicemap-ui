import { useRef } from 'react';

const escapeHtml = text => String(text)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const getLabelColors = useContrast => ({
  foreground: useContrast ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)',
  background: useContrast ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)',
});

const forcedColorsNone = 'forced-color-adjust: none;';

/**
 * Creates a divIcon of a label that is hidden from screen readers and keeps its colors in forced colors mode,
 * so the style must end with forcedColorsNone.
 * @param {Object} options
 * @param {string} options.className
 * @param {Array} options.iconSize
 * @param {string} options.style inline style of the label
 * @param {string} options.content html of the label, the text must be escaped
 * @returns {Object} Leaflet divIcon
 */
const createMapLabelIcon = ({
  className, iconSize, style, content,
}) => global.L.divIcon({
  className,
  iconSize,
  html: `<span aria-hidden="true" style="${style}">${content}</span>`,
});

/**
 * Caches the created icons, so that Leaflet does not recreate the labels on every render.
 * @param {Function} create creates an icon from the arguments given to getIcon
 * @returns {Function} getIcon(key, ...args) returns the icon of the key, created on the first call
 */
const useLabelIconCache = create => {
  const iconsRef = useRef(new Map());
  return (key, ...args) => {
    if (!iconsRef.current.has(key)) {
      iconsRef.current.set(key, create(...args));
    }
    return iconsRef.current.get(key);
  };
};

export {
  escapeHtml, getLabelColors, createMapLabelIcon, forcedColorsNone, useLabelIconCache,
};
