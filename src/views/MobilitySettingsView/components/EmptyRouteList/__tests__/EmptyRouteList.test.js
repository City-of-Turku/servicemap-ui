/* eslint-disable max-len */
// Link.react.test.js
import React from 'react';
import { screen } from '@testing-library/react';
import EmptyRouteList from '../index';
import { getRenderWithProviders } from '../../../../../../jestUtils';
import finnishTranslations from '../../../../../i18n/fi';

const mockProps = {
  route: [],
};

const renderWithProviders = getRenderWithProviders({});

describe('<CityBikeInfo />', () => {
  it('should work', () => {
    const { container } = renderWithProviders(<EmptyRouteList {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text correctly', () => {
    const { container } = renderWithProviders(<EmptyRouteList {...mockProps} />);

    const p = container.querySelectorAll('p');
    expect(p[0].textContent).toContain(finnishTranslations['mobilityPlatform.menu.routes.emptyList']);
  });

  it('tells that the routes are loading while they are loading', () => {
    renderWithProviders(<EmptyRouteList route={[]} isLoading />);

    expect(screen.getByRole('status')).toHaveTextContent(finnishTranslations['mobilityPlatform.menu.routes.loading']);
  });

  it('tells that no routes were found after loading', () => {
    const { rerender } = renderWithProviders(<EmptyRouteList route={[]} isLoading />);

    rerender(<EmptyRouteList route={[]} isLoading={false} />);

    expect(screen.getByRole('status')).toHaveTextContent('Reittejä ei löytynyt.');
  });

  it('asks to select a route in the same status region when the routes have loaded', () => {
    const { rerender } = renderWithProviders(<EmptyRouteList route={[]} isLoading />);
    const status = screen.getByRole('status');

    rerender(<EmptyRouteList route={[{ name: 'Reitti' }]} isLoading={false} />);

    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent(finnishTranslations['mobilityPlatform.menu.routes.info']);
  });
});
