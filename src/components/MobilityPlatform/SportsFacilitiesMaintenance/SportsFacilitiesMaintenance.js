import PropTypes from 'prop-types';
import React, { useEffect, useState, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import iceTracksIcon from 'servicemap-ui-turku/assets/icons/icons-icon_ice.svg';
import iceTracksIconBw from 'servicemap-ui-turku/assets/icons/icons-icon_ice_bw.svg';
import iceTracksUnusableIcon from 'servicemap-ui-turku/assets/icons/icons-icon_ice_crossed.svg';
import iceTracksUnusableIconBw from 'servicemap-ui-turku/assets/icons/icons-icon_rink-not-in-use-bw.svg';
import skiIcon from 'servicemap-ui-turku/assets/icons/icons-icon-skier.svg';
import skiIconBw from 'servicemap-ui-turku/assets/icons/icons-icon_skier-bw.svg';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { fetchUnitMaintenanceData } from '../mobilityPlatformRequests/mobilityPlatformRequests';
import {
  StyledContainer, StyledHeaderContainer, StyledPopupWrapper, StyledTextContainer,
} from '../styled/styled';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import isClient from '../../../utils';
import { createIcon, whiteOptionsBase, blackOptionsBase } from '../utils/utils';
import {
  displayableConditionNote,
  getTranslatedUnitName,
  hasPopupDisplayValue,
  hideBrFromScreenReader,
  parseIceUnitDescription,
  parseSkiUnitDescription,
  sanitizeIceMaintenanceHtml,
} from './sportsFacilitiesDescription';
import AccessibleMarker from '../../AccessibleMarker';

function MaintenancePopupRow({ labelText, value }) {
  if (!hasPopupDisplayValue(value)) return null;
  return (
    <StyledTextContainer>
      <dl
        style={{
          margin: 0,
          marginBottom: 4,
          textAlign: 'left',
        }}
      >
        <div>
          <Typography
            component="dt"
            variant="body2"
            style={{ fontWeight: 600, margin: 0 }}
          >
            {labelText}
          </Typography>
          <Typography
            component="dd"
            variant="body2"
            style={{
              margin: 0,
              marginInlineStart: 0,
            }}
          >
            {value}
          </Typography>
        </div>
      </dl>
    </StyledTextContainer>
  );
}

function IceDescriptionSection({ title, rawHtml }) {
  const [headingId] = useState(
    () => `ice-maint-desc-${Math.random().toString(36).slice(2, 11)}`,
  );
  if (!hasPopupDisplayValue(rawHtml) || !isClient()) return null;
  const safe = hideBrFromScreenReader(sanitizeIceMaintenanceHtml(String(rawHtml)));
  if (!safe.trim()) return null;
  return (
    <StyledTextContainer>
      <section
        aria-labelledby={headingId}
        lang="fi"
        style={{ textAlign: 'left' }}
      >
        <Typography
          id={headingId}
          variant="body2"
          component="h4"
          style={{ fontWeight: 600, margin: '0 0 2px', fontSize: '0.875rem' }}
        >
          {title}
        </Typography>
        <Typography
          component="div"
          variant="body2"
          style={{
            wordBreak: 'break-word',
            borderLeft: '2px solid #333',
            paddingLeft: '8px',
          }}
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: safe }}
        />
      </section>
    </StyledTextContainer>
  );
}

MaintenancePopupRow.propTypes = {
  labelText: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.node]),
};

MaintenancePopupRow.defaultProps = {
  value: null,
};

IceDescriptionSection.propTypes = {
  title: PropTypes.string.isRequired,
  rawHtml: PropTypes.string,
};

IceDescriptionSection.defaultProps = {
  rawHtml: '',
};

