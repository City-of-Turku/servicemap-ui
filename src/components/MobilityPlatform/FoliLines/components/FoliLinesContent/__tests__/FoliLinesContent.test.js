import React from 'react';
import { getRenderWithProviders } from '../../../../../../../jestUtils';
import FoliLinesContent from '../index';

const mockProps = {
  item: {
    extra: {
      route_short_name: '1',
      route_long_name: 'Lentoasema-Keskusta-Satama',
    },
  },
};

const renderWithProviders = getRenderWithProviders({});

describe('<FoliLinesContent />', () => {
  it('should match snapshot', () => {
    const { container } = renderWithProviders(<FoliLinesContent {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text correctly', () => {
    const { container } = renderWithProviders(<FoliLinesContent {...mockProps} />);

    const p = container.querySelectorAll('p');
    const h3 = container.querySelector('h3');
    expect(h3.textContent).toContain('Linja 1');
    expect(p[0].textContent).toContain('Lentoasema-Keskusta-Satama');
  });
});
