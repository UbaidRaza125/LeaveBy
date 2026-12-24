import { formatKarachiTime, VEHICLES } from '../lib/commute'
import Icon from './Icon'

const money = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

export default function RideOptions({
  options,
  selectedVehicle,
  onSelect,
  loading,
  density,
  labels,
}) {
  return (
    <section className={`ride-section${density === 'compact' ? ' ride-section--compact' : ''}`}>
      <div className="section-title-row">
        <div><span className="overline">The right ride for your route</span><h2>{labels.rideOptions}</h2></div>
        {options.length > 0 && <span className="estimate-caption">Indicative estimates · PKR</span>}
      </div>
      {loading ? (
        <div className="ride-grid" aria-label="Loading ride estimates">
          {VEHICLES.map((vehicle, index) => (
            <div className="ride-skeleton glass-card" key={vehicle.id} style={{ '--stagger-index': index }}>
              <span className="skeleton-line skeleton-line--short" />
              <span className="skeleton-line skeleton-line--large" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--button" />
            </div>
          ))}
        </div>
      ) : options.length > 0 ? (
        <div className="ride-grid">
          {options.map((option, index) => {
            const selected = selectedVehicle === option.id
            return (
              <article
                className={`ride-card glass-card${selected ? ' ride-card--selected' : ''}`}
                key={option.id}
                style={{ '--stagger-index': index }}
              >
                <div className="ride-card__top">
                  <span className={`vehicle-icon vehicle-icon--${option.id}`}><Icon name={option.icon} /></span>
                  {selected && <span className="selected-pill">SELECTED</span>}
                </div>
                <h3>{option.label}</h3>
                <div className="ride-card__fare">Rs. {money.format(option.fare)}</div>
                <span className="ride-card__estimate">estimated fare</span>
                <div className="ride-card__metrics">
                  <div><span>TRAVEL TIME</span><strong className="tabular-nums">{option.travelMinutes} min</strong></div>
                  <div><span>LEAVE BY</span><strong className="tabular-nums ride-card__leave">{formatKarachiTime(option.leaveBy)}</strong></div>
                </div>
                <div className="ride-card__meta">
                  <span>{option.peak.label}{option.trafficDelayMins > 0 ? ` · +${option.trafficDelayMins}m` : ''}</span>
                  <span>+{option.bufferMinutes}m buffer</span>
                </div>
                <button
                  type="button"
                  className={selected ? 'ride-card__button is-selected' : 'ride-card__button'}
                  onClick={() => onSelect(option)}
                >
                  {selected ? labels.chooseRide : 'Choose ride'}
                  <Icon name="arrow" />
                </button>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-rides glass-card">
          <span className="empty-rides__icon"><Icon name="route" /></span>
          <strong>Your options will appear here</strong>
          <span>Choose two Karachi locations and an arrival time to compare rides.</span>
        </div>
      )}
      {options.length > 0 && (
        <p className="estimate-disclaimer">
          Estimates use an OSRM driving baseline and sample fare rules; actual fares, transit routes, and conditions can vary.
        </p>
      )}
    </section>
  )
}
