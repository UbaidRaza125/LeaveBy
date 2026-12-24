import { useEffect, useRef, useState } from 'react'
import { searchPhoton } from '../lib/commute'
import Icon from './Icon'

export default function LocationAutocomplete({
  label,
  value,
  selected,
  placeholder,
  onChange,
  onSelect,
  action,
  fieldError,
  required = false,
  maxLength,
}) {
  const [searchState, setSearchState] = useState({ query: '', results: [], loading: false, error: '' })
  const requestId = useRef(0)

  useEffect(() => {
    const currentRequest = ++requestId.current
    const query = value.trim()
    if (selected || query.length < 3) return undefined

    const controller = new AbortController()
    const timerId = setTimeout(async () => {
      setSearchState({ query, results: [], loading: true, error: '' })
      try {
        const places = await searchPhoton(query, controller.signal)
        if (currentRequest === requestId.current) {
          setSearchState({ query, results: places, loading: false, error: '' })
        }
      } catch (requestError) {
        if (requestError.name !== 'AbortError' && currentRequest === requestId.current) {
          setSearchState({ query, results: [], loading: false, error: requestError.message })
        }
      }
    }, 320)

    return () => {
      clearTimeout(timerId)
      controller.abort()
    }
  }, [selected, value])

  const query = value.trim()
  const stateMatchesQuery = !selected && searchState.query === query
  const results = stateMatchesQuery ? searchState.results : []
  const loading = stateMatchesQuery && searchState.loading
  const error = stateMatchesQuery ? searchState.error : ''

  return (
    <div className="location-field">
      <div className="field-label">
        <span className="field-label__row"><span>{label}</span>{action}</span>
        <div className={`location-input${selected ? ' location-input--selected' : ''}`}>
          <Icon name="pin" />
          <input
            type="text"
            value={value}
            placeholder={placeholder}
            aria-label={label}
            autoComplete="off"
            aria-autocomplete="list"
            required={required}
            maxLength={maxLength}
            onChange={(event) => onChange(event.target.value)}
          />
          {loading && <span className="input-spinner" aria-label="Searching" />}
        </div>
      </div>

      {loading && !results.length && (
        <div className="suggestion-list suggestion-list--skeleton" aria-label="Loading places">
          <span /><span /><span />
        </div>
      )}
      {!loading && results.length > 0 && (
        <div className="suggestion-list" role="listbox" aria-label={`${label} suggestions`}>
          {results.map((place) => (
            <button
              className="suggestion-item"
              type="button"
              role="option"
              aria-selected="false"
              key={place.id}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onSelect(place)
                setSearchState({ query: value.trim(), results: [], loading: false, error: '' })
              }}
            >
              <span className="suggestion-item__icon"><Icon name="pin" /></span>
              <span className="suggestion-item__text">
                <strong>{place.label}</strong>
                <small>{place.detail || 'Karachi, Pakistan'}</small>
              </span>
            </button>
          ))}
        </div>
      )}
      {!loading && !error && stateMatchesQuery && query.length >= 3 && !results.length && (
        <span className="field-hint location-no-results" role="status">No Karachi suggestions found. Try a more specific area.</span>
      )}
      {error && <span className="field-error" role="alert">{error}</span>}
      {fieldError && <span className="field-error" role="alert">{fieldError}</span>}
    </div>
  )
}
