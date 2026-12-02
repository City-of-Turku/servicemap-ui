import React from 'react';
import MobilityToggleButton from '../index';
import { getRenderWithProviders } from '../../../../../../jestUtils';

const renderWithProviders = getRenderWithProviders({
  user: { locale: 'fi' },
});

describe('<MobilityToggleButton />', () => {
  it('names the switch with its visible text', () => {
    const { getByRole, getByText } = renderWithProviders(
      <MobilityToggleButton msgId="mobilityPlatform.menu.showEcoCounter" onChangeValue={() => {}} />,
    );
    expect(getByText('Laskentapisteet')).toBeInTheDocument();
    expect(getByRole('button', { name: 'Laskentapisteet', pressed: false })).toBeInTheDocument();
  });
});
