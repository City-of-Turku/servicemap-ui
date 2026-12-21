import { act, render } from '@testing-library/react';
import React, { useState } from 'react';
import { MobilityPlatformContextProvider } from '../../../../context/MobilityPlatformContext';
import useFoliLineSelection from '../useFoliLineSelection';

const lines = [{ shortName: '1' }, { shortName: '3' }];

/**
 * Renders the hook inside the real context provider. The settings view can be unmounted
 * while the provider stays, like when the user leaves the view and comes back.
 */
const renderSelection = () => {
  const result = { current: null };
  // eslint-disable-next-line react/prop-types
  const Settings = ({ foliLineList }) => {
    const [openFoliLineList, setOpenFoliLineList] = useState(false);
    result.current = useFoliLineSelection(foliLineList, openFoliLineList, setOpenFoliLineList);
    return null;
  };
  // eslint-disable-next-line react/prop-types
  const App = ({ showSettings, foliLineList }) => (
    <MobilityPlatformContextProvider>
      {showSettings ? <Settings foliLineList={foliLineList} /> : null}
    </MobilityPlatformContextProvider>
  );
  const { rerender } = render(<App showSettings foliLineList={[]} />);
  // eslint-disable-next-line react/jsx-props-no-spreading
  return { result, rerender: props => rerender(<App {...props} />) };
};

describe('useFoliLineSelection', () => {
  it('selects all lines when the list is opened and the lines are already loaded', () => {
    const { result, rerender } = renderSelection();
    rerender({ showSettings: true, foliLineList: lines });
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual(['1', '3']);
  });

  it('selects all lines once they are loaded', () => {
    const { result, rerender } = renderSelection();
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual([]);
    rerender({ showSettings: true, foliLineList: lines });
    expect(result.current.foliLineSelections).toEqual(['1', '3']);
  });

  it('selects all lines once they are loaded after the view was left during loading', () => {
    const { result, rerender } = renderSelection();
    act(() => result.current.foliLinesToggle());
    rerender({ showSettings: false, foliLineList: [] });
    rerender({ showSettings: true, foliLineList: [] });
    rerender({ showSettings: true, foliLineList: lines });
    expect(result.current.foliLineSelections).toEqual(['1', '3']);
  });

  it('clears the selections when the list is closed', () => {
    const { result, rerender } = renderSelection();
    rerender({ showSettings: true, foliLineList: lines });
    act(() => result.current.foliLinesToggle());
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual([]);
  });
});
