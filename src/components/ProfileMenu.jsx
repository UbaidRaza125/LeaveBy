import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export default function ProfileMenu({ email, variant, onSignOut, signingOut }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function signOut() {
    setOpen(false)
    onSignOut()
  }

  return (
    <div className={`profile-menu profile-menu--${variant}`} ref={menuRef}>
      <button
        type="button"
        className="profile-menu__trigger"
        aria-label={open ? 'Close profile menu' : 'Open profile menu'}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="profile-menu__avatar"><Icon name="user" /></span>
        {variant === 'navbar' && (
          <span className="profile-menu__indicator"><Icon name="chevron" /></span>
        )}
        {variant === 'sidebar' && <span className="profile-menu__trigger-email" title={email}>{email}</span>}
        {variant === 'sidebar' && <Icon name="chevron" className="profile-menu__chevron" />}
      </button>
      {open && (
        <div className="profile-menu__dropdown" role="menu">
          <span className="profile-menu__email" title={email}>{email}</span>
          <button type="button" role="menuitem" onClick={signOut} disabled={signingOut}>
            <Icon name="logout" />
            {signingOut ? 'Signing out…' : 'Logout'}
          </button>
        </div>
      )}
    </div>
  )
}
