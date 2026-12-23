import React from 'react';
import { fireEvent } from '@testing-library/react';
import FoliLineList from '../index';
import { getRenderWithProviders } from '../../../../../../jestUtils';
import finnishTranslations from '../../../../../i18n/fi';

const mockProps = {
  openFoliLineList: true,
  foliLineList: [
    {
      shortName: '1', longName: 'Lentoasema-Keskusta-Satama', color: '#0bbbef', textColor: '#000000',
    },
    {
      shortName: '3', longName: 'Varissuo-Keskusta-Perno', color: '#77034e', textColor: '#ffffff',
    },
    {
      shortName: '10A', longName: 'Varissuo-Lauste-Kupittaa-Mylly-Raisio-Perno', color: '#005ea1', textColor: '#ffffff',
    },
  ],
  foliLineSelections: ['3'],
  setState: jest.fn(),
  selectAll: jest.fn(),
  selectNone: jest.fn(),
};

const renderWithProviders = getRenderWithProviders({});

describe('<FoliLineList />', () => {
  it('should match snapshot', () => {
    const { container } = renderWithProviders(<FoliLineList {...mockProps} />);
    expect(container).toMatchSnapshot();
  });

  it('does show text correctly', () => {
    const { container } = renderWithProviders(<FoliLineList {...mockProps} />);

    const p = container.querySelectorAll('p');
    expect(p[0].textContent).toContain(finnishTranslations['mobilityPlatform.menu.foliLines.select']);
    expect(p[1].textContent).toContain('Linja 1: Lentoasema-Keskusta-Satama');
    expect(p[2].textContent).toContain('Linja 3: Varissuo-Keskusta-Perno');
    expect(p[3].textContent).toContain('Linja 10A: Varissuo-Lauste-Kupittaa-Mylly-Raisio-Perno');
  });

  it('does show the selected lines as checked', () => {
    const { container } = renderWithProviders(<FoliLineList {...mockProps} />);

    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes).toHaveLength(3);
    expect(checkboxes[0].checked).toBe(false);
    expect(checkboxes[1].checked).toBe(true);
    expect(checkboxes[2].checked).toBe(false);
  });

  it('does call the handlers', () => {
    const { container, getByText } = renderWithProviders(<FoliLineList {...mockProps} />);

    fireEvent.click(container.querySelectorAll('input[type="checkbox"]')[2]);
    expect(mockProps.setState).toHaveBeenCalledWith('10A');
    fireEvent.click(getByText(finnishTranslations['mobilityPlatform.menu.foliLines.selectAll']));
    expect(mockProps.selectAll).toHaveBeenCalled();
    fireEvent.click(getByText(finnishTranslations['mobilityPlatform.menu.foliLines.selectNone']));
    expect(mockProps.selectNone).toHaveBeenCalled();
  });

  it('does label the checkboxes as a group', () => {
    const { getByRole } = renderWithProviders(<FoliLineList {...mockProps} />);

    const group = getByRole('group');
    const label = document.getElementById(group.getAttribute('aria-labelledby'));
    expect(label.textContent).toBe(finnishTranslations['mobilityPlatform.menu.foliLines.select']);
  });

  it('does show a message when there are no lines', () => {
    const { container, queryByText } = renderWithProviders(<FoliLineList {...mockProps} foliLineList={[]} />);

    expect(queryByText(finnishTranslations['mobilityPlatform.menu.foliLines.empty'])).not.toBeNull();
    expect(queryByText(finnishTranslations['mobilityPlatform.menu.foliLines.selectAll'])).toBeNull();
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
  });

  it('does show a loading text instead of the empty message while loading', () => {
    const { queryByText } = renderWithProviders(<FoliLineList {...mockProps} foliLineList={[]} isLoading />);

    expect(queryByText(finnishTranslations['mobilityPlatform.menu.foliLines.loading'])).not.toBeNull();
    expect(queryByText(finnishTranslations['mobilityPlatform.menu.foliLines.empty'])).toBeNull();
  });

  it('does show an error with a retry button when the lines fail to load', () => {
    const onRetry = jest.fn();
    const { getByRole, getByText, queryByText } = renderWithProviders(
      <FoliLineList {...mockProps} foliLineList={[]} loadError onRetry={onRetry} />,
    );

    expect(getByRole('status')).toHaveTextContent(finnishTranslations['mobilityPlatform.menu.foliLines.loadError']);
    expect(queryByText(finnishTranslations['mobilityPlatform.menu.foliLines.empty'])).toBeNull();
    fireEvent.click(getByText(finnishTranslations['mobilityPlatform.menu.foliLines.retry']));
    expect(onRetry).toHaveBeenCalled();
  });

  it('does not render when the list is closed', () => {
    const { container } = renderWithProviders(<FoliLineList {...mockProps} openFoliLineList={false} />);
    expect(container.innerHTML).toBe('');
  });
});
