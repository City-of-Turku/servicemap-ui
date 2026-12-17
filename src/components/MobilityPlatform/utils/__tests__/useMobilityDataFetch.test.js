import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { fetchMobilityMapData } from '../../mobilityPlatformRequests/mobilityPlatformRequests';
import useMobilityDataFetch from '../useMobilityDataFetch';

jest.mock('../../mobilityPlatformRequests/mobilityPlatformRequests', () => ({
  fetchMobilityMapData: jest.fn(),
}));

// eslint-disable-next-line react/prop-types
const Consumer = ({ showData }) => {
  const { data, isLoaded } = useMobilityDataFetch({ type_name: 'FitnessTrail' }, showData);
  return <p data-testid="state">{`${isLoaded ? 'loaded' : 'not loaded'}, ${data.length} items`}</p>;
};

const deferredFetch = () => {
  let finish;
  fetchMobilityMapData.mockImplementation((options, setData) => new Promise(resolve => {
    finish = items => {
      if (items) setData(items);
      resolve();
    };
  }));
  return items => act(async () => finish(items));
};

describe('useMobilityDataFetch', () => {
  beforeEach(() => fetchMobilityMapData.mockReset());

  it('is not loaded before the data is requested', () => {
    render(<Consumer showData={false} />);

    expect(fetchMobilityMapData).not.toHaveBeenCalled();
    expect(screen.getByTestId('state')).toHaveTextContent('not loaded, 0 items');
  });

  it('is loaded once the fetch has finished, also when nothing was found', async () => {
    const finishFetch = deferredFetch();
    render(<Consumer showData />);
    expect(screen.getByTestId('state')).toHaveTextContent('not loaded, 0 items');

    await finishFetch([]);

    expect(screen.getByTestId('state')).toHaveTextContent('loaded, 0 items');
  });

  it('is loaded with the fetched data', async () => {
    const finishFetch = deferredFetch();
    render(<Consumer showData />);

    await finishFetch([{ id: 'a' }, { id: 'b' }]);

    expect(screen.getByTestId('state')).toHaveTextContent('loaded, 2 items');
  });

  it('does not update after the fetch was aborted', async () => {
    const finishFetch = deferredFetch();
    const { rerender } = render(<Consumer showData />);
    const signal = fetchMobilityMapData.mock.calls[0][2];

    rerender(<Consumer showData={false} />);
    await finishFetch();

    expect(signal.aborted).toBe(true);
    expect(screen.getByTestId('state')).toHaveTextContent('not loaded, 0 items');
  });

  it('is not loaded again while refetching after being re-enabled', async () => {
    const finishFirstFetch = deferredFetch();
    const { rerender } = render(<Consumer showData />);
    await finishFirstFetch([]);
    expect(screen.getByTestId('state')).toHaveTextContent('loaded, 0 items');

    rerender(<Consumer showData={false} />);
    const finishSecondFetch = deferredFetch();
    rerender(<Consumer showData />);

    expect(fetchMobilityMapData).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('state')).toHaveTextContent('not loaded, 0 items');

    await finishSecondFetch([]);

    expect(screen.getByTestId('state')).toHaveTextContent('loaded, 0 items');
  });
});
