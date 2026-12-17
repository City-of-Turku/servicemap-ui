// Link.react.test.js
import React from 'react';
import { format } from 'date-fns';
import { getRenderWithProviders } from '../../../../../../../jestUtils';
import finnishTranslations from '../../../../../../i18n/fi';
import AirportFlightsContent from '../index';

// The component shows flights of the current local date, so test flights must not use a UTC date.
const localNow = () => format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");

const mockProps = {
  departees: [
    {
      sdt: '2024-04-26T11:00:00Z',
      fltnr: 'TST1',
      route_n_1: 'Stockholm',
    },
    {
      sdt: '2024-04-26T12:00:00Z',
      fltnr: 'TST2',
      route_n_1: 'Riga',
    },
    {
      sdt: '2024-04-26T17:00:00Z',
      fltnr: 'TST3',
      route_n_1: 'Rome',
    },
  ],
  arrvals: [
    {
      sdt: '2024-04-26T10:00:00Z',
      fltnr: 'TST1',
      route_n_1: 'Turku',
    },
    {
      sdt: '2024-04-26T15:00:00Z',
      fltnr: 'TST2',
      route_n_1: 'Turku',
    },
    {
      sdt: '2024-04-26T20:00:00Z',
      fltnr: 'TST3',
      route_n_1: 'Turku',
    },
  ],
};

const renderWithProviders = getRenderWithProviders({});

describe('<AirportFlightsContent />', () => {
  it('should match snapshot', () => {
    const { container } = renderWithProviders(<AirportFlightsContent {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text', () => {
    const { container } = renderWithProviders(<AirportFlightsContent {...mockProps} />);
    const p = container.querySelectorAll('p');
    const h3 = container.querySelector('h3');
    const h4 = container.querySelectorAll('h4');
    expect(h3.textContent).toContain(finnishTranslations['mobilityPlatform.content.airport.title']);
    expect(h4[0].textContent).toContain(finnishTranslations['mobilityPlatform.content.airport.departees']);
    expect(h4[1].textContent).toContain(finnishTranslations['mobilityPlatform.content.airport.arrivals']);
    expect(p[0]).toBeInTheDocument();
  });

  it('renders today\'s flights as a table with the flight number as row header', () => {
    const today = localNow();
    const props = { departees: [{ sdt: today, fltnr: 'TST1', route_n_1: 'Stockholm' }], arrivals: [] };
    const { getByRole } = renderWithProviders(<AirportFlightsContent {...props} />);
    const table = getByRole('table', {
      name: finnishTranslations['mobilityPlatform.content.airport.departees'],
    });
    expect(table).toBeInTheDocument();
    expect(getByRole('rowheader').textContent).toBe('TST1');
  });

  it('tells screen readers that the flight time is the scheduled departure', () => {
    const props = { departees: [{ sdt: localNow(), fltnr: 'TST1', route_n_1: 'Stockholm' }], arrivals: [] };
    const { getAllByRole, container } = renderWithProviders(<AirportFlightsContent {...props} />);
    const headers = getAllByRole('columnheader').map(header => header.textContent);
    expect(headers[2]).toBe(finnishTranslations['mobilityPlatform.content.time.scheduledDeparture']);
    expect(container.querySelector('time .sr-only').textContent).toMatch(/klo/);
  });

  it('has no destination column for arriving flights', () => {
    const props = { departees: [], arrivals: [{ sdt: localNow(), fltnr: 'TST2', route_n_1: 'Stockholm' }] };
    const { getByRole, getAllByRole } = renderWithProviders(<AirportFlightsContent {...props} />);
    expect(getByRole('table')).toBeInTheDocument();
    const headers = getAllByRole('columnheader').map(header => header.textContent);
    expect(headers).toEqual([
      finnishTranslations['mobilityPlatform.content.timetable.flight'],
      finnishTranslations['mobilityPlatform.content.time.scheduledArrival'],
    ]);
  });
});
