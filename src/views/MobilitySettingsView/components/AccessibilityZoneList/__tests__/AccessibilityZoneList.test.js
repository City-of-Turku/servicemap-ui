import React from 'react';
import { fireEvent } from '@testing-library/react';
import AccessibilityZoneList from '../index';
import { getRenderWithProviders } from '../../../../../../jestUtils';

const createItem = name => ({
  id: `busStops-${name}`,
  name,
  category: 'busStops',
  modes: [
    { transport: 'walking', minutes: [5, 10, 15], speed: '4,6 km/h' },
    { transport: 'cycling', minutes: [5, 10], speed: '15 km/h' },
  ],
  legendMinutes: [5, 10, 15],
});

const items = [createItem('Kauppatori'), createItem('Kohmo'), createItem('Skanssi')];

const mockProps = {
  openList: true,
  items,
  itemsPerPage: 2,
  selections: [items[0]],
  setState: jest.fn(),
  searchLabelId: 'mobilityPlatform.menu.accessibilityZones.search.busStops',
};

const renderWithProviders = getRenderWithProviders({
  settings: { mapType: 'servicemap' },
});

describe('<AccessibilityZoneList />', () => {
  it('should work', () => {
    const { container } = renderWithProviders(<AccessibilityZoneList {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('renders paginated items and one legend for the category', () => {
    const {
      container, getAllByText, getByText, queryByText,
    } = renderWithProviders(<AccessibilityZoneList {...mockProps} />);

    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0].checked).toBe(true);
    expect(checkboxes[1].checked).toBe(false);
    expect(getByText('Kauppatori')).toBeInTheDocument();
    expect(getByText('Kohmo')).toBeInTheDocument();
    expect(queryByText('Skanssi')).not.toBeInTheDocument();
    // One legend at the end of the list, not under the selected item.
    expect(getAllByText('Aikavyöhykkeet')).toHaveLength(1);
    expect(getByText('Kulkumuoto')).toBeInTheDocument();
    expect(getByText('Kävely (4,6 km/h)')).toBeInTheDocument();
    expect(getByText('Pyöräily (15 km/h)')).toBeInTheDocument();
    expect(getByText('5 min')).toBeInTheDocument();
    expect(getByText('15 min')).toBeInTheDocument();
    // Travel times and modes of transport, with the list role kept although the list style is removed.
    expect(container.querySelectorAll('ul[role="list"]')).toHaveLength(2);
    expect(container.querySelectorAll('li')).toHaveLength(5);
  });

  it('renders legend lines with the colors and dash pattern of the map', () => {
    const { container } = renderWithProviders(<AccessibilityZoneList {...mockProps} />);

    const lines = container.querySelectorAll('li svg line');
    expect(lines).toHaveLength(5);
    // Travel times by color, with a solid line.
    expect(lines[0].getAttribute('stroke')).toBe('rgba(15, 115, 6, 255)');
    expect(lines[2].getAttribute('stroke')).toBe('rgba(163, 79, 0, 255)');
    expect(lines[0].getAttribute('stroke-dasharray')).toBeNull();
    // Modes of transport by the line pattern, in the text color.
    expect(lines[3].getAttribute('stroke')).toBe('currentColor');
    expect(lines[3].getAttribute('stroke-dasharray')).toBe('12 6 3');
    expect(lines[4].getAttribute('stroke-dasharray')).toBeNull();
  });

  it('draws the travel times with the contrast map colors on a dark swatch', () => {
    const renderContrast = getRenderWithProviders({ settings: { mapType: 'accessible_map' } });
    const { container } = renderContrast(<AccessibilityZoneList {...mockProps} />);

    const lines = container.querySelectorAll('li svg line');
    expect(lines[0].getAttribute('stroke')).toBe('rgba(240, 228, 66, 255)');
    expect(lines[1].getAttribute('stroke')).toBe('rgba(86, 180, 233, 255)');
    expect(lines[2].getAttribute('stroke')).toBe('rgba(230, 159, 0, 255)');
    expect(container.querySelectorAll('li svg rect')).toHaveLength(3);
    // Modes of transport in the text color, without a swatch.
    expect(lines[3].getAttribute('stroke')).toBe('currentColor');
  });

  it('calls setState with the clicked item', () => {
    const setState = jest.fn();
    const { container } = renderWithProviders(<AccessibilityZoneList {...mockProps} setState={setState} />);

    fireEvent.click(container.querySelectorAll('input[type="checkbox"]')[1]);
    expect(setState).toHaveBeenCalledWith(items[1]);
  });

  it('filters the items by name, also from the other pages', () => {
    const {
      container, getByLabelText, getByText, queryByText,
    } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} />,
    );
    fireEvent.change(getByLabelText('Hae bussipysäkkejä'), { target: { value: 'skan' } });
    expect(getByText('Skanssi')).toBeInTheDocument();
    expect(queryByText('Kauppatori')).not.toBeInTheDocument();
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(1);

    fireEvent.change(getByLabelText('Hae bussipysäkkejä'), { target: { value: 'xyz' } });
    expect(getByText('Ei hakua vastaavia kohteita.')).toBeInTheDocument();
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
  });

  it('tells when some of the zones of the selected item could not be loaded', () => {
    const selection = { ...items[0], areas: [{ id: '1', geometry_coords: [] }], missingAreas: true };
    const { container, queryByRole } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} selections={[selection]} />,
    );
    expect(container.querySelector('[role="status"]').textContent)
      .toBe('Osaa saavutettavuusalueista ei voitu ladata.');
    expect(queryByRole('button', { name: 'Yritä uudelleen' })).toBeNull();
  });

  it('tells when the list could not be loaded and fetches it again on retry', () => {
    const onRetry = jest.fn();
    const { container, getByRole } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} items={[]} loadError onRetry={onRetry} />,
    );
    expect(container.querySelector('[role="status"]').textContent).toContain('Kohteita ei voitu ladata.');
    fireEvent.click(getByRole('button', { name: 'Yritä uudelleen' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('tells when the zones of the selected item could not be loaded and fetches them again on retry', () => {
    const onRetryGeometry = jest.fn();
    const selection = { ...items[0], areas: [{ id: '1' }], geometryError: true };
    const { container, getByRole } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} selections={[selection]} onRetryGeometry={onRetryGeometry} />,
    );
    expect(container.querySelector('[role="status"] p').textContent).toBe('Saavutettavuusalueita ei voitu ladata.');
    fireEvent.click(getByRole('button', { name: 'Yritä uudelleen' }));
    expect(onRetryGeometry).toHaveBeenCalledWith(selection.id);

    const loaded = { ...items[0], areas: [{ id: '1', geometry_coords: [] }] };
    const { container: loadedContainer } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} selections={[loaded]} />,
    );
    expect(loadedContainer.querySelector('[role="status"]')).toBeNull();
  });

  it('leaves out the speed of a mode of transport that differs between the sites', () => {
    const school = speed => ({
      ...createItem('Koulu'),
      modes: [{ transport: 'walking', minutes: [10], speed }],
    });
    const { getByText } = renderWithProviders(
      <AccessibilityZoneList {...mockProps} items={[school('4 km/h'), school(null)]} />,
    );
    expect(getByText('Kävely')).toBeInTheDocument();
  });

  it('renders nothing when the list is closed', () => {
    const { container } = renderWithProviders(<AccessibilityZoneList {...mockProps} openList={false} />);
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
    expect(container.querySelectorAll('input[type="search"]')).toHaveLength(0);
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });
});
