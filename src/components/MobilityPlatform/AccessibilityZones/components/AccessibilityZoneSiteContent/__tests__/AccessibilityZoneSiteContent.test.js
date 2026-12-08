import React from 'react';
import AccessibilityZoneSiteContent from '../index';
import { getRenderWithProviders } from '../../../../../../../jestUtils';

const renderWithProviders = getRenderWithProviders({
  user: { locale: 'fi' },
});

const groups = [
  {
    id: 'schools-Moikoisten päiväkoti',
    modes: [
      { transport: 'walking', minutes: [5, 10, 15], speed: '4 km/h' },
      { transport: 'cycling', minutes: [5, 10], speed: '10 km/h' },
    ],
  },
];

describe('<AccessibilityZoneSiteContent />', () => {
  it('lists the travel times of each mode of transport', () => {
    const { getByText, queryByText } = renderWithProviders(
      <AccessibilityZoneSiteContent marker={{ name: 'Moikoisten päiväkoti', approximate: false, groups }} />,
    );
    expect(getByText('Moikoisten päiväkoti')).toBeInTheDocument();
    expect(getByText('Kävely (4 km/h): 5, 10, 15 min')).toBeInTheDocument();
    expect(getByText('Pyöräily (10 km/h): 5, 10 min')).toBeInTheDocument();
    expect(queryByText('Sijainti on arvioitu saavutettavuusalueen perusteella.')).not.toBeInTheDocument();
  });

  it('names each site when sites in the same place share a marker', () => {
    const sharedGroups = [
      { ...groups[0], name: 'Moikoisten päiväkoti' },
      {
        id: 'schools-Moikoisten koulu',
        name: 'Moikoisten koulu',
        modes: [{ transport: 'walking', minutes: [10], speed: '4 km/h' }],
      },
    ];
    const marker = { name: 'Moikoisten päiväkoti', groups: sharedGroups };
    const { container } = renderWithProviders(<AccessibilityZoneSiteContent marker={marker} />);
    // Each name comes before the travel times of its site.
    expect([...container.querySelectorAll('h3, p')].map(item => item.textContent)).toEqual([
      'Moikoisten päiväkoti',
      'Saavutettavuusalueet',
      'Moikoisten päiväkoti',
      'Kävely (4 km/h): 5, 10, 15 min',
      'Pyöräily (10 km/h): 5, 10 min',
      'Moikoisten koulu',
      'Kävely (4 km/h): 10 min',
    ]);
  });

  it('does not repeat the name when the marker has one site', () => {
    const group = { ...groups[0], name: 'Moikoisten päiväkoti' };
    const { getAllByText } = renderWithProviders(
      <AccessibilityZoneSiteContent marker={{ name: 'Moikoisten päiväkoti', groups: [group] }} />,
    );
    expect(getAllByText('Moikoisten päiväkoti')).toHaveLength(1);
  });

  it('tells when the location is approximate', () => {
    const { getByText } = renderWithProviders(
      <AccessibilityZoneSiteContent marker={{ name: 'Kauppatori', approximate: true, groups: [groups[0]] }} />,
    );
    expect(getByText('Sijainti on arvioitu saavutettavuusalueen perusteella.')).toBeInTheDocument();
  });
});
