import React, { useMemo, useState } from 'react';
import {
  act, fireEvent, screen, waitFor, within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { Polyline } from 'react-leaflet';
import { MAP_CENTER, renderMap } from '../../../../../../jestMapUtils';
import finnish from '../../../../../i18n/fi';
import { useMapContentDescription } from '../../../../../context/MapContentDescriptionContext';
import MapContentDescription, { MAP_CONTENT_SUMMARY_ID } from '../MapContentDescription';

const ROUTE = {
  title: 'Kansanpuiston lenkki, kulttuurireitti',
  details: [{ text: 'Reitti kulkee joen vartta.' }, { text: 'Route along the river.', lang: 'en' }],
  items: [{ id: 'a', text: 'Tuomiokirkko' }, { id: 'b', text: 'Yliopistonmäki' }],
  ordered: true,
};

// eslint-disable-next-line react/prop-types
const Layer = ({ entry, showLine, onItemSelect }) => {
  // The app uses preferCanvas, and jsdom has no SVG support for Leaflet's default renderer
  const renderer = useMemo(() => global.L.canvas(), []);
  useMapContentDescription('route', entry, onItemSelect);
  return showLine
    ? <Polyline renderer={renderer} positions={[MAP_CENTER, [MAP_CENTER[0] + 0.01, MAP_CENTER[1]]]} />
    : null;
};

const ui = ({
  entry = null, showLine = false, onItemSelect, container,
} = {}) => (
  <IntlProvider locale="fi" messages={finnish}>
    <MapContentDescription container={container}>
      <Layer entry={entry} showLine={showLine} onItemSelect={onItemSelect} />
    </MapContentDescription>
  </IntlProvider>
);

const getRendererElement = map => {
  let element = null;
  map.eachLayer(layer => {
    // eslint-disable-next-line no-underscore-dangle
    if (layer instanceof global.L.Renderer) element = layer._container;
  });
  return element;
};

describe('<MapContentDescription />', () => {
  it('renders no description when no layer describes its content', () => {
    renderMap(ui());

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(document.getElementById(MAP_CONTENT_SUMMARY_ID)).toBeNull();
  });

  it('describes the drawn content and names the canvas as a graphic that refers to it', async () => {
    const { map } = renderMap(ui({ entry: ROUTE, showLine: true }));

    const summary = document.getElementById(MAP_CONTENT_SUMMARY_ID);
    expect(summary).toHaveTextContent('Kartalla näytetään: Kansanpuiston lenkki, kulttuurireitti.');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Kartalle piirretyt merkinnät tekstinä');
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(ROUTE.title);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem').map(item => item.textContent))
      .toEqual(['Tuomiokirkko', 'Yliopistonmäki']);

    const renderer = getRendererElement(map);
    await waitFor(() => expect(renderer).toHaveAttribute('role', 'img'));
    expect(renderer).toHaveAttribute('aria-label', finnish['map.content.canvas.labelWithDescription']);
    expect(renderer).toHaveAttribute('aria-describedby', MAP_CONTENT_SUMMARY_ID);
    expect(renderer).not.toHaveAttribute('aria-hidden');
  });

  it('names the canvas without referring to a description when there is none', async () => {
    const { map } = renderMap(ui({ showLine: true }));

    const renderer = getRendererElement(map);
    await waitFor(() => expect(renderer).toHaveAttribute('role', 'img'));
    expect(renderer).toHaveAttribute('aria-label', finnish['map.content.canvas.label']);
    expect(renderer).not.toHaveAttribute('aria-describedby');
  });

  it('hides an empty canvas from screen readers and removes the description with the layer', async () => {
    const { map, rerenderMap } = renderMap(ui({ entry: ROUTE, showLine: true }));
    const renderer = getRendererElement(map);
    await waitFor(() => expect(renderer).toHaveAttribute('role', 'img'));

    rerenderMap(ui());

    await waitFor(() => expect(renderer).toHaveAttribute('aria-hidden', 'true'));
    expect(renderer).not.toHaveAttribute('role');
    expect(renderer).not.toHaveAttribute('aria-label');
    expect(renderer).not.toHaveAttribute('aria-describedby');
    expect(document.getElementById(MAP_CONTENT_SUMMARY_ID)).toBeNull();
  });

  it('marks the language of a paragraph that is not in the UI language', () => {
    renderMap(ui({ entry: ROUTE }));

    expect(screen.getByText('Reitti kulkee joen vartta.')).not.toHaveAttribute('lang');
    expect(screen.getByText('Route along the river.')).toHaveAttribute('lang', 'en');
  });

  it('describes several items of one layer under their own headings', () => {
    const trails = [
      { title: 'Kansanpuiston lenkki, luontopolku', details: [{ text: 'Reitin pituus: 2,4 km' }] },
      { title: 'Orikedon kuntorata, luontopolku', details: [{ text: 'Reitin pituus: 1,5 km' }] },
    ];
    renderMap(ui({ entry: trails }));

    expect(screen.getAllByRole('heading', { level: 4 }).map(heading => heading.textContent))
      .toEqual(trails.map(trail => trail.title));
    expect(document.getElementById(MAP_CONTENT_SUMMARY_ID)).toHaveTextContent(
      'Kartalla näytetään: Kansanpuiston lenkki, luontopolku; Orikedon kuntorata, luontopolku.',
    );
  });

  it('shows items with an action as buttons that are out of the tab order and do not click the map', () => {
    const onItemSelect = jest.fn();
    const onMapClick = jest.fn();
    const entry = {
      ...ROUTE,
      items: ROUTE.items.map(item => ({ ...item, actionLabel: `${item.text}, näytä kartalla` })),
    };
    const { map } = renderMap(ui({ entry, onItemSelect }));
    map.on('click', onMapClick);

    const button = screen.getByRole('button', { name: 'Yliopistonmäki, näytä kartalla' });
    expect(button).toHaveTextContent('Yliopistonmäki');
    expect(button).toHaveAttribute('tabindex', '-1');
    expect(button.closest('li')).toBeInTheDocument();

    fireEvent.click(button);

    expect(onItemSelect).toHaveBeenCalledWith('b');
    expect(onMapClick).not.toHaveBeenCalled();
  });

  it('renders the description into the given container, outside of the map', () => {
    const container = document.createElement('div');
    document.body.prepend(container);
    const { map } = renderMap(ui({ entry: ROUTE, container }));

    const summary = document.getElementById(MAP_CONTENT_SUMMARY_ID);
    expect(container).toContainElement(summary);
    expect(map.getContainer()).not.toContainElement(summary);
    container.remove();
  });

  it('does not re-render other layers when a layer changes its description', async () => {
    const renders = { other: 0 };
    let setRouteEntry;
    const OtherLayer = () => {
      renders.other += 1;
      useMapContentDescription('other', { title: 'Orikedon kuntorata, kuntopolku' });
      return null;
    };
    const RouteLayer = () => {
      const [entry, setEntry] = useState(null);
      setRouteEntry = setEntry;
      useMapContentDescription('route', entry);
      return null;
    };
    renderMap(
      <IntlProvider locale="fi" messages={finnish}>
        <MapContentDescription>
          <OtherLayer />
          <RouteLayer />
        </MapContentDescription>
      </IntlProvider>,
    );
    await screen.findByRole('heading', { name: 'Orikedon kuntorata, kuntopolku' });
    const rendersBefore = renders.other;

    act(() => setRouteEntry(ROUTE));

    await screen.findByRole('heading', { name: ROUTE.title });
    expect(renders.other).toBe(rendersBefore);
  });
});
