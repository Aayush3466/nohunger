import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X, Leaf } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/')
      toast.success('Signed out successfully')
    } catch {
      toast.error('Failed to sign out')
    }
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo */}
        <Link to={profile ? (profile.role === 'donor' ? '/donor' : '/receiver') : '/'} style={styles.logo}>
          <div style={styles.logoIcon}>
            <Leaf size={18} color="white" />
          </div>
          <span style={styles.logoText}>NoHunger</span>
        </Link>

        {/* Right side */}
        <div style={styles.right}>
          {profile && (
            <>
              <div style={styles.profileChip}>
                <div style={{ ...styles.avatar, background: profile.role === 'donor' ? '#2d5a1b' : '#e07833' }}>
                  {profile.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={styles.profileName}>{profile.name}</div>
                  <div style={styles.profileRole}>{profile.role === 'donor' ? '🌿 Donor' : '🤲 Receiver'}</div>
                </div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <LogOut size={15} />
                Sign out
              </button>
            </>
          )}
          {!profile && (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Log in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 200,
    background: 'rgba(253,247,238,0.92)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1.5px solid var(--cream-dark)',
  },
  inner: {
    maxWidth: 1280,
    margin: '0 auto',
    padding: '0 24px',
    height: 64,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
  },
  logoIcon: {
    width: 36, height: 36,
    borderRadius: 10,
    background: 'var(--green-main)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.3rem',
    fontWeight: 700,
    color: 'var(--green-dark)',
    letterSpacing: '-0.02em',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  profileChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '6px 14px 6px 6px',
    background: 'var(--cream-dark)',
    borderRadius: 99,
  },
  avatar: {
    width: 32, height: 32,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'white',
    fontWeight: 700,
    fontSize: '0.85rem',
  },
  profileName: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-dark)',
    lineHeight: 1.2,
  },
  profileRole: {
    fontSize: '0.72rem',
    color: 'var(--text-light)',
  },
}
