import React from 'react';
import AccessibilityZoneAreaContent from '../index';
import { getRenderWithProviders } from '../../../../../../../jestUtils';

const group = { id: 'busStops-Asema (Kaarina)', name: 'Asema (Kaarina)' };
const item = { id: '1', name_fi: 'Asema', extra: { kulkumuoto: 'Kävely 4,6 km/h', minuutit: 10 } };

describe('<AccessibilityZoneAreaContent />', () => {
  it('names the site by the group and uses the translated mode of transport', () => {
    const renderWithProviders = getRenderWithProviders({ user: { locale: 'fi' } });
    const { getByText, queryByText } = renderWithProviders(<AccessibilityZoneAreaContent group={group} item={item} />);
    expect(getByText('Asema (Kaarina)')).toBeInTheDocument();
    expect(getByText('Kävely (4,6 km/h): 10 min')).toBeInTheDocument();
    expect(queryByText(/Kävely 4,6 km\/h/)).not.toBeInTheDocument();
  });
});
