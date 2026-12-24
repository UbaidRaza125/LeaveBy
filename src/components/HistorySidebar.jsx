import { useState } from 'react'
import { formatKarachiDateTime, formatRelativeTime } from '../lib/commute'
import Icon from './Icon'
import LocationAutocomplete from './LocationAutocomplete'
import ProfileMenu from './ProfileMenu'

function displayLeaveBy(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : formatKarachiDateTime(value)
}

export default function HistorySidebar({
  collapsed,
  mobileOpen,
  onToggle,
  history,
  savedLocations,
  loading,
  onUseSaved,
  onReloadHistory,
  onSaveLocation,
  onDeleteLocation,
  onDeleteHistory,
  email,
  onSignOut,
  signingOut,
  labels,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [placeText, setPlaceText] = useState('')
  const [place, setPlace] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  async function submitLocation(event) {
    event.preventDefault()
    setSaveError('')
    setSaving(true)
    try {
      if (!place) throw new Error('Choose a place from the location suggestions before saving.')
      await onSaveLocation(label.trim(), place)
      setLabel('')
      setPlaceText('')
      setPlace(null)
      setFormOpen(false)
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  function navigateTo(targetId) {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (mobileOpen) onToggle()
  }

  if (collapsed) {
    return (
      <aside className={`history-sidebar history-sidebar--collapsed${mobileOpen ? ' is-mobile-open' : ''}`}>
        <button className="sidebar-expand" type="button" onClick={onToggle} aria-label="Expand trip history">
          <Icon name="expand" />
        </button>
        <button className="collapsed-tool" type="button" onClick={onToggle} title={labels.history}>
          <Icon name="clock" />
        </button>
        <button className="collapsed-tool" type="button" onClick={onToggle} title={labels.savedPlaces}>
          <Icon name="bookmark" />
        </button>
        <ProfileMenu variant="collapsed" email={email} onSignOut={onSignOut} signingOut={signingOut} />
      </aside>
    )
  }

  return (
    <aside className={`history-sidebar${mobileOpen ? ' is-mobile-open' : ''}`}>
      <div className="sidebar-brand-row">
        <div className="sidebar-brand">
          <span className="sidebar-brand__mark" aria-hidden="true">
            <img src="/icons.png" alt="" />
          </span>
          <span className="sidebar-brand__copy"><strong>LeaveBy</strong><small>SMART COMMUTE TIMING</small></span>
        </div>
        <button className="icon-button" type="button" onClick={onToggle} aria-label={mobileOpen ? 'Close trip history' : 'Collapse trip history'}>
          <Icon name="collapse" />
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="LeaveBy sections">
        <span className="sidebar-nav__heading">Plan</span>
        <button type="button" className="sidebar-nav__item is-active" onClick={() => navigateTo('route-planner')}>
          <Icon name="home" /> <span>Plan a route</span>
        </button>
        <span className="sidebar-nav__heading">Your journeys</span>
        <button type="button" className="sidebar-nav__item" onClick={() => navigateTo('saved-places-section')}>
          <Icon name="bookmark" /> <span>Saved places</span><small>{savedLocations.length}</small>
        </button>
        <button type="button" className="sidebar-nav__item" onClick={() => navigateTo('trip-history-section')}>
          <Icon name="clock" /> <span>Trip history</span><small>{history.length}</small>
        </button>
        <span className="sidebar-nav__heading">Community</span>
        <button type="button" className="sidebar-nav__item" onClick={() => navigateTo('commuter-reports-section')}>
          <Icon name="message" /> <span>Commuter pulse</span>
        </button>
      </nav>

      <section className="sidebar-section" id="saved-places-section">
        <div className="sidebar-section__title">
          <span>Saved places</span><span className="count-badge">{savedLocations.length}</span>
        </div>
        <div className="saved-place-list">
          {savedLocations.map((location) => (
            <article className="saved-place" key={location.id}>
              <span className="saved-place__pin"><Icon name="pin" /></span>
              <span className="saved-place__text"><strong>{location.label}</strong><small>{location.address}</small></span>
              <div className="saved-place__actions">
                <button type="button" title={`Set ${location.label} as ${labels.origin}`} onClick={() => onUseSaved(location, 'from')}>A</button>
                <button type="button" title={`Set ${location.label} as ${labels.destination}`} onClick={() => onUseSaved(location, 'to')}>B</button>
                <button
                  type="button"
                  className="saved-place__delete"
                  title={`Remove ${location.label}`}
                  aria-label={`Remove ${location.label}`}
                  onClick={() => onDeleteLocation(location.id)}
                >
                  <Icon name="close" />
                </button>
              </div>
            </article>
          ))}
          {!savedLocations.length && !loading && (
            <p className="sidebar-empty">Save your usual Karachi stops for quick access.</p>
          )}
        </div>
        {formOpen ? (
          <form className="save-place-form" onSubmit={submitLocation}>
            <input
              type="text"
              placeholder="Label (Home, Office, Uni)"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              maxLength={40}
              required
            />
            <LocationAutocomplete
              label="Place"
              value={placeText}
              selected={Boolean(place)}
              placeholder="Search a Karachi place"
              onChange={(value) => {
                setPlaceText(value)
                setPlace(null)
              }}
              onSelect={(selection) => {
                setPlace(selection)
                setPlaceText(selection.address || selection.label)
              }}
            />
            {saveError && <span className="field-error" role="alert">{saveError}</span>}
            <div className="save-place-form__actions">
              <button type="button" className="text-button" onClick={() => { setFormOpen(false); setSaveError('') }}>Cancel</button>
              <button type="submit" className="mini-primary" disabled={saving || !place}>{saving ? 'Saving…' : 'Save place'}</button>
            </div>
          </form>
        ) : (
          <button className="add-place-button" type="button" onClick={() => setFormOpen(true)}>
            <Icon name="plus" /> Add a saved place
          </button>
        )}
      </section>

      <section className="sidebar-section sidebar-section--history" id="trip-history-section">
        <div className="sidebar-section__title">
          <span>Trip history</span><span className="count-badge">{history.length}</span>
        </div>
        {loading && !history.length && <div className="history-skeleton"><span /><span /><span /></div>}
        <div className="history-list">
          {history.map((item) => (
            <article className="history-entry" key={item.id}>
              <button
                type="button"
                className="history-item"
                onClick={() => onReloadHistory(item)}
                title="Reload this route and arrival time"
              >
                <span className="history-item__time">{displayLeaveBy(item.leave_by_time)}</span>
                <span className="history-item__route">{item.from_label}<i> → </i>{item.to_label}</span>
                <span className="history-item__meta">{item.vehicle} <i>·</i> {Number(item.distance_km).toFixed(1)} km</span>
                <span className="history-item__stamp" title={`Calculated ${formatRelativeTime(item.created_at)}`}>
                  {formatKarachiDateTime(item.created_at)}
                </span>
              </button>
              <button
                type="button"
                className="history-item__delete"
                title="Delete this calculation"
                aria-label={`Delete trip from ${item.from_label} to ${item.to_label}`}
                onClick={() => onDeleteHistory(item.id)}
              >
                <Icon name="close" />
              </button>
            </article>
          ))}
          {!history.length && !loading && <p className="sidebar-empty">Your saved trip calculations will show up here.</p>}
        </div>
      </section>
      <div className="sidebar-profile-footer">
        <ProfileMenu variant="sidebar" email={email} onSignOut={onSignOut} signingOut={signingOut} />
      </div>
    </aside>
  )
}
