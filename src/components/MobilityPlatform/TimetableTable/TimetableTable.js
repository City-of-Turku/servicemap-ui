import React from 'react';
import PropTypes from 'prop-types';
import styled from '@emotion/styled';
import { Typography } from '@mui/material';
import { unstable_useId as useId, visuallyHidden } from '@mui/utils';
import { StyledTextContainer } from '../styled/styled';

export const TIMETABLE_ICON_COLOR = '#072c73';

/** Icon font glyph (e.g. "icon-icon-hsl-train") shown before each row, hidden from screen readers. */
export const TimetableIcon = ({ className }) => <StyledIcon className={className} aria-hidden="true" />;

/**
 * Timetable section (trains, flights, ships): a heading and a table named by it,
 * or a message when there are no rows. The table lets screen readers tell rows
 * and columns apart. Column headers are visually hidden and the first cell of
 * each row is a row header (e.g. train name "IC 923").
 */
const TimetableTable = ({
  title, emptyText, icon, columns, rows,
}) => {
  // useId is undefined on the first render (React 17), so the id is added only once it exists
  const idPrefix = useId();
  const headingId = idPrefix ? `${idPrefix}-heading` : null;
  return (
    <div>
      <StyledTextContainer>
        <Typography id={headingId} variant="subtitle1" component="h4">
          {title}
        </Typography>
      </StyledTextContainer>
      {rows.length ? (
        <StyledTable aria-labelledby={headingId}>
          <thead>
            <tr>
              {columns.map(column => (
                <StyledHiddenHeader key={column} scope="col">
                  <span style={visuallyHidden}>{column}</span>
                </StyledHiddenHeader>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ key, cells: [rowHeader, ...rest] }) => (
              <tr key={key}>
                <StyledRowHeader scope="row">
                  <StyledRowHeaderContent>
                    {icon}
                    {rowHeader}
                  </StyledRowHeaderContent>
                </StyledRowHeader>
                {rest.map((cell, i) => (
                  <StyledCell key={columns[i + 1]}>{cell}</StyledCell>
                ))}
              </tr>
            ))}
          </tbody>
        </StyledTable>
      ) : (
        <StyledTextContainer>
          <Typography variant="body2" component="p">
            {emptyText}
          </Typography>
        </StyledTextContainer>
      )}
    </div>
  );
};

const StyledIcon = styled.span(() => ({
  fontSize: 20,
  width: '20px',
  height: '20px',
  lineHeight: '21px',
  marginLeft: '6px',
  marginRight: '4px',
  color: TIMETABLE_ICON_COLOR,
}));

const StyledTable = styled.table(({ theme }) => ({
  width: '93%',
  borderCollapse: 'collapse',
  marginTop: theme.spacing(0.5),
}));

const cellStyles = theme => ({
  ...theme.typography.body2,
  padding: `${theme.spacing(1)} ${theme.spacing(0.5)} ${theme.spacing(0.75)} 0`,
  textAlign: 'left',
  verticalAlign: 'middle',
});

const StyledHiddenHeader = styled.th(() => ({
  padding: 0,
  height: 0,
  lineHeight: 0,
}));

const StyledRowHeader = styled.th(({ theme }) => ({
  ...cellStyles(theme),
  fontWeight: 'normal',
}));

const StyledRowHeaderContent = styled.span(() => ({
  display: 'inline-flex',
  alignItems: 'center',
}));

const StyledCell = styled.td(({ theme }) => ({
  ...cellStyles(theme),
  '&:last-of-type': {
    textAlign: 'right',
    paddingRight: 0,
  },
}));

TimetableIcon.propTypes = {
  className: PropTypes.string.isRequired,
};

TimetableTable.propTypes = {
  title: PropTypes.string.isRequired,
  emptyText: PropTypes.string.isRequired,
  icon: PropTypes.node,
  columns: PropTypes.arrayOf(PropTypes.string).isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      cells: PropTypes.arrayOf(PropTypes.node).isRequired,
    }),
  ).isRequired,
};

TimetableTable.defaultProps = {
  icon: null,
};

export default TimetableTable;
