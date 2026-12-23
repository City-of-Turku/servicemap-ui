import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import finnish from './src/i18n/fi';
import themes from './src/themes';

const mockStore = configureStore([]);

// Mock props for intl provider
const intlMock = {
  locale: 'fi',
  messages: finnish,
  wrapRichTextChunksInFragment: false,
};

const Providers = (mockState) => ({ children }) => {
  const store = mockStore(mockState);
  return (
    <Provider store={store}>
      <IntlProvider {...intlMock}>
        <ThemeProvider theme={themes.SMThemeTku}>
          {children}
        </ThemeProvider>
      </IntlProvider>
    </Provider>
  );
}

export const getRenderWithProviders = mockState => component => render(component, { wrapper: Providers(mockState) });

/**
 * renderHook is not available in this version of testing-library.
 * @param {Function} hook called with the current props on every render
 * @param {Object} [options]
 * @param {Object} [options.initialProps]
 * @returns {{ result: { current: * }, rerender: Function }} rerender takes the new props
 */
export const renderHook = (hook, { initialProps } = {}) => {
  const result = { current: null };
  const TestComponent = props => {
    result.current = hook(props);
    return null;
  };
  // eslint-disable-next-line react/jsx-props-no-spreading
  const { rerender } = render(<TestComponent {...initialProps} />);
  // eslint-disable-next-line react/jsx-props-no-spreading
  return { result, rerender: props => rerender(<TestComponent {...props} />) };
};
