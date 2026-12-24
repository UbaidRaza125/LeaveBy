import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { askGemini } from '../lib/gemini'
import Icon from './Icon'

const WELCOME_MESSAGE = 'Assalam-o-alaikum! Karachi ke safar ke bare mein Urdu ya Roman Urdu mein poochhein.'

const STARTER_PROMPTS = [
  'Gulshan se Saddar jana hai, sasti sawari?',
  'Mujhe Urdu mein route suggest karo',
]

export default function AssistantDrawer({ open, onClose, routeContext }) {
  const [messages, setMessages] = useState([
    { role: 'model', text: WELCOME_MESSAGE },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const composerRef = useRef(null)
  const endOfMessagesRef = useRef(null)
  const apiConfigured = Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim())

  useEffect(() => {
    if (!open) return undefined

    const previousFocus = document.activeElement
    composerRef.current?.focus()

    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [open, onClose])

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy, error])

  async function requestReply(conversation) {
    setError('')
    setBusy(true)
    try {
      const response = await askGemini(conversation, routeContext)
      setMessages((current) => [...current, { role: 'model', text: response }])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  function sendMessage(event) {
    event.preventDefault()
    const text = input.trim()
    if (!text || busy || !apiConfigured) return

    const nextMessages = [...messages, { role: 'user', text }]
    setMessages(nextMessages)
    setInput('')
    if (composerRef.current) composerRef.current.style.height = ''
    void requestReply(nextMessages)
  }

  function startNewChat() {
    if (busy) return
    setMessages([{ role: 'model', text: WELCOME_MESSAGE }])
    setInput('')
    setError('')
    if (composerRef.current) composerRef.current.style.height = ''
    composerRef.current?.focus()
  }

  function selectStarterPrompt(prompt) {
    setInput(prompt)
    composerRef.current?.focus()
  }

  function handleComposerChange(event) {
    setInput(event.target.value)
    event.target.style.height = 'auto'
    event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`
  }

  function handleComposerKeyDown(event) {
    if (
      event.key === 'Enter'
      && !event.shiftKey
      && !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  if (!open) return null

  return (
    <div className="assistant-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <aside className="assistant-drawer" role="dialog" aria-modal="true" aria-labelledby="assistant-title">
        <header className="assistant-header">
          <div className="assistant-avatar"><Icon name="message" /></div>
          <div className="assistant-header__copy">
            <span className="overline">LeaveBy AI</span>
            <h2 id="assistant-title">Ask AI</h2>
            <p>Karachi commute help · Urdu &amp; Roman Urdu</p>
          </div>
          <button className="assistant-new-chat" type="button" onClick={startNewChat} disabled={busy}>
            <Icon name="plus" /> New chat
          </button>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close assistant"><Icon name="close" /></button>
        </header>
        <div className="assistant-status" role="status">
          <span className={apiConfigured ? 'live-dot' : 'status-dot status-dot--amber'} />
          {apiConfigured ? 'Ready for your question' : 'Gemini key not configured'}
        </div>
        {!apiConfigured && (
          <div className="assistant-key-note">
            Add <code>VITE_GEMINI_API_KEY</code> to the root <code>.env</code> and restart Vite.
            Demo note: a Vite-prefixed key is exposed in the browser bundle.
          </div>
        )}
        <div className="assistant-messages" role="log" aria-label="AI conversation" aria-live="polite" aria-relevant="additions text">
          {messages.map((message, index) => (
            <div className={`chat-message chat-message--${message.role}`} key={`${message.role}-${index}`}>
              <span className="chat-message__author">{message.role === 'user' ? 'You' : 'Saathi'}</span>
              {message.role === 'model' ? <ReactMarkdown>{message.text}</ReactMarkdown> : message.text}
            </div>
          ))}
          {busy && (
            <div className="chat-message chat-message--model chat-message--typing" role="status" aria-label="Saathi is replying">
              <i /><i /><i />
            </div>
          )}
          {error && (
            <div className="assistant-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => void requestReply(messages)} disabled={busy || !apiConfigured}>
                Try again
              </button>
            </div>
          )}
          <div ref={endOfMessagesRef} />
        </div>
        {messages.length === 1 && apiConfigured && (
          <div className="assistant-starters">
            {STARTER_PROMPTS.map((prompt) => (
              <button type="button" key={prompt} onClick={() => selectStarterPrompt(prompt)}>{prompt}</button>
            ))}
          </div>
        )}
        <form className="assistant-compose" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="assistant-question">Ask in Urdu or Roman Urdu</label>
          <textarea
            ref={composerRef}
            id="assistant-question"
            rows="1"
            placeholder={apiConfigured ? 'Urdu ya Roman Urdu mein poochhein…' : 'Gemini key configure karke chat shuru karein'}
            value={input}
            onChange={handleComposerChange}
            onKeyDown={handleComposerKeyDown}
            maxLength={500}
            disabled={!apiConfigured || busy}
          />
          <button type="submit" className="assistant-send" aria-label="Send message" disabled={!apiConfigured || busy || !input.trim()}>
            <Icon name="send" />
          </button>
        </form>
        <div className="assistant-compose-hint">
          <span>Enter sends · Shift + Enter for a new line</span>
          <span>{input.length}/500</span>
        </div>
        <p className="assistant-disclaimer">AI suggestions are estimates, not live traffic or transit data.</p>
      </aside>
    </div>
  )
}
