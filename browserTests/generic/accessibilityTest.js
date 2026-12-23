/* eslint-disable */
import { checkForViolations } from '@testcafe-community/axe';
import config from '../config';
import focusIndicatorTest from '../utility/focusIndicatorTest';
import componentContrastTest from '../utility/componentContrastTest';

const { server } = config;

const axeOptions = { rules: { 'label': { enabled: false } } };

const axeCheckHandler = (t) => {
  return checkForViolations(t, null, axeOptions)
}

fixture`TestCafe Axe test: frontpage`
  .page`http://${server.address}:${server.port}/fi/`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: search page`
  .page`http://${server.address}:${server.port}/fi/search?q=kirjasto`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: unit page`
  .page`http://${server.address}:${server.port}/fi/unit/148`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: service page`
  .page`http://${server.address}:${server.port}/fi/service/828322617`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: address page`
  .page`http://${server.address}:${config.server.port}/fi/address/turku/Aurakatu 5`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: area page`
  .page`http://${server.address}:${config.server.port}/fi/area`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


fixture`TestCafe Axe test: service tree page`
  .page`http://${server.address}:${server.port}/fi/services`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton');


// This page expires when the event is done
/* fixture`TestCafe Axe test: event page`
  .page`http://${server.address}:${server.port}/fi/event/helmet:190724`;

  test('Automated accessibility testing', async (t) => {
    await axeCheckHandler(t);
  });

  focusIndicatorTest()
  componentContrastTest('.SMButton');
  componentContrastTest('.SMBackButton'); */

