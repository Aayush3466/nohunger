import { Link } from 'react-router-dom'
import { Leaf, MapPin, Clock, Users, ArrowRight, Heart } from 'lucide-react'

export default function Landing() {
  return (
    <div style={styles.page}>
      {/* ── NAV ── */}
      <nav style={styles.nav}>
        <div style={styles.navInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}><Leaf size={18} color="white" /></div>
            <span style={styles.logoText}>NoHunger</span>
          </div>
          <div style={styles.navLinks}>
            <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link to="/signup" className="btn btn-orange btn-sm">Join Free</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={styles.hero}>
        <div style={styles.heroBg} />
        <div style={styles.heroContent}>
          <div style={styles.heroEyebrow}>
            <span className="status-dot live" />
            UN SDG 2 — Zero Hunger
          </div>
          <h1 style={styles.heroTitle}>
            Turn your extra food<br />
            into someone's<br />
            <em style={styles.heroEm}>next meal.</em>
          </h1>
          <p style={styles.heroSub}>
            Real-time food sharing platform connecting donors with<br />
            receivers in your neighborhood. No food wasted, ever.
          </p>
          <div style={styles.heroCta}>
            <Link to="/signup?role=donor" className="btn btn-orange btn-lg">
              Donate Food
              <ArrowRight size={18} />
            </Link>
            <Link to="/signup?role=receiver" className="btn btn-ghost btn-lg">
              Find Food Near Me
            </Link>
          </div>
          <div style={styles.heroStats}>
            {[
              { n: '2.3B', l: 'Meals wasted daily' },
              { n: '828M', l: 'People hungry' },
              { n: '∞', l: 'Community sharing' },
            ].map(s => (
              <div key={s.l} style={styles.statItem}>
                <span style={styles.statNum}>{s.n}</span>
                <span style={styles.statLabel}>{s.l}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={styles.heroVisual}>
          <div style={styles.mapMock}>
            <div style={styles.mapGrid} />
            {[
              { top: '30%', left: '40%', color: '#2d5a1b' },
              { top: '55%', left: '60%', color: '#2d5a1b' },
              { top: '45%', left: '25%', color: '#e07833' },
              { top: '65%', left: '45%', color: '#e07833' },
            ].map((p, i) => (
              <div key={i} style={{ ...styles.mapPin, top: p.top, left: p.left }}>
                <div style={{ ...styles.pinDot, background: p.color }} />
                <div style={{ ...styles.pinRing, borderColor: p.color }} />
              </div>
            ))}
            <div style={styles.mapCard}>
              <div style={{ fontSize: '1.4rem' }}>🍛</div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1a1a0e' }}>Dal & Rice</div>
                <div style={{ fontSize: '0.72rem', color: '#6b6b56' }}>for 4 · 0.3km · 5m ago</div>
              </div>
              <div style={styles.mapCardBtn}>Get</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={styles.how}>
        <div style={styles.container}>
          <div style={styles.sectionHead}>
            <div style={styles.tag}>How it works</div>
            <h2 style={styles.sectionTitle}>Three steps.<br />Zero hunger.</h2>
          </div>
          <div style={styles.steps}>
            {[
              {
                icon: '🙋',
                step: '01',
                title: 'Sign up as donor or receiver',
                desc: 'Create your free account in 60 seconds. Choose your role — you can always switch.',
              },
              {
                icon: '📍',
                step: '02',
                title: 'Donors list their extra food live',
                desc: 'Add a photo, description, portion size, and your contact. Goes live on the map instantly.',
              },
              {
                icon: '🤝',
                step: '03',
                title: 'Receivers claim & collect',
                desc: 'Browse nearby listings by distance and time. Claim your portion — the map updates in real time.',
              },
            ].map((s, i) => (
              <div key={i} style={styles.stepCard}>
                <div style={styles.stepEmoji}>{s.icon}</div>
                <div style={styles.stepNum}>{s.step}</div>
                <h3 style={styles.stepTitle}>{s.title}</h3>
                <p style={styles.stepDesc}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={styles.features}>
        <div style={styles.container}>
          <div style={styles.featGrid}>
            {[
              { icon: <MapPin size={22} />, title: 'Live Map', desc: 'See all available food donations in real time on an interactive map.' },
              { icon: <Clock size={22} />, title: 'Time-aware', desc: 'Food listings show how long ago they were posted to ensure freshness.' },
              { icon: <Users size={22} />, title: 'Portion control', desc: 'Claim exactly the portions you need — remainder stays available for others.' },
              { icon: <Heart size={22} />, title: 'Zero waste', desc: 'Every donated meal finds a home. Listings auto-remove when fully claimed.' },
            ].map((f, i) => (
              <div key={i} className="card" style={styles.featCard}>
                <div style={styles.featIcon}>{f.icon}</div>
                <h4 style={styles.featTitle}>{f.title}</h4>
                <p style={styles.featDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section style={styles.cta}>
        <div style={styles.ctaInner}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌍</div>
          <h2 style={styles.ctaTitle}>Ready to make a difference?</h2>
          <p style={styles.ctaSub}>Join thousands of community members sharing food every day.</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn btn-orange btn-lg">Get Started — It's Free</Link>
            <Link to="/login" className="btn btn-ghost btn-lg">Already have an account</Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={styles.footer}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={styles.logoIcon}><Leaf size={14} color="white" /></div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--green-dark)' }}>NoHunger</span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginTop: 8 }}>
          Built for UN SDG 2 — Zero Hunger · Community food sharing platform
        </p>
      </footer>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: 'var(--cream)' },

  // NAV
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(253,247,238,0.9)', backdropFilter: 'blur(16px)',
    borderBottom: '1.5px solid var(--cream-dark)',
  },
  navInner: {
    maxWidth: 1200, margin: '0 auto', padding: '0 28px',
    height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10 },
  logoIcon: {
    width: 34, height: 34, borderRadius: 10,
    background: 'var(--green-main)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700,
    color: 'var(--green-dark)', letterSpacing: '-0.02em',
  },
  navLinks: { display: 'flex', gap: 10 },

  // HERO
  hero: {
    minHeight: '88vh',
    display: 'flex', alignItems: 'center',
    maxWidth: 1200, margin: '0 auto',
    padding: '60px 28px',
    gap: 48,
    position: 'relative',
  },
  heroBg: {
    position: 'absolute', inset: 0,
    background: 'radial-gradient(ellipse at 70% 50%, rgba(74,124,63,0.06) 0%, transparent 60%)',
    pointerEvents: 'none',
  },
  heroContent: { flex: 1, maxWidth: 560, zIndex: 1 },
  heroEyebrow: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    fontSize: '0.82rem', fontWeight: 600, color: 'var(--green-main)',
    background: 'var(--green-pale)', padding: '6px 14px', borderRadius: 99,
    marginBottom: 28, letterSpacing: '0.04em', textTransform: 'uppercase',
  },
  heroTitle: {
    fontFamily: 'var(--font-display)', fontSize: 'clamp(2.6rem, 5vw, 3.8rem)',
    fontWeight: 800, color: 'var(--green-dark)', lineHeight: 1.12,
    marginBottom: 24, letterSpacing: '-0.02em',
  },
  heroEm: { color: 'var(--orange)', fontStyle: 'italic' },
  heroSub: {
    fontSize: '1.08rem', color: 'var(--text-mid)', lineHeight: 1.65,
    marginBottom: 36,
  },
  heroCta: { display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 48 },
  heroStats: {
    display: 'flex', gap: 32,
    paddingTop: 32, borderTop: '1.5px solid var(--cream-dark)',
  },
  statItem: { display: 'flex', flexDirection: 'column', gap: 2 },
  statNum: { fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--green-dark)' },
  statLabel: { fontSize: '0.78rem', color: 'var(--text-light)', fontWeight: 500 },

  // HERO VISUAL
  heroVisual: { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  mapMock: {
    width: 380, height: 380,
    background: '#e8f0e4',
    borderRadius: 24,
    position: 'relative', overflow: 'hidden',
    boxShadow: '0 24px 80px rgba(30,58,30,0.18)',
    border: '2px solid rgba(255,255,255,0.8)',
  },
  mapGrid: {
    position: 'absolute', inset: 0,
    backgroundImage: 'linear-gradient(rgba(45,90,27,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(45,90,27,0.06) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
  },
  mapPin: { position: 'absolute', transform: 'translate(-50%,-50%)' },
  pinDot: { width: 14, height: 14, borderRadius: '50%', position: 'relative', zIndex: 2 },
  pinRing: {
    position: 'absolute', top: '50%', left: '50%',
    transform: 'translate(-50%,-50%)',
    width: 28, height: 28, borderRadius: '50%',
    border: '2px solid',
    opacity: 0.35,
  },
  mapCard: {
    position: 'absolute', bottom: 24, left: 24, right: 24,
    background: 'white', borderRadius: 16,
    padding: '14px 16px',
    display: 'flex', alignItems: 'center', gap: 12,
    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
  },
  mapCardBtn: {
    marginLeft: 'auto', background: 'var(--green-main)',
    color: 'white', padding: '6px 16px', borderRadius: 99,
    fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
  },

  // HOW
  how: { padding: '100px 28px', background: 'var(--green-dark)' },
  container: { maxWidth: 1100, margin: '0 auto' },
  sectionHead: { textAlign: 'center', marginBottom: 60 },
  tag: {
    display: 'inline-block', background: 'rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    padding: '6px 16px', borderRadius: 99, marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 2.8rem)',
    color: 'white', fontWeight: 800,
  },
  steps: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: 24 },
  stepCard: {
    background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)',
    borderRadius: 20, padding: 32, position: 'relative',
  },
  stepEmoji: { fontSize: '2.5rem', marginBottom: 16 },
  stepNum: {
    position: 'absolute', top: 24, right: 24,
    fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 800,
    color: 'rgba(255,255,255,0.07)',
  },
  stepTitle: { fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: 10 },
  stepDesc: { fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.65 },

  // FEATURES
  features: { padding: '100px 28px', background: 'var(--cream)' },
  featGrid: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: 20 },
  featCard: { padding: 28 },
  featIcon: {
    width: 48, height: 48, borderRadius: 14,
    background: 'var(--green-pale)', color: 'var(--green-main)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
  },
  featTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 },
  featDesc: { fontSize: '0.88rem', color: 'var(--text-light)', lineHeight: 1.6 },

  // CTA
  cta: { padding: '100px 28px', background: 'var(--cream-dark)', textAlign: 'center' },
  ctaInner: { maxWidth: 600, margin: '0 auto' },
  ctaTitle: { fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800, color: 'var(--green-dark)', marginBottom: 16 },
  ctaSub: { fontSize: '1.05rem', color: 'var(--text-mid)', marginBottom: 36 },

  // FOOTER
  footer: { padding: '40px 28px', textAlign: 'center', borderTop: '1.5px solid var(--cream-dark)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
}
