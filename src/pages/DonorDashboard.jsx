import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import { Plus, Package, Users, Clock, CheckCircle2, Trash2, MapPin, BarChart3 } from 'lucide-react'
import Navbar from '../components/Navbar'
import DonateModal from '../components/DonateModal'
import { supabase, timeAgo } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

// Custom marker icon — donor (green)
const donorIcon = L.divIcon({
  className: '',
  html: `<div style="width:36px;height:36px;background:#2d5a1b;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px rgba(45,90,27,0.4);border:3px solid white">
    <span style="transform:rotate(45deg);font-size:14px">📍</span>
  </div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
})

// Listing card marker
const listingIcon = (remaining) => L.divIcon({
  className: '',
  html: `<div style="background:#e07833;color:white;border-radius:12px;padding:4px 10px;font-size:12px;font-weight:700;font-family:Plus Jakarta Sans,sans-serif;box-shadow:0 3px 10px rgba(224,120,51,0.4);border:2px solid white;white-space:nowrap">${remaining} left</div>`,
  iconSize: [60, 28],
  iconAnchor: [30, 28],
})

export default function DonorDashboard() {
  const { user, profile } = useAuth()
  const [location, setLocation] = useState(null)
  const [listings, setListings] = useState([])
  const [showDonate, setShowDonate] = useState(false)
  const [loadingListings, setLoadingListings] = useState(true)

  // Get user geolocation
  useEffect(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported')
      // Default to Kathmandu
      setLocation({ lat: 27.7172, lng: 85.3240 })
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {
        toast('Location access denied — using default', { icon: '📍' })
        setLocation({ lat: 27.7172, lng: 85.3240 })
      }
    )
  }, [])

  // Fetch donor listings
  const fetchListings = useCallback(async () => {
    setLoadingListings(true)
    const { data, error } = await supabase
      .from('food_listings')
      .select('*, food_claims(id, people_count, receiver_contact, created_at)')
      .eq('donor_id', user.id)
      .order('created_at', { ascending: false })
    if (!error) setListings(data || [])
    setLoadingListings(false)
  }, [user.id])

  useEffect(() => { fetchListings() }, [fetchListings])

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('donor-listings')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'food_listings',
        filter: `donor_id=eq.${user.id}`,
      }, () => { fetchListings() })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [user.id, fetchListings])

  async function deleteListing(id) {
    if (!confirm('Remove this food listing?')) return
    const { error } = await supabase.from('food_listings').delete().eq('id', id)
    if (error) { toast.error('Failed to remove listing'); return }
    toast.success('Listing removed')
    fetchListings()
  }

  const active = listings.filter(l => l.status === 'available')
  const claimed = listings.filter(l => l.status === 'claimed')

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.layout}>
        {/* ── SIDEBAR ── */}
        <aside style={styles.sidebar}>
          <div style={styles.sideHead}>
            <div>
              <h2 style={styles.sideTitle}>Donor Dashboard</h2>
              <p style={styles.sideSub}>Manage your food donations</p>
            </div>
            <button className="btn btn-orange btn-sm" onClick={() => setShowDonate(true)}>
              <Plus size={16} /> Donate
            </button>
          </div>

          {/* Stats */}
          <div style={styles.statsRow}>
            {[
              { icon: <Package size={18} />, val: active.length, label: 'Active', color: '#2d5a1b', bg: 'var(--green-pale)' },
              { icon: <CheckCircle2 size={18} />, val: claimed.length, label: 'Claimed', color: '#e07833', bg: 'var(--orange-pale)' },
              { icon: <Users size={18} />, val: listings.reduce((s, l) => s + l.total_people, 0), label: 'Served', color: '#6b6b56', bg: 'var(--cream-dark)' },
            ].map(s => (
              <div key={s.label} style={{ ...styles.statCard, background: s.bg }}>
                <div style={{ color: s.color }}>{s.icon}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <hr className="divider" />

          {/* Listings */}
          <div style={styles.listingsHead}>
            <h3 style={styles.listingsTitle}>Your Listings</h3>
            <span style={styles.listingsCount}>{listings.length}</span>
          </div>

          <div style={styles.listingsScroll} className="scroll-list">
            {loadingListings ? (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <div className="spinner" style={{ borderColor: 'rgba(45,90,27,0.2)', borderTopColor: 'var(--green-main)', margin: '0 auto' }} />
              </div>
            ) : listings.length === 0 ? (
              <div className="empty-state">
                <Package size={48} />
                <p style={{ fontWeight: 600, color: 'var(--text-mid)' }}>No donations yet</p>
                <p style={{ fontSize: '0.85rem', marginTop: 4 }}>Click "Donate" to share your first meal</p>
              </div>
            ) : (
              listings.map(l => (
                <DonorListingCard key={l.id} listing={l} onDelete={deleteListing} />
              ))
            )}
          </div>
        </aside>

        {/* ── MAP ── */}
        <main style={styles.mapArea}>
          <div style={styles.mapHeader}>
            <div style={styles.mapTitle}>
              <span className="status-dot live" />
              Live Map — Your Location & Donations
            </div>
          </div>
          {location ? (
            <MapContainer
              center={[location.lat, location.lng]}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {/* Donor location */}
              <Marker position={[location.lat, location.lng]} icon={donorIcon}>
                <Popup>
                  <strong>📍 Your Location</strong><br />
                  {profile?.name}
                </Popup>
              </Marker>
              <Circle center={[location.lat, location.lng]} radius={300} color="#2d5a1b" fillOpacity={0.06} />

              {/* Active food listings */}
              {active.map(l => (
                <Marker key={l.id} position={[l.lat, l.lng]} icon={listingIcon(l.remaining_people)}>
                  <Popup>
                    <strong>🍽 {l.description}</strong><br />
                    For {l.remaining_people} people · {timeAgo(l.created_at)}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div style={styles.mapLoading}>
              <div className="spinner" style={{ borderColor: 'rgba(45,90,27,0.2)', borderTopColor: 'var(--green-main)' }} />
              <p style={{ marginTop: 12, color: 'var(--text-light)' }}>Getting your location…</p>
            </div>
          )}
        </main>
      </div>

      {showDonate && location && (
        <DonateModal location={location} onClose={() => setShowDonate(false)} onSuccess={fetchListings} />
      )}
      {showDonate && !location && (
        toast.error('Waiting for location…') && setShowDonate(false)
      )}
    </div>
  )
}

function DonorListingCard({ listing, onDelete }) {
  const isActive = listing.status === 'available'
  return (
    <div style={{ ...styles.listingCard, opacity: isActive ? 1 : 0.72 }}>
      {listing.photo_url && (
        <img src={listing.photo_url} alt="food" style={styles.listingImg} />
      )}
      <div style={styles.listingBody}>
        <div style={styles.listingTop}>
          <span className={`badge ${isActive ? 'badge-green' : 'badge-orange'}`}>
            {isActive ? '🟢 Live' : '✅ Claimed'}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} /> {timeAgo(listing.created_at)}
          </span>
        </div>
        <p style={styles.listingDesc}>{listing.description}</p>
        <div style={styles.listingMeta}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--text-mid)' }}>
            <Users size={12} /> {listing.remaining_people}/{listing.total_people} remaining
          </span>
        </div>
        {/* Claims */}
        {listing.food_claims?.length > 0 && (
          <div style={styles.claimsSection}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Claims ({listing.food_claims.length})
            </p>
            {listing.food_claims.map(c => (
              <div key={c.id} style={styles.claimRow}>
                <span>👤 {c.people_count} person{c.people_count > 1 ? 's' : ''}</span>
                <span style={{ color: 'var(--text-light)' }}>{c.receiver_contact}</span>
              </div>
            ))}
          </div>
        )}
        {isActive && (
          <button
            className="btn btn-sm"
            style={{ marginTop: 10, background: 'var(--red-pale)', color: 'var(--red)', border: 'none', padding: '6px 14px' }}
            onClick={() => onDelete(listing.id)}
          >
            <Trash2 size={13} /> Remove
          </button>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', background: 'var(--cream)' },
  layout: { display: 'flex', flex: 1, overflow: 'hidden' },

  sidebar: {
    width: 360, background: 'var(--white)',
    borderRight: '1.5px solid var(--cream-dark)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
  },
  sideHead: {
    padding: '20px 20px 16px',
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    borderBottom: '1.5px solid var(--cream-dark)',
  },
  sideTitle: { fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--green-dark)' },
  sideSub: { fontSize: '0.82rem', color: 'var(--text-light)', marginTop: 2 },

  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, padding: '16px 20px' },
  statCard: { borderRadius: 14, padding: '14px 10px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },

  listingsHead: { padding: '12px 20px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  listingsTitle: { fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-dark)' },
  listingsCount: {
    background: 'var(--cream-dark)', color: 'var(--text-mid)',
    borderRadius: 99, padding: '2px 10px', fontSize: '0.78rem', fontWeight: 700,
  },
  listingsScroll: { flex: 1, overflowY: 'auto', padding: '0 20px 20px' },

  listingCard: {
    border: '1.5px solid var(--cream-dark)', borderRadius: 16,
    overflow: 'hidden', marginBottom: 14, background: 'var(--cream)',
    transition: 'var(--transition)',
  },
  listingImg: { width: '100%', height: 120, objectFit: 'cover', display: 'block' },
  listingBody: { padding: '12px 14px' },
  listingTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  listingDesc: { fontSize: '0.88rem', color: 'var(--text-dark)', fontWeight: 500, marginBottom: 8 },
  listingMeta: { display: 'flex', gap: 8 },

  claimsSection: {
    marginTop: 12, padding: '10px 12px',
    background: 'var(--white)', borderRadius: 10,
    border: '1px solid var(--cream-dark)',
  },
  claimRow: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: '0.8rem', color: 'var(--text-mid)',
    padding: '4px 0', borderBottom: '1px solid var(--cream-dark)',
  },

  mapArea: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  mapHeader: {
    padding: '12px 20px',
    borderBottom: '1.5px solid var(--cream-dark)',
    background: 'var(--white)',
  },
  mapTitle: {
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-mid)',
  },
  mapLoading: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
}
