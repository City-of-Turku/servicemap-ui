import React from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import { getRenderWithProviders } from '../../../../../../jestUtils';
import { initialState } from '../../../../../redux/reducers/user';
import CultureRouteStops from '../index';

const mockSetCultureRouteUnitToShow = jest.fn();
jest.mock('../../../../../context/MobilityPlatformContext', () => ({
  useMobilityPlatformContext: () => ({ setCultureRouteUnitToShow: mockSetCultureRouteUnitToShow }),
}));

let mockUnits = [];
jest.mock('../../../../../components/MobilityPlatform/utils/useMobilityDataFetch', () => () => ({ data: mockUnits }));

const unit = (id, name, createdTime, routeId = 'route') => ({
  id,
  name,
  name_en: `${name} EN`,
  name_sv: null,
  mobile_unit_group: { id: routeId },
  created_time: createdTime,
});

const renderWithProviders = getRenderWithProviders({
  user: initialState,
  settings: { mapType: 'servicemap' },
  navigator: null,
});

describe('<CultureRouteStops />', () => {
  beforeEach(() => {
    mockSetCultureRouteUnitToShow.mockClear();
    mockUnits = [
      unit('stop-2', 'Yliopistonmäki', '2023-05-01T10:00:01+03:00'),
      unit('other', 'Muu kohde', '2023-05-01T09:00:00+03:00', 'other-route'),
      unit('stop-1', 'Tuomiokirkko', '2023-05-01T10:00:00+03:00'),
    ];
  });

  it('lists the stops of the route in route order as buttons', () => {
    renderWithProviders(<CultureRouteStops routeId="route" />);

    const list = screen.getByRole('list', { name: 'Reitin kohteet järjestyksessä' });
    expect(list.tagName).toBe('OL');
    const buttons = within(list).getAllByRole('button');
    expect(buttons.map(button => button.textContent)).toEqual(['Tuomiokirkko', 'Yliopistonmäki']);
    // The accessible name starts with the visible text
    expect(buttons[0]).toHaveAccessibleName('Tuomiokirkko, näytä kartalla');
    // The icon repeats the map marker's icon and is decorative
    expect(buttons[0].querySelector('img')).toHaveAttribute('alt', '');
  });

  it('asks the map to show the stop when its button is pressed', () => {
    renderWithProviders(<CultureRouteStops routeId="route" />);

    fireEvent.click(screen.getByRole('button', { name: 'Yliopistonmäki, näytä kartalla' }));

    expect(mockSetCultureRouteUnitToShow).toHaveBeenCalledWith('stop-2');
  });

  it('renders nothing when the route has no stops', () => {
    const { container } = renderWithProviders(<CultureRouteStops routeId="empty-route" />);

    expect(container).toBeEmptyDOMElement();
  });
});
