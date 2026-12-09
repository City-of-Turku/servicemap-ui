import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import { Typography } from '@mui/material';
import { css } from '@emotion/css';
import { format } from 'date-fns';
import { ReactSVG } from 'react-svg';
import planeIcon from 'servicemap-ui-turku/assets/icons/icons-icon_airplane-square.svg';
import { StyledContainer, StyledHeaderContainer } from '../../../styled/styled';
import DateTimeText from '../../../DateTimeText';
import TimetableTable, { TIMETABLE_ICON_COLOR } from '../../../TimetableTable';

const AirportFlightsContent = ({ arrivals, departees }) => {
  const intl = useIntl();

  const iconClass = css({
    display: 'inline-flex',
    fill: TIMETABLE_ICON_COLOR,
    width: '18px',
    height: '18px',
    marginRight: '6px',
  });

  const currentDate = new Date();
  const formatDate = dateValue => format(new Date(dateValue), 'MM-dd');

  const filterArrivals = arrivals.filter(item => item.sdt.includes(formatDate(currentDate)));
  const filterDepartees = departees.filter(item => item.sdt.includes(formatDate(currentDate)));

  const getLocalizedCities = cityStr => {
    switch (cityStr) {
      case 'Stockholm':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.stockholm' });
      case 'Mariehamn':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.mariehamn' });
      case 'Riga':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.riga' });
      case 'Gdansk':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.gdansk' });
      case 'Rome':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.rome' });
      case 'Rhodos':
        return intl.formatMessage({ id: 'mobilityPlatform.content.airport.cities.rhodes' });
      default:
        return cityStr;
    }
  };

  const flightColumn = intl.formatMessage({ id: 'mobilityPlatform.content.timetable.flight' });

  const renderFlights = (flights, titleId, emptyId, columns, getCells) => (
    <TimetableTable
      title={intl.formatMessage({ id: titleId })}
      emptyText={intl.formatMessage({ id: emptyId })}
      icon={<ReactSVG src={planeIcon} className={iconClass} wrapper="span" aria-hidden="true" />}
      columns={columns}
      rows={flights.map(item => ({ key: `${item.fltnr}-${item.sdt}`, cells: getCells(item) }))}
    />
  );

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h3">
          {intl.formatMessage({ id: 'mobilityPlatform.content.airport.title' })}
        </Typography>
      </StyledHeaderContainer>
      {renderFlights(
        filterDepartees,
        'mobilityPlatform.content.airport.departees',
        'mobilityPlatform.content.airport.departees.empty',
        [
          flightColumn,
          intl.formatMessage({ id: 'mobilityPlatform.content.timetable.destination' }),
          intl.formatMessage({ id: 'mobilityPlatform.content.time.scheduledDeparture' }),
        ],
        item => [item.fltnr, getLocalizedCities(item.route_n_1), <DateTimeText dateTimeText={item.sdt} />],
      )}
      {/* No destination column for arriving flights, it would be Turku on every row */}
      {renderFlights(
        filterArrivals,
        'mobilityPlatform.content.airport.arrivals',
        'mobilityPlatform.content.airport.arrivals.empty',
        [flightColumn, intl.formatMessage({ id: 'mobilityPlatform.content.time.scheduledArrival' })],
        item => [item.fltnr, <DateTimeText dateTimeText={item.sdt} />],
      )}
    </StyledContainer>
  );
};

AirportFlightsContent.propTypes = {
  arrivals: PropTypes.arrayOf(PropTypes.shape({
    sdt: PropTypes.string,
    fltnr: PropTypes.string,
    route_n_1: PropTypes.string,
  })),
  departees: PropTypes.arrayOf(PropTypes.shape({
    sdt: PropTypes.string,
    fltnr: PropTypes.string,
    route_n_1: PropTypes.string,
  })),
};

AirportFlightsContent.defaultProps = {
  arrivals: [],
  departees: [],
};

export default AirportFlightsContent;
