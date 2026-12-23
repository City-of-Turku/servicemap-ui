// AZ-26460: Service data in Palvelukartta is not up to date, so these features are
// hidden from the UI for now. Set a flag to true to reintroduce the feature.

// Palveluluettelo (service tree) links on the home screen and in the menus
export const SHOW_SERVICE_LIST = false;

// "Lähellä" (nearby units) tab in the address view
export const SHOW_NEARBY_TAB = false;

// "Hae palveluita, toimipisteitä tai osoitteita" search bar on the home and address views
export const SHOW_MAIN_SEARCH = false;

// Per-area services ("Kaupunginosan palvelut" / "Postinumeroalueen palvelut" accordion) and their
// unit markers on the map in the neighborhood and postcode area branch of the area view
export const SHOW_AREA_SERVICES = false;
