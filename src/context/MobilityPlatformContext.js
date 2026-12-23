import React, { createContext, useContext, useState } from 'react';
import { PropTypes } from 'prop-types';

const MobilityPlatformContext = createContext();

/** context consumer hook */
const useMobilityPlatformContext = () => {
  // get the context
  const context = useContext(MobilityPlatformContext);

  // if `undefined`, throw an error
  if (context === undefined) {
    throw new Error('useMobilityPlatformContext was used outside of its Provider');
  }

  return context;
};

const trafficCountersInitial = {
  walking: false,
  cycling: false,
  driving: false,
  scooter: false,
};

const accessibilityAreasInitial = {
  all: false,
  walking: false,
  cycling: false,
};

const MobilityPlatformContextProvider = ({ children }) => {
  // Check if mobility platform is open or not
  const [openMobilityPlatform, setOpenMobilityPlatform] = useState(false);

  // measurement points
  const [showTrafficCounter, setShowTrafficCounter] = useState(trafficCountersInitial);
  const [lastPickedTrafficCounterFilter, setLastPickedTrafficCounterFilter] = useState(null);

  // air monitoring
  const [showAirMonitoringStations, setShowAirMonitoringStations] = useState(false);

  // cycling
  const [showBicycleStands, setShowBicycleStands] = useState(false);
  const [showHullLockableStands, setShowHullLockableStands] = useState(false);
  const [showBicycleRoutes, setShowBicycleRoutes] = useState(false);
  const [bicycleRouteName, setBicycleRouteName] = useState(null);
  const [showBikeServiceStations, setShowBikeServiceStations] = useState(false);
  const [showCityBikes, setShowCityBikes] = useState(false);
  const [showCargoBikes, setShowCargoBikes] = useState(false);
  const [showParkAndRideBikes, setShowParkAndRideBikes] = useState(false);

  // culture routes
  const [showCultureRoutes, setShowCultureRoutes] = useState(false);
  const [cultureRouteId, setCultureRouteId] = useState();
  const [cultureRouteUnitToShow, setCultureRouteUnitToShow] = useState(null);

  // cars and parking
  const [showRentalCars, setShowRentalCars] = useState(false);
  const [showGasFillingStations, setShowGasFillingStations] = useState(false);
  const [showChargingStations, setShowChargingStations] = useState(false);
  const [showParkingSpaces, setShowParkingSpaces] = useState(false);
  const [showParkingChargeZones, setShowParkingChargeZones] = useState(false);
  const [parkingChargeZones, setParkingChargeZones] = useState([]);
  const [parkingChargeZoneId, setParkingChargeZoneId] = useState(null);
  const [showDisabledParking, setShowDisabledParking] = useState(false);
  const [showParkingMachines, setShowParkingMachines] = useState(false);
  const [showPublicParking, setShowPublicParking] = useState(false);
  const [showRentalCarParking, setShowRentalCarParking] = useState(false);
  const [showParkingGarages, setShowParkingGarages] = useState(false);
  const [showParkAndRideAreas, setShowParkAndRideAreas] = useState(false);

  // boating
  const [showMarinas, setShowMarinas] = useState(false);
  const [showBoatParking, setShowBoatParking] = useState(false);
  const [showGuestHarbour, setShowGuestHarbour] = useState(false);

  // speed limit zones
  const [showSpeedLimitZones, setShowSpeedLimitZones] = useState(false);
  const [speedLimitSelections, setSpeedLimitSelections] = useState([]);
  const [speedLimitZones, setSpeedLimitZones] = useState([]);

  // scooters
  const [showScooterNoParking, setShowScooterNoParking] = useState(false);
  const [showScooterParkingAreas, setShowScooterParkingAreas] = useState(false);
  const [showScooterSpeedLimitAreas, setShowScooterSpeedLimitAreas] = useState(false);
  const [showScootersRyde, setShowScootersRyde] = useState(false);

  // street maintenance
  const [showStreetMaintenance, setShowStreetMaintenance] = useState(false);
  const [streetMaintenancePeriod, setStreetMaintenancePeriod] = useState(null);
  const [isActiveStreetMaintenance, setIsActiveStreetMaintenance] = useState(true);
  const [isStreetMaintenanceLoading, setIsStreetMaintenanceLoading] = useState(false);
  const [showBrushSandedRoute, setShowBrushSandedRoute] = useState(false);
  const [showBrushSaltedRoute, setShowBrushSaltedRoute] = useState(false);

  // trails (nature & fitness)
  const [selectedMarkedTrails, setSelectedMarkedTrails] = useState([]);
  const [selectedNatureTrails, setSelectedNatureTrails] = useState([]);
  const [selectedFitnessTrails, setSelectedFitnessTrails] = useState([]);

  // public transport
  const [showBusStops, setShowBusStops] = useState(false);
  const [showRailwayStations, setShowRailwayStations] = useState(false);
  const [showAirports, setShowAirports] = useState(false);
  const [showPortInfo, setShowPortInfo] = useState(false);
  const [showTaxiStands, setshowTaxiStands] = useState(false);
  const [showFoliLines, setShowFoliLines] = useState(false);
  const [foliLineSelections, setFoliLineSelections] = useState([]);
  const [foliLines, setFoliLines] = useState([]);
  const [selectAllFoliLinesOnLoad, setSelectAllFoliLinesOnLoad] = useState(false);

  // units
  const [showAccessibilityAreas, setShowAccessibilityAreas] = useState(accessibilityAreasInitial);
  const [accessibilityAreasData, setAccessibilityAreasData] = useState([]);

  // accessibility zones (bus stops, schools and kindergartens)
  const [accessibilityZoneSelections, setAccessibilityZoneSelections] = useState([]);

  // skiing and ice-skating
  const [showSportsMaintenance, setShowSportsMaintenance] = useState(false);
  const [sportsMaintenancePeriod, setSportsMaintenancePeriod] = useState(null);
  const [showSkiTrails, setShowSkiTrails] = useState(false);
  const [showIceTracks, setShowIceTracks] = useState(false);
  const [isActiveSportsMaintenance, setIsActiveSportsMaintenance] = useState(true);

  // other
  const [showOutdoorGymDevices, setShowOutdoorGymDevices] = useState(false);
  const [showLoadingPlaces, setShowLoadingPlaces] = useState(false);
  const [showPublicToilets, setShowPublicToilets] = useState(false);
  const [showCrossWalks, setShowCrossWalks] = useState(false);
  const [showAudibleCrossWalks, setShowAudibleCrossWalks] = useState(false);
  const [showOverpasses, setShowOverpasses] = useState(false);
  const [showUnderpasses, setShowUnderpasses] = useState(false);
  const [showPublicBenches, setShowPublicBenches] = useState(false);
  const [showRoadworks, setShowRoadworks] = useState(false);
  const [showBarbecuePlaces, setShowBarbecuePlaces] = useState(false);

  const getters = {
    openMobilityPlatform,
    // measurement points
    showTrafficCounter,
    lastPickedTrafficCounterFilter,
    // air monitoring
    showAirMonitoringStations,
    // cycling
    showBicycleRoutes,
    bicycleRouteName,
    showBicycleStands,
    showHullLockableStands,
    showBikeServiceStations,
    showCityBikes,
    showCargoBikes,
    showParkAndRideBikes,
    // culture routes
    showCultureRoutes,
    cultureRouteId,
    cultureRouteUnitToShow,
    // cars and parking
    showRentalCars,
    showGasFillingStations,
    showChargingStations,
    showParkingSpaces,
    showParkingChargeZones,
    showParkingMachines,
    showPublicParking,
    parkingChargeZones,
    parkingChargeZoneId,
    showDisabledParking,
    showRentalCarParking,
    showParkingGarages,
    showParkAndRideAreas,
    // boating
    showMarinas,
    showBoatParking,
    showGuestHarbour,
    // speed limit zones
    showSpeedLimitZones,
    speedLimitSelections,
    speedLimitZones,
    // scooters
    showScooterNoParking,
    showScooterParkingAreas,
    showScooterSpeedLimitAreas,
    showScootersRyde,
    // street maintenance
    showStreetMaintenance,
    streetMaintenancePeriod,
    isActiveStreetMaintenance,
    isStreetMaintenanceLoading,
    showBrushSandedRoute,
    showBrushSaltedRoute,
    // trails (nature, fitness)
    selectedMarkedTrails,
    selectedNatureTrails,
    selectedFitnessTrails,
    // public transport
    showBusStops,
    showRailwayStations,
    showAirports,
    showPortInfo,
    showTaxiStands,
    showFoliLines,
    foliLineSelections,
    foliLines,
    selectAllFoliLinesOnLoad,
    // units
    showAccessibilityAreas,
    accessibilityAreasData,
    // accessibility zones
    accessibilityZoneSelections,
    // skiing and ice-skating
    showSportsMaintenance,
    sportsMaintenancePeriod,
    showSkiTrails,
    showIceTracks,
    isActiveSportsMaintenance,
    // other
    showOutdoorGymDevices,
    showPublicToilets,
    showLoadingPlaces,
    showCrossWalks,
    showAudibleCrossWalks,
    showOverpasses,
    showUnderpasses,
    showPublicBenches,
    showRoadworks,
    showBarbecuePlaces,
  };

  const setters = {
    setOpenMobilityPlatform,
    // measurement points
    setShowTrafficCounter,
    setLastPickedTrafficCounterFilter,
    // air monitoring
    setShowAirMonitoringStations,
    // cycling
    setShowBicycleRoutes,
    setBicycleRouteName,
    setShowBicycleStands,
    setShowHullLockableStands,
    setShowBikeServiceStations,
    setShowCityBikes,
    setShowCargoBikes,
    setShowParkAndRideBikes,
    // culture routes
    setShowCultureRoutes,
    setCultureRouteId,
    setCultureRouteUnitToShow,
    // cars and parking
    setShowRentalCars,
    setShowGasFillingStations,
    setShowChargingStations,
    setShowParkingSpaces,
    setShowParkingChargeZones,
    setShowParkingMachines,
    setShowPublicParking,
    setParkingChargeZones,
    setParkingChargeZoneId,
    setShowDisabledParking,
    setShowRentalCarParking,
    setShowParkingGarages,
    setShowParkAndRideAreas,
    // boating
    setShowMarinas,
    setShowBoatParking,
    setShowGuestHarbour,
    // speed limits
    setShowSpeedLimitZones,
    setSpeedLimitSelections,
    setSpeedLimitZones,
    // scooters
    setShowScooterNoParking,
    setShowScooterParkingAreas,
    setShowScooterSpeedLimitAreas,
    setShowScootersRyde,
    // street maintenance
    setShowStreetMaintenance,
    setStreetMaintenancePeriod,
    setIsActiveStreetMaintenance,
    setIsStreetMaintenanceLoading,
    setShowBrushSandedRoute,
    setShowBrushSaltedRoute,
    // trails (nature, fitness)
    setSelectedMarkedTrails,
    setSelectedNatureTrails,
    setSelectedFitnessTrails,
    // public transport
    setShowBusStops,
    setShowRailwayStations,
    setShowAirports,
    setShowPortInfo,
    setshowTaxiStands,
    setShowFoliLines,
    setFoliLineSelections,
    setFoliLines,
    setSelectAllFoliLinesOnLoad,
    // units
    setShowAccessibilityAreas,
    setAccessibilityAreasData,
    // accessibility zones
    setAccessibilityZoneSelections,
    // skiing and ice-skating
    setShowSportsMaintenance,
    setSportsMaintenancePeriod,
    setShowSkiTrails,
    setShowIceTracks,
    setIsActiveSportsMaintenance,
    // other
    setShowOutdoorGymDevices,
    setShowPublicToilets,
    setShowLoadingPlaces,
    setShowCrossWalks,
    setShowAudibleCrossWalks,
    setShowUnderpasses,
    setShowOverpasses,
    setShowPublicBenches,
    setShowRoadworks,
    setShowBarbecuePlaces,
  };

  const contextValues = { ...getters, ...setters };

  return (
    <MobilityPlatformContext.Provider value={contextValues}>
      {children}
    </MobilityPlatformContext.Provider>
  );
};

MobilityPlatformContextProvider.propTypes = {
  children: PropTypes.node,
};

MobilityPlatformContextProvider.defaultProps = {
  children: null,
};

export { MobilityPlatformContext, MobilityPlatformContextProvider, useMobilityPlatformContext };
