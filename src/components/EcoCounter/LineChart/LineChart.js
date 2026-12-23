import React, { useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import {
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { StyledSeriesChoices } from '../styled/styled';
import ChartDataTable from './ChartDataTable';
import SeriesSwatch from './SeriesSwatch';
import useChartPointHighlight from './useChartPointHighlight';
import {
  SERIES_KEYS,
  buildDatasets,
  chartOptions,
  getInitialVisibility,
} from './chartConfig';

// Chart.js is tree-shakeable, so the parts the line chart uses are registered here
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

let chartInstanceCount = 0;

const columnHeaderMessageIds = {
  hour: 'ecocounter.chart.table.columnHeader.hour',
  week: 'ecocounter.chart.table.columnHeader.week',
};

const LineChart = ({
  labels,
  channel1Data,
  channel2Data,
  channelTotalsData,
  labelChannel1,
  labelChannel2,
  labelChannelTotal,
  description,
  timeStep,
}) => {
  const intl = useIntl();
  const chartRef = useRef(null);
  const [visibleSeries, setVisibleSeries] = useState(getInitialVisibility);
  // Unique per chart so the series checkbox ids don't clash when several popups are open
  const [seriesInputName] = useState(() => {
    chartInstanceCount += 1;
    return `ecocounter-chart-series-${chartInstanceCount}`;
  });

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const datasets = useMemo(
    () =>
      buildDatasets(
        [
          { key: SERIES_KEYS.to, label: labelChannel1, data: channel1Data },
          { key: SERIES_KEYS.from, label: labelChannel2, data: channel2Data },
          {
            key: SERIES_KEYS.total,
            label: labelChannelTotal,
            data: channelTotalsData,
          },
        ],
        visibleSeries,
      ),
    [
      channel1Data,
      channel2Data,
      channelTotalsData,
      labelChannel1,
      labelChannel2,
      labelChannelTotal,
      visibleSeries,
    ],
  );

  const { activateChartPoint, clearChartPoint } = useChartPointHighlight(
    chartRef,
    datasets,
  );

  const data = useMemo(() => ({ labels, datasets }), [labels, datasets]);

  const tableDatasets = datasets.filter(
    (dataset) =>
      !dataset.hidden &&
      dataset.data.some((value) => typeof value === 'number'),
  );
  const hasTable = labels.length > 0 && tableDatasets.length > 0;

  const tableLabels = useMemo(() => {
    const messageId = columnHeaderMessageIds[timeStep];
    return messageId
      ? labels.map((label) => intl.formatMessage({ id: messageId }, { label }))
      : labels;
  }, [intl, labels, timeStep]);

  return (
    <div className="chart-container">
      <StyledSeriesChoices
        type="checkbox"
        name={seriesInputName}
        legend={intl.formatMessage({ id: 'ecocounter.chart.seriesGroup' })}
        options={datasets.map(({ key, label }) => ({ value: key, label }))}
        isSelected={(key) => visibleSeries[key]}
        onChange={toggleSeries}
        renderOption={({ value, label }) => (
          <span className="choice-face">
            <SeriesSwatch seriesKey={value} />
            <span className="series-label">{label}</span>
          </span>
        )}
      />
      {/* react-chartjs-2 renders the canvas with role="img"; aria-label gives it an accessible name */}
      <Line
        ref={chartRef}
        data={data}
        options={chartOptions}
        aria-label={intl.formatMessage(
          {
            id: hasTable
              ? 'ecocounter.chart.ariaLabel'
              : 'ecocounter.chart.ariaLabelNoTable',
          },
          { details: description },
        )}
      />
      {hasTable && (
        <ChartDataTable
          caption={intl.formatMessage(
            { id: 'ecocounter.chart.table.caption' },
            { details: description },
          )}
          labels={tableLabels}
          datasets={tableDatasets}
          onCellFocus={activateChartPoint}
          onCellBlur={clearChartPoint}
        />
      )}
    </div>
  );
};

LineChart.propTypes = {
  labels: PropTypes.arrayOf(PropTypes.any).isRequired,
  labelChannel1: PropTypes.string.isRequired,
  labelChannel2: PropTypes.string.isRequired,
  labelChannelTotal: PropTypes.string.isRequired,
  channel1Data: PropTypes.arrayOf(PropTypes.any).isRequired,
  channel2Data: PropTypes.arrayOf(PropTypes.any).isRequired,
  channelTotalsData: PropTypes.arrayOf(PropTypes.any).isRequired,
  /** What the chart shows, e.g. 'Teatteriranta, Pyöräily, kuukausittain 2025' */
  description: PropTypes.string.isRequired,
  /** Time step of the x-axis, used to describe the columns of the data table */
  timeStep: PropTypes.oneOf(['hour', 'day', 'week', 'month', 'year']),
};

LineChart.defaultProps = {
  timeStep: undefined,
};

export default LineChart;
