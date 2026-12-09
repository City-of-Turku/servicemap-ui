// Link.react.test.js
import React from 'react';
import { within } from '@testing-library/react';
import { getRenderWithProviders } from '../../../../../../../jestUtils';
import finnishTranslations from '../../../../../../i18n/fi';
import { fetchRailwaysData } from '../../../../mobilityPlatformRequests/mobilityPlatformRequests';
import RailwayStationsContent from '../index';

jest.mock('../../../../mobilityPlatformRequests/mobilityPlatformRequests');

const mockTrains = [
  {
    trainType: 'IC',
    trainNumber: 923,
    timeTableRows: [
      {
        stationShortCode: 'KUT', type: 'DEPARTURE', trainStopping: true, commercialStop: true, scheduledTime: '2024-06-06T08:00:00.000Z',
      },
      {
        stationShortCode: 'HKI', type: 'ARRIVAL', trainStopping: true, commercialStop: true, scheduledTime: '2024-06-06T10:00:00.000Z',
      },
    ],
  },
];

const mockProps = {
  item: {
    stationName: 'Kupittaa',
    stationShortCode: 'KUT',
  },
  stationsData: [
    {
      stationName: 'Kupittaa',
      stationShortCode: 'KUT',
    },
    {
      stationName: 'Turku asema',
      stationShortCode: 'TKU',
    },
    {
      stationName: 'Turku Satama',
      stationShortCode: 'TUS',
    },
    {
      stationName: 'Helsinki asema',
      stationShortCode: 'HKI',
    },
    {
      stationName: 'Tampere asema',
      stationShortCode: 'TRE',
    },
  ],
};

const renderWithProviders = getRenderWithProviders({});

describe('<RailwayStationsContent />', () => {
  it('should match snapshot', () => {
    const { container } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text', () => {
    const { container } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const p = container.querySelectorAll('p');
    const h3 = container.querySelector('h3');
    const h4 = container.querySelectorAll('h4');
    expect(h3.textContent).toContain(mockProps.item.stationName);
    expect(h4[0].textContent).toContain(finnishTranslations['mobilityPlatform.content.departingTrains.title']);
    expect(h4[1].textContent).toContain(finnishTranslations['mobilityPlatform.content.arrivingTrains.title']);
    expect(p[0]).toBeInTheDocument();
    expect(p[1]).toBeInTheDocument();
  });

  it('renders trains as a table with the train name as row header', () => {
    fetchRailwaysData.mockImplementationOnce((query, setData) => setData(mockTrains));
    const { getByRole, getAllByRole } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const table = getByRole('table', {
      name: finnishTranslations['mobilityPlatform.content.departingTrains.title'],
    });
    expect(table).toBeInTheDocument();
    expect(getAllByRole('columnheader')).toHaveLength(3);
    expect(getByRole('rowheader').textContent).toBe('IC 923');
    expect(getAllByRole('cell')[0].textContent).toBe('Helsinki asema');
    expect(table.querySelector('.icon-icon-hsl-train')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows only passenger stop times in the time column', () => {
    const technicalRow = {
      stationShortCode: 'KUT', type: 'DEPARTURE', trainStopping: true, commercialStop: false, scheduledTime: '2024-06-06T07:55:00.000Z',
    };
    const trains = [{ ...mockTrains[0], timeTableRows: [technicalRow, ...mockTrains[0].timeTableRows] }];
    fetchRailwaysData.mockImplementationOnce((query, setData) => setData(trains));
    const { getAllByRole } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const timeCell = getAllByRole('cell')[1];
    expect(timeCell.textContent).not.toContain(',');
  });

  it('tells screen readers the estimated and scheduled time of a delayed train', () => {
    const delayedRow = {
      stationShortCode: 'KUT',
      type: 'DEPARTURE',
      trainStopping: true,
      commercialStop: true,
      scheduledTime: '2024-06-06T08:00:00',
      liveEstimateTime: '2024-06-06T08:07:00',
      differenceInMinutes: 7,
    };
    const trains = [{ ...mockTrains[0], timeTableRows: [delayedRow, mockTrains[0].timeTableRows[1]] }];
    fetchRailwaysData.mockImplementationOnce((query, setData) => setData(trains));
    const { getAllByRole } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const timeCell = getAllByRole('cell')[1];
    expect(timeCell.querySelector('.sr-only').textContent).toBe('arvioitu 8.07, aikataulun mukaan 8.00');
    expect(timeCell.querySelector('[aria-hidden="true"]').textContent).toBe('08:07 (08:00)');
    const departureTable = getAllByRole('table')[0];
    expect(within(departureTable).getAllByRole('columnheader')[2].textContent)
      .toBe(finnishTranslations['mobilityPlatform.content.timetable.departureTime']);
  });

  it('shows the destination of an arriving train', () => {
    const arrivingTrain = {
      trainType: 'IC',
      trainNumber: 1940,
      timeTableRows: [
        {
          stationShortCode: 'KUT', type: 'ARRIVAL', trainStopping: true, commercialStop: true, scheduledTime: '2024-06-06T10:00:00',
        },
        {
          stationShortCode: 'TKU', type: 'ARRIVAL', trainStopping: true, commercialStop: true, scheduledTime: '2024-06-06T10:05:00',
        },
      ],
    };
    fetchRailwaysData.mockImplementationOnce((query, setData) => setData([arrivingTrain]));
    const { getByRole } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const table = getByRole('table', {
      name: finnishTranslations['mobilityPlatform.content.arrivingTrains.title'],
    });
    const headers = within(table).getAllByRole('columnheader').map(header => header.textContent);
    expect(headers[1]).toBe(finnishTranslations['mobilityPlatform.content.timetable.destination']);
    expect(within(table).getAllByRole('cell')[0].textContent).toBe('Turku asema');
  });

  it('sorts trains by the passenger stop time that is shown', () => {
    const stop = (scheduledTime, commercialStop = true) => ({
      stationShortCode: 'KUT', type: 'DEPARTURE', trainStopping: true, commercialStop, scheduledTime,
    });
    const end = { ...stop('2024-06-06T12:00:00'), stationShortCode: 'HKI', type: 'ARRIVAL' };
    const trains = [
      { trainType: 'IC', trainNumber: 1, timeTableRows: [stop('2024-06-06T07:55:00', false), stop('2024-06-06T08:30:00'), end] },
      { trainType: 'IC', trainNumber: 2, timeTableRows: [stop('2024-06-06T08:10:00'), end] },
    ];
    fetchRailwaysData.mockImplementationOnce((query, setData) => setData(trains));
    const { getAllByRole } = renderWithProviders(<RailwayStationsContent {...mockProps} />);
    const departures = within(getAllByRole('table')[0]).getAllByRole('rowheader');
    expect(departures.map(header => header.textContent)).toEqual(['IC 2', 'IC 1']);
  });
});
