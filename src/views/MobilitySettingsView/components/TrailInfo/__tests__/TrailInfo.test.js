// Link.react.test.js
import React from 'react';
import { screen } from '@testing-library/react';
import TrailInfo from '../index';
import { getRenderWithProviders } from '../../../../../../jestUtils';
import { initialState } from '../../../../../redux/reducers/user';

const mockProps = {
  item: {
    extra: {
      length_km: 5,
    },
  },
};

const renderWithProviders = getRenderWithProviders({ user: initialState });

describe('<TrailInfo />', () => {
  it('should match snapshot', () => {
    const { container } = renderWithProviders(<TrailInfo {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text correctly', () => {
    const { container } = renderWithProviders(<TrailInfo {...mockProps} />);

    const p = container.querySelectorAll('p');
    expect(p[0].textContent).toEqual('Reitin pituus: 5 km');
  });

  it('shows the trail description in the UI language', () => {
    renderWithProviders(<TrailInfo item={{ extra: { length_km: '2.4', info_fi: 'Valaistu kuntorata.', info_en: 'Lit trail.' } }} />);

    const paragraphs = screen.getAllByText(/./, { selector: 'p' });
    expect(paragraphs.map(p => p.textContent)).toEqual(['Reitin pituus: 2,4 km', 'Valaistu kuntorata.']);
    expect(paragraphs[1]).not.toHaveAttribute('lang');
  });

  it('marks the language of a description that is only in another language', () => {
    renderWithProviders(<TrailInfo item={{ extra: { length_km: 1, info_fi: null, info_en: 'Lit trail.' } }} />);

    expect(screen.getByText('Lit trail.')).toHaveAttribute('lang', 'en');
  });

  it('leaves out the length when the trail has none', () => {
    renderWithProviders(<TrailInfo item={{ extra: { length_km: null, info_fi: 'Valaistu kuntorata.' } }} />);

    expect(screen.queryByText(/Reitin pituus/)).not.toBeInTheDocument();
    expect(screen.getByText('Valaistu kuntorata.')).toBeInTheDocument();
  });
});