function maintenanceConditionDisplayValue(maintenance, intl) {
  if (maintenance.condition === 'USABLE') {
    return intl.formatMessage({ id: 'mobilityPlatform.popup.conditioned.yes' });
  }
  if (maintenance.condition === 'FAIRLY_USABLE') {
    return intl.formatMessage({ id: 'mobilityPlatform.popup.conditioned.fairly' });
  }
  if (maintenance.condition === 'UNUSABLE') {
    return intl.formatMessage({ id: 'mobilityPlatform.popup.conditioned.no' });
  }
  return null;
}

function maintenanceDateDisplayValue(maintenance, intl) {
  if (!maintenance.maintained_at) return null;
  return new Date(maintenance.maintained_at).toLocaleString(intl.locale);
}

function SportsFacilityPopupFrame({ title, children }) {
  const [titleId] = useState(
    () => `sports-maint-popup-${Math.random().toString(36).slice(2, 11)}`,
  );
  return (
    <StyledContainer style={{ textAlign: 'left' }}>
      <section aria-labelledby={titleId}>
        <StyledHeaderContainer style={{ textAlign: 'left' }}>
          <Typography id={titleId} variant="subtitle1" component="h3">
            {title}
          </Typography>
        </StyledHeaderContainer>
        <div>{children}</div>
      </section>
    </StyledContainer>
  );
}

SportsFacilityPopupFrame.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};

SportsFacilityPopupFrame.defaultProps = {
  children: null,
};

function attentionDisplayValue(kind, code, intl) {
  const id = `mobilityPlatform.popup.attention.${kind}.${code}`;
  return code > 0 && intl.messages?.[id] ? intl.formatMessage({ id }) : null;
}

function SharedSportsMaintenancePopupRows({
  maintenance, intl, note, attentionKind, attention,
}) {
  return (
    <>
      <MaintenancePopupRow
        labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.conditioned' })}
        value={maintenanceConditionDisplayValue(maintenance, intl)}
      />
      <MaintenancePopupRow
        labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.skiTrail.maintainedAt' })}
        value={maintenanceDateDisplayValue(maintenance, intl)}
      />
      <MaintenancePopupRow
        labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.attention' })}
        value={attentionKind ? attentionDisplayValue(attentionKind, attention, intl) : null}
      />
      <MaintenancePopupRow
        labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.conditionNote' })}
        value={note}
      />
    </>
  );
}

