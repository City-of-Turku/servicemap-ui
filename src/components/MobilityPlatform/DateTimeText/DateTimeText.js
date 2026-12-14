import React from 'react';
import PropTypes from 'prop-types';
import { format } from 'date-fns';
import { useIntl } from 'react-intl';

/**
 * Shows a date and time as "08.12 (14:30)". Screen readers hear it in the
 * locale's own format, e.g. "8.12. klo 14.30", instead of the brackets.
 */
const DateTimeText = ({ dateTimeText }) => {
  const intl = useIntl();
  const date = new Date(dateTimeText);
  // new Date(null) is 1.1.1970, so a missing value is checked separately from an invalid one
  if (!dateTimeText || Number.isNaN(date.getTime())) {
    return null;
  }
  const spokenText = intl.formatMessage(
    { id: 'mobilityPlatform.content.time.dateTime' },
    {
      date: intl.formatDate(date, { day: 'numeric', month: 'numeric' }),
      time: intl.formatTime(date, { hour: 'numeric', minute: '2-digit' }),
    },
  );
  return (
    <time dateTime={dateTimeText}>
      <span className="sr-only">{spokenText}</span>
      <span aria-hidden="true">{format(date, 'dd.MM (HH:mm)')}</span>
    </time>
  );
};

DateTimeText.propTypes = {
  dateTimeText: PropTypes.string,
};

DateTimeText.defaultProps = {
  dateTimeText: null,
};

export default DateTimeText;
