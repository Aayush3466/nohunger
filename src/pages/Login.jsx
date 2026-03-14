import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  function update(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return }
    setLoading(true)
    try {
      const { user } = await signIn(form)
      // Profile fetch is handled in AuthContext, route handled in App.jsx
      toast.success('Welcome back!')
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}><Leaf size={20} color="white" /></div>
            <span style={styles.logoText}>NoHunger</span>
          </div>
          <h2 style={styles.leftTitle}>Every meal shared<br />is a life changed.</h2>
          <p style={styles.leftSub}>Join our community turning surplus food into community strength — one donation at a time.</p>
          <div style={styles.leftStats}>
            {['🌿 Free forever', '📍 Live location map', '⚡ Real-time updates'].map(s => (
              <div key={s} style={styles.leftStat}>{s}</div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.formCard}>
          <h1 style={styles.title}>Welcome back</h1>
          <p style={styles.sub}>Sign in to your NoHunger account</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={styles.inputWrap}>
                <Mail size={16} style={styles.inputIcon} />
                <input
                  name="email" type="email" value={form.email} onChange={update}
                  className="form-input" placeholder="you@email.com"
                  style={{ paddingLeft: 40 }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={styles.inputWrap}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  name="password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={update}
                  className="form-input" placeholder="••••••••"
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                />
                <button type="button" style={styles.eyeBtn} onClick={() => setShowPass(v => !v)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? <div className="spinner" /> : 'Sign In'}
            </button>
          </form>

          <p style={styles.switchText}>
            Don't have an account?{' '}
            <Link to="/signup" style={styles.link}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex' },
  left: {
    flex: 1, background: 'var(--green-dark)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 60,
  },
  leftContent: { maxWidth: 360 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 48 },
  logoIcon: {
    width: 40, height: 40, borderRadius: 12,
    background: 'rgba(255,255,255,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700,
    color: 'white',
  },
  leftTitle: {
    fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 800,
    color: 'white', lineHeight: 1.2, marginBottom: 20,
  },
  leftSub: { fontSize: '0.95rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, marginBottom: 40 },
  leftStats: { display: 'flex', flexDirection: 'column', gap: 12 },
  leftStat: {
    padding: '10px 16px', background: 'rgba(255,255,255,0.08)',
    borderRadius: 10, color: 'rgba(255,255,255,0.8)',
    fontSize: '0.88rem', fontWeight: 500,
  },
  right: {
    flex: 1, background: 'var(--cream)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 40,
  },
  formCard: {
    width: '100%', maxWidth: 420,
    background: 'var(--white)', borderRadius: 24,
    padding: 40, boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--cream-dark)',
  },
  title: { fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 6 },
  sub: { fontSize: '0.9rem', color: 'var(--text-light)', marginBottom: 32 },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', pointerEvents: 'none' },
  eyeBtn: {
    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)',
    display: 'flex', alignItems: 'center',
  },
  switchText: { textAlign: 'center', marginTop: 24, fontSize: '0.9rem', color: 'var(--text-light)' },
  link: { color: 'var(--green-main)', fontWeight: 600, textDecoration: 'none' },
}
