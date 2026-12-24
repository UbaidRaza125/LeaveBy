export const PREFERENCE_KEY = 'safar-saathi-preferences'

export const DEFAULT_PREFERENCES = {
  accent: 'purple',
  language: 'en',
  density: 'comfortable',
  defaultVehicle: 'car',
  defaultBuffer: 10,
}

export const UI_LABELS = {
  en: {
    overview: 'Overview',
    history: 'Recent trips',
    savedPlaces: 'Saved places',
    origin: 'Starting point',
    destination: 'Destination',
    arrival: 'Arrive by',
    buffer: 'Extra buffer',
    findRoutes: 'Compare rides',
    comparing: 'Finding your route…',
    rideOptions: 'Ride options',
    chooseRide: 'Save this plan',
    saved: 'Plan saved',
    settings: 'Customize',
    live: 'LIVE COMMUTER FEED',
    useLiveLocation: 'Use my location',
    findingLocation: 'Finding location…',
  },
  romanUrdu: {
    overview: 'Home',
    history: 'Pichlay safar',
    savedPlaces: 'Mehfooz jagahen',
    origin: 'Kahan se',
    destination: 'Kahan tak',
    arrival: 'Kab pohanchna hai',
    buffer: 'Izafi waqt',
    findRoutes: 'Sawari compare karein',
    comparing: 'Rasta dhoond rahe hain…',
    rideOptions: 'Sawari ke options',
    chooseRide: 'Yeh plan save karein',
    saved: 'Plan save ho gaya',
    settings: 'Apni pasand',
    live: 'LIVE COMMUTER FEED',
    useLiveLocation: 'Meri location',
    findingLocation: 'Location dhoond rahe hain…',
  },
}

export function readPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFERENCE_KEY) || '{}')
    const storedAccent = stored.accent === 'emerald' ? 'purple' : stored.accent
    return {
      ...DEFAULT_PREFERENCES,
      ...stored,
      accent: ['purple', 'cyan', 'amber'].includes(storedAccent) ? storedAccent : DEFAULT_PREFERENCES.accent,
      language: ['en', 'romanUrdu'].includes(stored.language) ? stored.language : DEFAULT_PREFERENCES.language,
      density: ['comfortable', 'compact'].includes(stored.density) ? stored.density : DEFAULT_PREFERENCES.density,
      defaultVehicle: ['bike', 'rickshaw', 'bus', 'car'].includes(stored.defaultVehicle)
        ? stored.defaultVehicle
        : DEFAULT_PREFERENCES.defaultVehicle,
      defaultBuffer: [0, 5, 10, 15, 20].includes(Number(stored.defaultBuffer))
        ? Number(stored.defaultBuffer)
        : DEFAULT_PREFERENCES.defaultBuffer,
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}
