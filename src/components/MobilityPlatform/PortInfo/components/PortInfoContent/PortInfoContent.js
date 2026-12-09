import { Typography } from '@mui/material';
import PropTypes from 'prop-types';
import React from 'react';
import { useIntl } from 'react-intl';
import { StyledContainer, StyledHeaderContainer } from '../../../styled/styled';
import DateTimeText from '../../../DateTimeText';
import TimetableTable, { TimetableIcon } from '../../../TimetableTable';

/** Show incoming and departing ships of the selected port */
const PortInfoContent = ({ portItem, portCalls }) => {
  const intl = useIntl();

  // A ship is listed only in the tables it has a time for, e.g. a ship ending its voyage has no departure time.
  const renderPortCalls = (titleId, emptyId, timeField, timeColumnId) => (
    <TimetableTable
      title={intl.formatMessage({ id: titleId })}
      emptyText={intl.formatMessage({ id: emptyId })}
      icon={<TimetableIcon className="icon-icon-hsl-ferry" />}
      columns={[
        intl.formatMessage({ id: 'mobilityPlatform.content.timetable.vessel' }),
        intl.formatMessage({ id: timeColumnId }),
      ]}
      rows={portCalls
        .filter(item => item.portAreaDetails?.[0]?.[timeField])
        .map(item => ({
          key: item.portCallId,
          cells: [item.vesselName, <DateTimeText dateTimeText={item.portAreaDetails[0][timeField]} />],
        }))}
    />
  );

  return (
    <StyledContainer>
      <StyledHeaderContainer>
        <Typography variant="subtitle1" component="h3">
          {portItem?.properties?.portAreaName}
        </Typography>
      </StyledHeaderContainer>
      <>
        {renderPortCalls(
          'mobilityPlatform.content.portInfo.arrivals',
          'mobilityPlatform.content.portInfo.arrivals.empty',
          'eta',
          'mobilityPlatform.content.time.estimatedArrival',
        )}
        {renderPortCalls(
          'mobilityPlatform.content.portInfo.departing',
          'mobilityPlatform.content.portInfo.departing.empty',
          'etd',
          'mobilityPlatform.content.time.estimatedDeparture',
        )}
      </>
    </StyledContainer>
  );
};

PortInfoContent.propTypes = {
  portItem: PropTypes.shape({
    properties: PropTypes.shape({
      portAreaName: PropTypes.string,
    }),
  }),
  portCalls: PropTypes.arrayOf(PropTypes.shape({
    portCallId: PropTypes.number,
    portCallTimestamp: PropTypes.string,
    vesselName: PropTypes.string,
    portAreaDetails: PropTypes.arrayOf(PropTypes.shape({
      eta: PropTypes.string,
      etd: PropTypes.string,
    })),
  })),
};

PortInfoContent.defaultProps = {
  portItem: {},
  portCalls: [],
};

export default PortInfoContent;
