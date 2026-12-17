import React from 'react';
import { getRenderWithProviders } from '../../../../../jestUtils';
import DateTimeText from '../index';

const renderWithProviders = getRenderWithProviders({});

describe('<DateTimeText />', () => {
  it('shows the date and time and tells it to screen readers in the locale format', () => {
    const { container } = renderWithProviders(<DateTimeText dateTimeText="2024-06-06T07:35:00" />);
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2024-06-06T07:35:00');
    expect(container.querySelector('.sr-only').textContent).toBe('6.6. klo 7.35');
    expect(container.querySelector('[aria-hidden="true"]').textContent).toBe('06.06 (07:35)');
  });

  it.each([null, '', 'not a date'])('renders nothing when the time is %p', value => {
    const { container } = renderWithProviders(<DateTimeText dateTimeText={value} />);
    expect(container).toBeEmptyDOMElement();
  });
});
