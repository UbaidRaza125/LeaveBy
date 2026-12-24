import { useEffect, useRef } from 'react'
import Icon from './Icon'
import { VEHICLES } from '../lib/commute'

export default function SettingsPopover({ open, onToggle, preferences, onPreferenceChange, labels }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) onToggle()
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') onToggle()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onToggle])

  return (
    <div className="settings-wrap" ref={containerRef}>
      <button
        type="button"
        className={`topbar-action${open ? ' is-active' : ''}`}
        aria-label={labels.settings}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={onToggle}
      >
        <Icon name="settings" />
        <span>{labels.settings}</span>
      </button>
      {open && (
        <section className="settings-popover" role="dialog" aria-label="Customize LeaveBy">
          <div className="settings-popover__heading">
            <div><span className="overline">Your workspace</span><h2>Customize</h2></div>
            <button className="icon-button" type="button" aria-label="Close settings" onClick={onToggle}>
              <Icon name="close" />
            </button>
          </div>
          <label className="setting-row">
            <span><strong>Accent signal</strong><small>Choose your commute highlight</small></span>
            <select value={preferences.accent} onChange={(event) => onPreferenceChange('accent', event.target.value)}>
              <option value="purple">Purple Signal</option>
              <option value="cyan">Arabian Sea Cyan</option>
              <option value="amber">Sunset Amber</option>
            </select>
          </label>
          <label className="setting-row">
            <span><strong>Language labels</strong><small>English or Roman Urdu</small></span>
            <select value={preferences.language} onChange={(event) => onPreferenceChange('language', event.target.value)}>
              <option value="en">English</option>
              <option value="romanUrdu">Roman Urdu</option>
            </select>
          </label>
          <label className="setting-row">
            <span><strong>Card density</strong><small>Adjust comparison spacing</small></span>
            <select value={preferences.density} onChange={(event) => onPreferenceChange('density', event.target.value)}>
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </label>
          <label className="setting-row">
            <span><strong>Default ride</strong><small>Preselect this comparison</small></span>
            <select value={preferences.defaultVehicle} onChange={(event) => onPreferenceChange('defaultVehicle', event.target.value)}>
              {VEHICLES.map((vehicle) => <option value={vehicle.id} key={vehicle.id}>{vehicle.label}</option>)}
            </select>
          </label>
          <label className="setting-row">
            <span><strong>Default buffer</strong><small>Extra minutes before leaving</small></span>
            <select value={preferences.defaultBuffer} onChange={(event) => onPreferenceChange('defaultBuffer', Number(event.target.value))}>
              {[0, 5, 10, 15, 20].map((minutes) => (
                <option value={minutes} key={minutes}>{minutes} min</option>
              ))}
            </select>
          </label>
          <p className="settings-popover__saved">Preferences save on this device.</p>
        </section>
      )}
    </div>
  )
}