SharedSportsMaintenancePopupRows.propTypes = {
  maintenance: PropTypes.shape({
    condition: PropTypes.string,
    maintained_at: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  intl: PropTypes.shape({
    formatMessage: PropTypes.func.isRequired,
    locale: PropTypes.string,
    messages: PropTypes.objectOf(PropTypes.string),
  }).isRequired,
  note: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  attentionKind: PropTypes.oneOf(['ice', 'ski']),
  attention: PropTypes.number,
};

SharedSportsMaintenancePopupRows.defaultProps = {
  note: null,
  attentionKind: null,
  attention: 0,
};

const SportsFacilitiesMaintenance = () => {
  const intl = useIntl();
  const {
    sportsMaintenancePeriod,
    showSkiTrails,
    showIceTracks,
    setIsActiveSportsMaintenance,
  } = useMobilityPlatformContext();

  const [allSkiTrailsData, setAllSkiTrailsData] = useState([]);
  const [iceTracksData, setIceTracksData] = useState([]);

  const { Polyline, Popup } = global.rL;
  const { icon } = global.L;

  const useContrast = useSelector(useAccessibleMap);

  const customIceIcon = icon(createIcon(useContrast ? iceTracksIconBw : iceTracksIcon));
  const customUnusableIceIcon = icon(createIcon(useContrast ? iceTracksUnusableIconBw : iceTracksUnusableIcon));
  const customSkiIcon = icon(createIcon(useContrast ? skiIconBw : skiIcon));

  const currentDate = new Date();

  // Fetch maintenance data
  useEffect(() => {
    const abortController = new AbortController();
    const { signal } = abortController;

    if (showSkiTrails) {
      fetchUnitMaintenanceData(
        {
          target: 'SKI_TRAIL',
          page_size: 1000,
        },
        setAllSkiTrailsData,
        signal,
      );
    } else {
      setAllSkiTrailsData([]);
    }

    if (showIceTracks) {
      fetchUnitMaintenanceData(
        {
          target: 'ICE_TRACK',
          page_size: 1000,
        },
        setIceTracksData,
        signal,
      );
    } else {
      setIceTracksData([]);
    }

    return () => {
      abortController.abort();
    };
  }, [showSkiTrails, showIceTracks]);

  // Shared utility: Extract geometries from maintenance data
  const extractGeometries = maintenanceData => {
    const geometryMap = new Map();

    maintenanceData.forEach(maintenance => {
      if (maintenance.geometries && Array.isArray(maintenance.geometries)) {
        maintenance.geometries.forEach(geom => {
          // Use geometry ID as key to avoid duplicates
          if (!geometryMap.has(geom.id)) {
            geometryMap.set(geom.id, {
              ...geom,
              unit_maintenance: maintenance.id,
              maintenance_data: maintenance,
            });
          }
        });
      }
    });

    return Array.from(geometryMap.values());
  };

  // Memoized geometries
  const iceTracksGeometries = useMemo(
    () => extractGeometries(iceTracksData),
    [iceTracksData],
  );

  const allSkiTrailsGeometries = useMemo(
    () => extractGeometries(allSkiTrailsData),
    [allSkiTrailsData],
  );

  const colorValues = {
    green: 'rgba(15, 115, 6, 255)',
    blue: 'rgba(7, 44, 115, 255)',
    purple: 'rgba(202, 15, 212, 255)',
    gray: 'rgba(128, 128, 128, 255)',
    orange: 'rgba(179, 87, 0, 255)',
  };

  const getIceTrackColor = condition => {
    switch (condition) {
      case 'USABLE':
        return colorValues.green;
      case 'FAIRLY_USABLE':
        return colorValues.orange;
      case 'UNUSABLE':
        return colorValues.purple;
      default:
        return colorValues.gray;
    }
  };

  // Filter ice tracks based on selected period
  const filteredIceTracksGeometries = useMemo(() => {
    if (!sportsMaintenancePeriod) {
      return iceTracksGeometries;
    }

    return iceTracksGeometries.filter(geom => {
      const maintenance = geom.maintenance_data;
      if (!maintenance) return false;

      if (sportsMaintenancePeriod === '1day' || sportsMaintenancePeriod === '3days') {
        return maintenance.condition === 'USABLE' || maintenance.condition === 'FAIRLY_USABLE';
      }
      if (sportsMaintenancePeriod === 'over3days') {
        return maintenance.condition === 'UNUSABLE';
      }

      return false;
    });
  }, [iceTracksGeometries, sportsMaintenancePeriod]);

  const getSkiTrailColor = lastMaintenance => {
    switch (lastMaintenance) {
      case '1day':
        return colorValues.green;
      case '3days':
        return colorValues.blue;
      case 'over3days':
        return colorValues.purple;
      default:
        return colorValues.gray;
    }
  };

  // Dash patterns per condition for accessibility (color + texture in both normal and contrast mode)
  const getSkiTrailDashArray = period => {
    switch (period) {
      case '1day':
        return ''; // solid line – maintained within 1 day
      case '3days':
        return '12, 8'; // dashed – maintained within 3 days
      case 'over3days':
        return '4, 4, 12, 4'; // dash-dot – over 3 days
      default:
        return '2, 6'; // dotted – unknown
    }
  };

  // Determine maintenance period category for a ski trail
  const getSkiTrailPeriod = maintainedAt => {
    if (!maintainedAt) return 'over3days';
    const maintainedDate = new Date(maintainedAt);
    const daysDiff = (currentDate - maintainedDate) / (1000 * 60 * 60 * 24);
    if (daysDiff <= 1) return '1day';
    if (daysDiff <= 3) return '3days';
    return 'over3days';
  };

  // Filter ski trails based on selected period
  const filteredSkiTrailsGeometries = useMemo(() => {
    if (!sportsMaintenancePeriod || sportsMaintenancePeriod === 'over3days') {
      return allSkiTrailsGeometries;
    }

    // Period selected: filter based on inclusive logic
    return allSkiTrailsGeometries.filter(geom => {
      const maintenance = geom.maintenance_data;
      if (!maintenance) return false;
      const period = getSkiTrailPeriod(maintenance.maintained_at);

      if (sportsMaintenancePeriod === '1day') {
        return period === '1day';
      } if (sportsMaintenancePeriod === '3days') {
        return period === '1day' || period === '3days';
      }

      return false;
    });
  }, [allSkiTrailsGeometries, getSkiTrailPeriod, sportsMaintenancePeriod]);

  useEffect(() => {
    const hasValidData = (showSkiTrails && filteredSkiTrailsGeometries.length > 0)
      || (showIceTracks && filteredIceTracksGeometries.length > 0);
    setIsActiveSportsMaintenance(hasValidData);
  }, [showSkiTrails, showIceTracks, filteredSkiTrailsGeometries, filteredIceTracksGeometries, setIsActiveSportsMaintenance]);

  const renderIceTrackPopup = maintenance => {
    const unit = maintenance.unit || {};
    const title = getTranslatedUnitName(unit, intl.locale)
      || intl.formatMessage({ id: 'mobilityPlatform.popup.iceTrack.title' });
    const parsed = parseIceUnitDescription(unit.description);
    const note = displayableConditionNote(parsed.condition_note);

    return (
      <SportsFacilityPopupFrame title={title}>
        <SharedSportsMaintenancePopupRows
          maintenance={maintenance}
          intl={intl}
          note={note}
          attentionKind="ice"
          attention={parsed.condition_attention}
        />
        <IceDescriptionSection
          title={intl.formatMessage({ id: 'mobilityPlatform.popup.iceTrack.description' })}
          rawHtml={parsed.description}
        />
      </SportsFacilityPopupFrame>
    );
  };

  const renderSkiTrailPopup = maintenance => {
    const unit = maintenance.unit || {};
    const title = getTranslatedUnitName(unit, intl.locale)
      || intl.formatMessage({ id: 'mobilityPlatform.popup.skiTrail.title' });
    const parsed = parseSkiUnitDescription(unit.description);
    const note = displayableConditionNote(parsed.condition_note);

    return (
      <SportsFacilityPopupFrame title={title}>
        <MaintenancePopupRow
          labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.skiTrail.length' })}
          value={hasPopupDisplayValue(parsed.length) ? parsed.length : null}
        />
        <MaintenancePopupRow
          labelText={intl.formatMessage({ id: 'mobilityPlatform.popup.skiTrail.lights' })}
          value={hasPopupDisplayValue(parsed.lights) ? parsed.lights : null}
        />
        <SharedSportsMaintenancePopupRows
          maintenance={maintenance}
          intl={intl}
          note={note}
          attentionKind="ski"
          attention={parsed.condition_attention}
        />
      </SportsFacilityPopupFrame>
    );
  };

  const renderGeometry = (geom, index, color, prefix, popupContent, lineOptions = {}) => {
    if (!geom.geometry) {
      console.warn(`Geometry ${geom.id} has no geometry data`);
      return null;
    }

    const geomType = geom.geometry.type;
    const markerTypeId = prefix === 'ice-track'
      ? 'mobilityPlatform.popup.iceTrack.title'
      : 'mobilityPlatform.popup.skiTrail.title';
    const markerName = getTranslatedUnitName(geom.maintenance_data?.unit, intl.locale);

    if (geomType === 'LineString' && geom.geometry.coordinates) {
      // GeoJSON coordinates are [lon, lat], Leaflet needs [lat, lon]
      const coords = geom.geometry.coordinates.map(coord => [coord[1], coord[0]]);
      const { dashArray, useContrast } = lineOptions;

      const basePathOptions = {
        weight: 4,
        opacity: 0.8,
        ...(dashArray ? { dashArray } : {}),
      };

      const popupContentWrapper = (
        <StyledPopupWrapper>
          <AccessibleMarker
            key={`${prefix}-marker-${geom.id}-${index}`}
            typeId={markerTypeId}
            name={markerName}
            icon={customSkiIcon}
            position={coords[0]}
          >
            <Popup className="popup-w350">
              {popupContent}
            </Popup>
          </AccessibleMarker>
          <Popup className="popup-w350">
            {popupContent}
          </Popup>
        </StyledPopupWrapper>
      );

      if (useContrast && dashArray !== undefined) {
        // Contrast mode: white base + black line with same dash pattern (accessible without color)
        return (
          <React.Fragment key={`${prefix}-${geom.id}-${index}`}>
            <Polyline
              pathOptions={whiteOptionsBase()}
              weight={8}
              positions={coords}
            />
            <Polyline
              pathOptions={blackOptionsBase({ dashArray: dashArray || undefined, opacity: 0.9 })}
              weight={4}
              positions={coords}
            >
              {popupContentWrapper}
            </Polyline>
          </React.Fragment>
        );
      }

      return (
        <Polyline
          key={`${prefix}-${geom.id}-${index}`}
          pathOptions={{ color, ...basePathOptions }}
          positions={coords}
        >
          {popupContentWrapper}
        </Polyline>
      );
    }
    if (geomType === 'Point' && geom.geometry.coordinates) {
      const [lon, lat] = geom.geometry.coordinates;
      return (
        <AccessibleMarker
          key={`${prefix}-marker-${geom.id}-${index}`}
          typeId={markerTypeId}
          name={markerName}
          icon={geom?.maintenance_data?.condition === 'UNUSABLE' ? customUnusableIceIcon : customIceIcon}
          position={[lat, lon]}
        >
          <StyledPopupWrapper>
            <Popup className="popup-w350">
              {popupContent}
            </Popup>
          </StyledPopupWrapper>
        </AccessibleMarker>
      );
    }

    return null;
  };

  const renderIceTracks = () => {
    if (!showIceTracks || filteredIceTracksGeometries.length === 0) {
      return null;
    }

    return filteredIceTracksGeometries.map((geom, index) => {
      const maintenance = geom.maintenance_data;
      if (!maintenance) return null;

      const color = getIceTrackColor(maintenance.condition);
      return renderGeometry(geom, index, color, 'ice-track', renderIceTrackPopup(maintenance));
    }).filter(Boolean);
  };

  const renderSkiTrails = () => {
    if (!showSkiTrails || filteredSkiTrailsGeometries.length === 0) {
      return null;
    }

    return filteredSkiTrailsGeometries.map((geom, index) => {
      const maintenance = geom.maintenance_data;
      if (!maintenance) return null;

      const period = getSkiTrailPeriod(maintenance.maintained_at);
      const color = getSkiTrailColor(period);
      const dashArray = getSkiTrailDashArray(period);

      return renderGeometry(geom, index, color, 'ski-trail', renderSkiTrailPopup(maintenance), {
        dashArray,
        useContrast,
      });
    }).filter(Boolean);
  };

  if (!showSkiTrails && !showIceTracks) {
    return null;
  }

  return (
    <>
      {renderIceTracks()}
      {renderSkiTrails()}
    </>
  );
};

export {
  IceDescriptionSection,
  MaintenancePopupRow,
  SharedSportsMaintenancePopupRows,
  SportsFacilityPopupFrame,
};

export default SportsFacilitiesMaintenance;
