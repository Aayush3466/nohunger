import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Signup() {
  const { signUp } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'donor' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  function update(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { name, email, phone, password, role } = form
    if (!name || !email || !phone || !password) { toast.error('Please fill all fields'); return }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await signUp({ email, password, name, phone, role })
      toast.success(`Account created! Welcome to NoHunger 🌱`)
    } catch (err) {
      toast.error(err.message || 'Sign up failed')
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
          <h2 style={styles.leftTitle}>Be the reason someone eats today.</h2>
          <p style={styles.leftSub}>
            A free platform connecting food donors with receivers in your neighborhood. Zero waste. Real impact.
          </p>
          <div style={styles.roleCards}>
            <div style={styles.roleCard}>
              <span style={{ fontSize: '2rem' }}>🌿</span>
              <div>
                <div style={{ fontWeight: 700, color: 'white', marginBottom: 4 }}>Donor</div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>Share extra food from home, events, or restaurants</div>
              </div>
            </div>
            <div style={styles.roleCard}>
              <span style={{ fontSize: '2rem' }}>🤲</span>
              <div>
                <div style={{ fontWeight: 700, color: 'white', marginBottom: 4 }}>Receiver</div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>Find free food nearby from generous community members</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.formCard}>
          <h1 style={styles.title}>Create your account</h1>
          <p style={styles.sub}>Join the NoHunger community today</p>

          {/* Role toggle */}
          <div style={styles.roleToggle}>
            {[
              { value: 'donor', label: '🌿 I want to Donate' },
              { value: 'receiver', label: '🤲 I need Food' },
            ].map(r => (
              <button
                key={r.value} type="button"
                style={{
                  ...styles.roleBtn,
                  ...(form.role === r.value ? styles.roleBtnActive : {}),
                }}
                onClick={() => setForm(f => ({ ...f, role: r.value }))}
              >
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <div style={styles.inputWrap}>
                <User size={16} style={styles.inputIcon} />
                <input name="name" value={form.name} onChange={update} className="form-input" placeholder="Ramesh Sharma" style={{ paddingLeft: 40 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <div style={styles.inputWrap}>
                <Mail size={16} style={styles.inputIcon} />
                <input name="email" type="email" value={form.email} onChange={update} className="form-input" placeholder="you@email.com" style={{ paddingLeft: 40 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone number</label>
              <div style={styles.inputWrap}>
                <Phone size={16} style={styles.inputIcon} />
                <input name="phone" value={form.phone} onChange={update} className="form-input" placeholder="+977 98XXXXXXXX" style={{ paddingLeft: 40 }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={styles.inputWrap}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  name="password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={update}
                  className="form-input" placeholder="Min. 6 characters"
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                />
                <button type="button" style={styles.eyeBtn} onClick={() => setShowPass(v => !v)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? <div className="spinner" /> : `Create ${form.role === 'donor' ? 'Donor' : 'Receiver'} Account`}
            </button>
          </form>

          <p style={styles.switchText}>
            Already have an account?{' '}
            <Link to="/login" style={styles.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex' },
  left: {
    flex: 1, background: 'linear-gradient(160deg, var(--green-dark) 0%, var(--green-main) 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 60,
  },
  leftContent: { maxWidth: 380 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 48 },
  logoIcon: {
    width: 40, height: 40, borderRadius: 12,
    background: 'rgba(255,255,255,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: { fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'white' },
  leftTitle: {
    fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800,
    color: 'white', lineHeight: 1.2, marginBottom: 16,
  },
  leftSub: { fontSize: '0.92rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, marginBottom: 36 },
  roleCards: { display: 'flex', flexDirection: 'column', gap: 12 },
  roleCard: {
    padding: '14px 18px', background: 'rgba(255,255,255,0.08)',
    borderRadius: 14, display: 'flex', gap: 14, alignItems: 'flex-start',
    border: '1.5px solid rgba(255,255,255,0.1)',
  },
  right: {
    flex: 1, background: 'var(--cream)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 40, overflowY: 'auto',
  },
  formCard: {
    width: '100%', maxWidth: 440,
    background: 'var(--white)', borderRadius: 24,
    padding: '36px 40px', boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--cream-dark)',
  },
  title: { fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 6 },
  sub: { fontSize: '0.9rem', color: 'var(--text-light)', marginBottom: 28 },
  roleToggle: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28,
  },
  roleBtn: {
    padding: '12px 8px', borderRadius: 12, border: '2px solid var(--cream-dark)',
    background: 'var(--cream)', fontSize: '0.88rem', fontWeight: 600,
    cursor: 'pointer', transition: 'var(--transition)', color: 'var(--text-mid)',
    fontFamily: 'var(--font-body)',
  },
  roleBtnActive: {
    border: '2px solid var(--green-main)', background: 'var(--green-pale)',
    color: 'var(--green-dark)',
  },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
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
