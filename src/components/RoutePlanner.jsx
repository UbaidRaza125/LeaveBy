import { formatKarachiTime } from '../lib/commute'
import LocationAutocomplete from './LocationAutocomplete'
import RideOptions from './RideOptions'
import Icon from './Icon'

function SavedPlaceChips({ locations, slot, onUse }) {
  if (!locations.length) return null
  return (
    <div className="quick-spots" aria-label={`Quick ${slot === 'from' ? 'origin' : 'destination'} locations`}>
      <span>{slot === 'from' ? 'QUICK FROM' : 'QUICK TO'}</span>
      {locations.slice(0, 4).map((location) => (
        <button type="button" className="quick-spot" key={location.id} onClick={() => onUse(location, slot)}>
          <Icon name="pin" />{location.label}
        </button>
      ))}
    </div>
  )
}

export default function RoutePlanner({
  fromText,
  toText,
  fromLocation,
  toLocation,
  onFromText,
  onToText,
  onSelectFrom,
  onSelectTo,
  onDetectLocation,
  detectingLocation,
  locationError,
  arrivalTime,
  onArrivalChange,
  buffer,
  onBufferChange,
  onCalculate,
  calculating,
  routeError,
  route,
  options,
  selectedVehicle,
  onSelectRide,
  savedLocations,
  onUseSaved,
  recentHistory = [],
  onReloadHistory,
  density,
  labels,
}) {
  return (
    <section className="planner-column" id="route-planner">
      <div className="planner-heading">
        <div>
          <span className="overline">Plan your next journey</span>
          <h1>Leave on your time.</h1>
          <p>Compare ways across Karachi and know when to head out.</p>
        </div>
      </div>

      <section className="planner-card glass-card">
        <div className="planner-card__top">
          <div className="planner-card__icon"><Icon name="route" /></div>
          <div><h2>Where are you headed?</h2><p>Choose two places and your arrival time.</p></div>
          <span className="karachi-tag">KARACHI · PKT</span>
        </div>

        <div className="location-grid">
          <LocationAutocomplete
            label={labels.origin}
            value={fromText}
            selected={Boolean(fromLocation)}
            placeholder="Search a Karachi area"
            onChange={onFromText}
            onSelect={onSelectFrom}
            fieldError={locationError}
            action={(
              <button
                type="button"
                className="location-action"
                onClick={onDetectLocation}
                disabled={detectingLocation}
                aria-label={detectingLocation ? labels.findingLocation : labels.useLiveLocation}
              >
                {detectingLocation ? <span className="input-spinner" /> : <Icon name="pin" />}
                {detectingLocation ? labels.findingLocation : labels.useLiveLocation}
              </button>
            )}
          />
          <span className="location-connector" aria-hidden="true"><i /></span>
          <LocationAutocomplete
            label={labels.destination}
            value={toText}
            selected={Boolean(toLocation)}
            placeholder="Where to?"
            onChange={onToText}
            onSelect={onSelectTo}
          />
        </div>

        <div className="quick-spots-wrap">
          <SavedPlaceChips locations={savedLocations} slot="from" onUse={onUseSaved} />
          <SavedPlaceChips locations={savedLocations} slot="to" onUse={onUseSaved} />
        </div>
        {recentHistory.length > 0 && (
          <div className="recent-routes" aria-label="Recent routes">
            <span className="recent-routes__label">RECENT ROUTES</span>
            <div className="recent-routes__list">
              {recentHistory.slice(0, 3).map((item) => (
                <button
                  type="button"
                  className="recent-route"
                  key={item.id}
                  title={`Reload ${item.from_label} to ${item.to_label}`}
                  onClick={() => onReloadHistory(item)}
                  disabled={calculating}
                >
                  <span>{item.from_label}</span>
                  <Icon name="arrow" />
                  <span>{item.to_label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="planner-controls">
          <label className="planner-control">
            <span>{labels.arrival}</span>
            <span className="control-input"><Icon name="clock" /><input type="datetime-local" value={arrivalTime} onChange={(event) => onArrivalChange(event.target.value)} /></span>
          </label>
          <label className="planner-control planner-control--buffer">
            <span>{labels.buffer}</span>
            <select value={buffer} onChange={(event) => onBufferChange(Number(event.target.value))}>
              {[0, 5, 10, 15, 20].map((minutes) => <option value={minutes} key={minutes}>{minutes} min</option>)}
            </select>
          </label>
          <button
            type="button"
            className="button button--primary planner-submit"
            onClick={onCalculate}
            disabled={calculating || !fromLocation || !toLocation || !arrivalTime}
          >
            <Icon name={calculating ? 'clock' : 'search'} />
            {calculating ? labels.comparing : labels.findRoutes}
            {!calculating && <Icon name="arrow" />}
          </button>
        </div>

        {routeError && <p className="form-message form-message--error planner-error" role="alert">{routeError}</p>}
        {route && !calculating && (
          <div className="route-summary">
            <span><Icon name="route" /> {route.distanceKm.toFixed(1)} km route</span>
            <span>OSRM baseline {Math.ceil(route.baseMinutes)} min</span>
            <span>Arrival {formatKarachiTime(route.arrivalDate)}</span>
          </div>
        )}
      </section>

      <RideOptions
        options={options}
        selectedVehicle={selectedVehicle}
        onSelect={onSelectRide}
        loading={calculating}
        density={density}
        labels={labels}
      />
    </section>
  )
}
