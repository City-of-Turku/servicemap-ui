import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Typography } from '@mui/material';
import { format } from 'date-fns';
import { useIntl } from 'react-intl';
import { fetchRailwaysData } from '../../../mobilityPlatformRequests/mobilityPlatformRequests';
import { optionsToParams } from '../../../utils/utils';
import { StyledContainer, StyledHeaderContainer } from '../../../styled/styled';
import TimetableTable, { TimetableIcon } from '../../../TimetableTable';

const RailwayStationsContent = ({ item, stationsData }) => {
  const [stationTrainsData, setStationTrainsData] = useState([]);

  const intl = useIntl();
  const formatDateTime = timeValue => format(new Date(timeValue), 'HH:mm');
  const isDelayed = elem => elem.liveEstimateTime && elem.differenceInMinutes > 1;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const options = {
      minutes_before_departure: 180,
      minutes_after_departure: 15,
      minutes_before_arrival: 180,
      minutes_after_arrival: 15,
      train_categories: 'Long-distance',
    };
    const endpoint = `live-trains/station/${item.stationShortCode}`;
    const params = optionsToParams(options);
    const query = `${endpoint}?${params}`;
    fetchRailwaysData(query, setStationTrainsData, signal);
    return () => controller.abort();
  }, [item.stationShortCode]);

  const isPassengerStop = (row, rowType) => row.stationShortCode === item.stationShortCode
    && row.type === rowType
    && row.trainStopping
    && row.commercialStop;

  // Sorted by the same time that is shown in the timetable
  const getShownTime = row => (isDelayed(row) ? row.liveEstimateTime : row.scheduledTime);

  const getTrains = rowType => stationTrainsData
    .filter(train => train.timeTableRows.some(row => isPassengerStop(row, rowType)))
    .sort((a, b) => {
      const aRow = a.timeTableRows.find(row => isPassengerStop(row, rowType));
      const bRow = b.timeTableRows.find(row => isPassengerStop(row, rowType));
      return new Date(getShownTime(aRow)) - new Date(getShownTime(bRow));
    });

  const findStation = (stationsArr, codeValue) => stationsArr.find(station => station.stationShortCode === codeValue);

  const getDestinationName = data => {
    const lastIdx = data.slice(-1)[0];
    const arrivalStation = findStation(stationsData, lastIdx.stationShortCode);
    return arrivalStation?.stationName;
  };

  const formatSpokenTime = timeValue => intl.formatTime(new Date(timeValue), { hour: 'numeric', minute: '2-digit' });

  const getSpokenTime = elem => {
    if (!isDelayed(elem)) {
      return formatSpokenTime(elem.scheduledTime);
    }
    const estimated = intl.formatMessage(
      { id: 'mobilityPlatform.content.time.estimated' },
      { time: formatSpokenTime(elem.liveEstimateTime) },
    );
    const scheduled = intl.formatMessage(
      { id: 'mobilityPlatform.content.time.scheduled' },
      { time: formatSpokenTime(elem.scheduledTime) },
    );
    return `${estimated}, ${scheduled}`;
  };

  const getTimeText = elem => (isDelayed(elem)
    ? `${formatDateTime(elem.liveEstimateTime)} (${formatDateTime(elem.scheduledTime)})`
    : `${formatDateTime(elem.scheduledTime)}`);

  const renderTimeValues = (train, rowType) => {
    const rows = train.timeTableRows.filter(row => isPassengerStop(row, rowType));
    return (
      <>
        <span className="sr-only">{rows.map(getSpokenTime).join(', ')}</span>
        <span aria-hidden="true">{rows.map(getTimeText).join(', ')}</span>
      </>
    );
  };

  const renderTrains = (rowType, titleId, emptyId, timeColumnId) => (
    <TimetableTable
      title={intl.formatMessage({ id: titleId })}
      emptyText={intl.formatMessage({ id: emptyId })}
      icon={<TimetableIcon className="icon-icon-hsl-train" />}
      columns={[
        intl.formatMessage({ id: 'mobilityPlatform.content.timetable.train' }),
        intl.formatMessage({ id: 'mobilityPlatform.content.timetable.destination' }),
        intl.formatMessage({ id: timeColumnId }),
      ]}
      rows={getTrains(rowType).map(train => ({
        key: train.trainNumber,
        cells: [
          `${train.trainType} ${train.trainNumber}`,
          getDestinationName(train.timeTableRows),
          renderTimeValues(train, rowType),
        ],
      }))}
    />
  );

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h3">
          {item?.stationName}
        </Typography>
      </StyledHeaderContainer>
      {renderTrains(
        'DEPARTURE',
        'mobilityPlatform.content.departingTrains.title',
        'mobilityPlatform.content.departingTrains.empty',
        'mobilityPlatform.content.timetable.departureTime',
      )}
      {renderTrains(
        'ARRIVAL',
        'mobilityPlatform.content.arrivingTrains.title',
        'mobilityPlatform.content.arrivingTrains.empty',
        'mobilityPlatform.content.timetable.arrivalTime',
      )}
    </StyledContainer>
  );
};

RailwayStationsContent.propTypes = {
  item: PropTypes.shape({
    stationShortCode: PropTypes.string,
    stationName: PropTypes.string,
  }),
  stationsData: PropTypes.arrayOf(
    PropTypes.shape({
      stationShortCode: PropTypes.string,
    }),
  ),
};

RailwayStationsContent.defaultProps = {
  item: {},
  stationsData: [],
};

export default RailwayStationsContent;
