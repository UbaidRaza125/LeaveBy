import { useState } from 'react'
import { formatRelativeTime } from '../lib/commute'
import Icon from './Icon'
import LocationAutocomplete from './LocationAutocomplete'

const REPORT_TYPES = [
  { value: 'delay', label: 'Delay', tone: 'red', icon: 'alert' },
  { value: 'crowded', label: 'Crowded', tone: 'amber', icon: 'bus' },
  { value: 'normal', label: 'All clear', tone: 'green', icon: 'route' },
]

export default function ReportsPanel({
  reports,
  live,
  loading,
  error,
  onSubmit,
  posting,
}) {
  const [area, setArea] = useState('')
  const [selectedArea, setSelectedArea] = useState(null)
  const [type, setType] = useState('delay')
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')
  const localOnly = error?.includes('this device') || error?.includes('on this device')
  const freshness = reports[0]
    ? `Updated ${formatRelativeTime(reports[0].created_at)}`
    : error
      ? localOnly ? 'Local-only fallback' : 'Feed unavailable'
      : loading
        ? 'Checking reports…'
        : 'No reports yet'

  async function submitReport(event) {
    event.preventDefault()
    setFormError('')
    try {
      await onSubmit({ area_or_route: area.trim(), report_type: type, note: note.trim() })
      setArea('')
      setSelectedArea(null)
      setNote('')
    } catch (submitError) {
      setFormError(submitError.message)
    }
  }

  return (
    <section className="reports-panel glass-card" id="commuter-reports-section">
      <header className="panel-heading">
        <div>
          <span className="overline">From the road</span>
          <h2>Commuter pulse</h2>
        </div>
        <span className={`live-badge${live ? ' is-live' : ''}`}>
          <i /> {error ? 'OFFLINE' : live ? 'LIVE' : 'CONNECTING'}
        </span>
      </header>

      <form className="report-form" onSubmit={submitReport}>
        <LocationAutocomplete
          label="Area or route"
          placeholder="Search a Karachi area or enter a route"
          value={area}
          selected={Boolean(selectedArea)}
          required
          maxLength={120}
          onChange={(value) => {
            setArea(value)
            setSelectedArea(null)
          }}
          onSelect={(place) => {
            setArea(place.address || place.label)
            setSelectedArea(place)
          }}
        />
        <div className="report-type-choices" role="radiogroup" aria-label="Choose a commuter update">
          {REPORT_TYPES.map((item) => (
            <button
              type="button"
              role="radio"
              aria-checked={type === item.value}
              className={`report-type-choice report-type-choice--${item.tone}${type === item.value ? ' is-selected' : ''}`}
              key={item.value}
              onClick={() => setType(item.value)}
              disabled={posting}
            >
              <Icon name={item.icon} />{item.label}
            </button>
          ))}
        </div>
        <div className="report-form__row">
          <button className="report-submit" type="submit" disabled={posting}>
            {posting ? 'Sending…' : 'Share update'}
          </button>
        </div>
        <label className="sr-only" htmlFor="report-note">Optional note</label>
        <input
          id="report-note"
          type="text"
          placeholder="Quick note (optional)"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={180}
        />
        {formError && <p className="field-error" role="alert">{formError}</p>}
      </form>

      <div className="feed-heading"><span>Latest reports</span><span>{reports.length > 0 ? `${reports.length} updates · ${freshness}` : freshness}</span></div>
      <div className="report-feed" aria-live="polite">
        {loading && !reports.length && <div className="report-skeleton"><span /><span /><span /></div>}
        {reports.map((report) => {
          const definition = REPORT_TYPES.find((item) => item.value === report.report_type)
          return (
            <article className="report-item" key={report.id}>
              <span className={`report-item__signal report-item__signal--${definition?.tone || 'green'}`}>
                <Icon name={report.report_type === 'normal' ? 'route' : 'alert'} />
              </span>
              <div className="report-item__body">
                <div className="report-item__top">
                  <strong>{report.area_or_route}</strong>
                  <time>{formatRelativeTime(report.created_at)}</time>
                </div>
                <span className={`report-type report-type--${definition?.tone || 'green'}`}>
                  {definition?.label || report.report_type}
                </span>
                {report.local_only && <small>Saved on this device only</small>}
                {report.note && <p>{report.note}</p>}
              </div>
            </article>
          )
        })}
        {!reports.length && !loading && <p className="feed-empty">No commuter updates yet. Share the first one.</p>}
      </div>
      <p className="report-footnote">{error || 'Community-submitted updates. Please use your judgement.'}</p>
    </section>
  )
}
