import React from 'react';
import { PropTypes } from 'prop-types';
import { StyledPopupWrapper, StyledPopupInner } from '../styled/styled';
import AccessiblePolygon from '../AccessiblePolygon';

/**
 * Area with a popup. The popup also opens from a keyboard accessible marker inside the area,
 * named with typeId and name, e.g. "Venesatama, Ruissalon venesatama".
 */
const PolygonComponent = ({
  item, useContrast, pathOptions, typeId, name, children,
}) => {
  const { Popup } = global.rL;

  return (
    <AccessiblePolygon
      key={item.id}
      typeId={typeId}
      name={name}
      pathOptions={pathOptions}
      positions={item.geometry_coords}
      eventHandlers={{
        mouseover: e => {
          e.target.setStyle({ fillOpacity: useContrast ? '0.6' : '0.2' });
        },
        mouseout: e => {
          e.target.setStyle({ fillOpacity: useContrast ? '0.3' : '0.2' });
        },
      }}
    >
      <StyledPopupWrapper>
        <Popup>
          <StyledPopupInner>{children}</StyledPopupInner>
        </Popup>
      </StyledPopupWrapper>
    </AccessiblePolygon>
  );
};

PolygonComponent.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.string,
    geometry_coords: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number))),
  }).isRequired,
  useContrast: PropTypes.bool,
  /** Translation id of the area type, used in the accessible name of the area's marker */
  typeId: PropTypes.string.isRequired,
  /** Area name used in the accessible name of the area's marker, as a string or a { fi, sv, en } object */
  name: PropTypes.oneOfType([PropTypes.string, PropTypes.objectOf(PropTypes.string)]),
  pathOptions: PropTypes.shape({
    color: PropTypes.string,
    weight: PropTypes.number,
  }).isRequired,
  children: PropTypes.node,
};

PolygonComponent.defaultProps = {
  useContrast: false,
  name: null,
  children: null,
};

export default PolygonComponent;
