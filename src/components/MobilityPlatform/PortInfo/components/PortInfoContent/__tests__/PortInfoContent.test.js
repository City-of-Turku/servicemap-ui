// Link.react.test.js
import React from 'react';
import { getRenderWithProviders } from '../../../../../../../jestUtils';
import finnishTranslations from '../../../../../../i18n/fi';
import PortInfoContent from '../index';

const mockProps = {
  portItem: {
    properties: {
      portAreaName: 'Testisatama',
    },
  },

  portCalls: [
    {
      portCallId: 12340,
      portCallTimestamp: '2024-06-06T05:00:00z',
      vesselName: 'Testilaiva',
      portAreaDetails: [
        {
          eta: '2024-06-06T07:35:00',
          etd: '2024-06-06T08:55:00',
        },
      ],
    },
  ],
};

const renderWithProviders = getRenderWithProviders({});

describe('<PortInfoContent />', () => {
  it('does show text', () => {
    const { container } = renderWithProviders(<PortInfoContent {...mockProps} />);
    const th = container.querySelectorAll('tbody th');
    const h3 = container.querySelector('h3');
    const h4 = container.querySelectorAll('h4');
    expect(h3.textContent).toContain(mockProps.portItem.properties.portAreaName);
    expect(h4[0].textContent).toContain(finnishTranslations['mobilityPlatform.content.portInfo.arrivals']);
    expect(h4[1].textContent).toContain(finnishTranslations['mobilityPlatform.content.portInfo.departing']);
    expect(th[0].textContent).toContain(mockProps.portCalls[0].vesselName);
    expect(th[1].textContent).toContain(mockProps.portCalls[0].vesselName);
  });

  it('does show span elements', () => {
    const { container } = renderWithProviders(<PortInfoContent {...mockProps} />);
    const span = container.querySelectorAll('span');
    expect(span[0]).toBeInTheDocument();
    expect(span[1]).toBeInTheDocument();
  });

  it('hides ferry icons from screen readers', () => {
    const { container } = renderWithProviders(<PortInfoContent {...mockProps} />);
    const icons = container.querySelectorAll('.icon-icon-hsl-ferry');
    expect(icons).toHaveLength(2);
    icons.forEach(icon => expect(icon).toHaveAttribute('aria-hidden', 'true'));
  });

  it('renders port calls as tables with the vessel name as row header', () => {
    const { getAllByRole } = renderWithProviders(<PortInfoContent {...mockProps} />);
    expect(getAllByRole('table')).toHaveLength(2);
    getAllByRole('rowheader').forEach(header => expect(header.textContent).toBe(mockProps.portCalls[0].vesselName));
  });

  it('tells screen readers what the times are', () => {
    const { getAllByRole, container } = renderWithProviders(<PortInfoContent {...mockProps} />);
    const headers = getAllByRole('columnheader').map(header => header.textContent);
    expect(headers).toContain(finnishTranslations['mobilityPlatform.content.time.estimatedArrival']);
    expect(headers).toContain(finnishTranslations['mobilityPlatform.content.time.estimatedDeparture']);
    const spokenTimes = container.querySelectorAll('time .sr-only');
    expect(spokenTimes[0].textContent).toBe('6.6. klo 7.35');
  });

  it('tells when there are no ships', () => {
    const { getByText } = renderWithProviders(<PortInfoContent {...mockProps} portCalls={[]} />);
    expect(getByText(finnishTranslations['mobilityPlatform.content.portInfo.arrivals.empty'])).toBeInTheDocument();
    expect(getByText(finnishTranslations['mobilityPlatform.content.portInfo.departing.empty'])).toBeInTheDocument();
  });

  it('lists a ship only in the tables it has a time for', () => {
    const arrivingOnly = {
      ...mockProps.portCalls[0],
      portAreaDetails: [{ eta: '2024-06-06T07:35:00', etd: null }],
    };
    const { getAllByRole, getByText } = renderWithProviders(
      <PortInfoContent {...mockProps} portCalls={[arrivingOnly]} />,
    );
    expect(getAllByRole('table')).toHaveLength(1);
    expect(getByText(finnishTranslations['mobilityPlatform.content.portInfo.departing.empty'])).toBeInTheDocument();
  });
});
