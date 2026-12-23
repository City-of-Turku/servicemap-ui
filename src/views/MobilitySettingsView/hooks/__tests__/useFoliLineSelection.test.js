import { act, render } from '@testing-library/react';
import React, { useState } from 'react';
import {
  MobilityPlatformContextProvider, useMobilityPlatformContext,
} from '../../../../context/MobilityPlatformContext';
import useFoliLineSelection from '../useFoliLineSelection';

const lines = [{ shortName: '1' }, { shortName: '3' }];

/**
 * Renders the hook inside the real context provider. The settings view can be unmounted
 * while the provider stays, like when the user leaves the view and comes back.
 */
const renderSelection = () => {
  const result = { current: null };
  const context = { current: null };
  const ContextProbe = () => {
    context.current = useMobilityPlatformContext();
    return null;
  };
  // eslint-disable-next-line react/prop-types
  const Settings = ({ foliLineList }) => {
    const [openFoliLineList, setOpenFoliLineList] = useState(false);
    result.current = useFoliLineSelection(foliLineList, openFoliLineList, setOpenFoliLineList);
    return null;
  };
  // eslint-disable-next-line react/prop-types
  const App = ({ showSettings, foliLineList }) => (
    <MobilityPlatformContextProvider>
      <ContextProbe />
      {showSettings ? <Settings foliLineList={foliLineList} /> : null}
    </MobilityPlatformContextProvider>
  );
  const { rerender } = render(<App showSettings foliLineList={[]} />);
  // eslint-disable-next-line react/jsx-props-no-spreading
  return { result, context, rerender: props => rerender(<App {...props} />) };
};

describe('useFoliLineSelection', () => {
  it('selects all lines when the list is opened and the lines are already loaded', () => {
    const { result, rerender } = renderSelection();
    rerender({ showSettings: true, foliLineList: lines });
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual(['1', '3']);
  });

  it('leaves selecting all lines to the map layer when the lines are not loaded yet', () => {
    const { result, context } = renderSelection();
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual([]);
    expect(context.current.showFoliLines).toBe(true);
    expect(context.current.selectAllFoliLinesOnLoad).toBe(true);
  });

  it('clears the selections when the list is closed', () => {
    const { result, context, rerender } = renderSelection();
    rerender({ showSettings: true, foliLineList: lines });
    act(() => result.current.foliLinesToggle());
    act(() => result.current.foliLinesToggle());
    expect(result.current.foliLineSelections).toEqual([]);
    expect(context.current.selectAllFoliLinesOnLoad).toBe(false);
  });
});
