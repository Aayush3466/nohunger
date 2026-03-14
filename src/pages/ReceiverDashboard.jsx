import { useState, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { Clock, MapPin, Users, Search, Package, CheckCircle2, Navigation } from 'lucide-react'
import Navbar from '../components/Navbar'
import ClaimModal from '../components/ClaimModal'
import { supabase, haversineDistance, timeAgo } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const receiverIcon = L.divIcon({
  className: '',
  html: `<div style="width:36px;height:36px;background:#e07833;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 12px rgba(224,120,51,0.4);border:3px solid white;font-size:16px">🤲</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
})

const foodMarkerIcon = (remaining, selected) => L.divIcon({
  className: '',
  html: `<div style="background:${selected ? '#1e3a1e' : '#2d5a1b'};color:white;border-radius:14px;padding:6px 12px;font-size:12px;font-weight:700;font-family:Plus Jakarta Sans,sans-serif;box-shadow:0 3px 10px rgba(45,90,27,${selected ? '0.6' : '0.35'});border:2px solid white;cursor:pointer;transform:${selected ? 'scale(1.15)' : 'scale(1)'};transition:all 0.2s;white-space:nowrap">🍽 ${remaining} left</div>`,
  iconSize: [80, 32],
  iconAnchor: [40, 32],
})

export default function ReceiverDashboard() {
  const { user, profile } = useAuth()
  const [location, setLocation] = useState(null)
  const [listings, setListings] = useState([])
  const [claims, setClaims] = useState([])
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('available') // 'available' | 'claimed'
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation({ lat: 27.7172, lng: 85.3240 })
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: 27.7172, lng: 85.3240 })
    )
  }, [])

  const fetchListings = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('food_listings')
      .select('*')
      .eq('status', 'available')
      .order('created_at', { ascending: false })
    if (!error) setListings(data || [])
    setLoading(false)
  }, [])

  const fetchClaims = useCallback(async () => {
    const { data } = await supabase
      .from('food_claims')
      .select('*, food_listings(*)')
      .eq('receiver_id', user.id)
      .order('created_at', { ascending: false })
    setClaims(data || [])
  }, [user.id])

  useEffect(() => {
    fetchListings()
    fetchClaims()
  }, [fetchListings, fetchClaims])

  // Real-time
  useEffect(() => {
    const channel = supabase
      .channel('receiver-feed')
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'food_listings',
      }, payload => {
        if (payload.eventType === 'DELETE' || payload.new?.status === 'claimed') {
          setListings(prev => prev.filter(l => l.id !== (payload.old?.id || payload.new?.id)))
        } else if (payload.eventType === 'UPDATE') {
          setListings(prev => prev.map(l => l.id === payload.new.id ? payload.new : l))
        } else if (payload.eventType === 'INSERT') {
          setListings(prev => [payload.new, ...prev])
        }
      })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  const withDistance = listings.map(l => ({
    ...l,
    distance: location ? haversineDistance(location.lat, location.lng, l.lat, l.lng) : null,
  }))

  const filtered = withDistance
    .filter(l => l.description.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999))

  function handleSuccess() {
    fetchListings()
    fetchClaims()
    setSelected(null)
  }

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.layout}>
        {/* ── SIDEBAR ── */}
        <aside style={styles.sidebar}>
          {/* Tabs */}
          <div style={styles.tabs}>
            {[
              { key: 'available', label: '🍽 Available', count: filtered.length },
              { key: 'claimed', label: '✅ My Claims', count: claims.length },
            ].map(t => (
              <button
                key={t.key}
                style={{ ...styles.tabBtn, ...(tab === t.key ? styles.tabBtnActive : {}) }}
                onClick={() => setTab(t.key)}
              >
                {t.label}
                <span style={{ ...styles.tabCount, ...(tab === t.key ? styles.tabCountActive : {}) }}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {tab === 'available' && (
            <>
              {/* Search */}
              <div style={styles.searchWrap}>
                <Search size={15} style={styles.searchIcon} />
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  style={styles.searchInput} placeholder="Search food..."
                />
              </div>

              {/* List */}
              <div style={styles.list} className="scroll-list">
                {loading ? (
                  <div style={{ padding: 32, textAlign: 'center' }}>
                    <div className="spinner" style={{ borderColor: 'rgba(45,90,27,0.2)', borderTopColor: 'var(--green-main)', margin: '0 auto' }} />
                    <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--text-light)' }}>Loading food near you…</p>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    <Package size={48} />
                    <p style={{ fontWeight: 600 }}>No food available right now</p>
                    <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Check back soon — listings update live!</p>
                  </div>
                ) : (
                  filtered.map(l => (
                    <FoodCard
                      key={l.id}
                      listing={l}
                      selected={selected?.id === l.id}
                      onClick={() => setSelected(l)}
                    />
                  ))
                )}
              </div>
            </>
          )}

          {tab === 'claimed' && (
            <div style={styles.list} className="scroll-list">
              {claims.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle2 size={48} />
                  <p style={{ fontWeight: 600 }}>No claims yet</p>
                  <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Browse available food and claim your first meal</p>
                </div>
              ) : (
                claims.map(c => <ClaimedCard key={c.id} claim={c} />)
              )}
            </div>
          )}
        </aside>

        {/* ── MAP ── */}
        <main style={styles.mapArea}>
          <div style={styles.mapHeader}>
            <div style={styles.mapTitle}>
              <span className="status-dot live" />
              Live Food Map
            </div>
            {location && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Navigation size={13} />
                Your location active
              </div>
            )}
          </div>

          {location ? (
            <MapContainer
              center={[location.lat, location.lng]}
              zoom={14}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {/* Receiver location */}
              <Marker position={[location.lat, location.lng]} icon={receiverIcon}>
                <Popup><strong>📍 You are here</strong><br />{profile?.name}</Popup>
              </Marker>

              {/* Food listings */}
              {filtered.map(l => (
                <Marker
                  key={l.id}
                  position={[l.lat, l.lng]}
                  icon={foodMarkerIcon(l.remaining_people, selected?.id === l.id)}
                  eventHandlers={{ click: () => setSelected(l) }}
                >
                  <Popup>
                    <div style={{ minWidth: 180 }}>
                      {l.photo_url && <img src={l.photo_url} alt="food" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }} />}
                      <strong>🍽 {l.description}</strong><br />
                      <span style={{ fontSize: '0.8rem', color: '#666' }}>
                        {l.remaining_people} portions · {timeAgo(l.created_at)}<br />
                        📞 {l.contact}
                      </span>
                      <br />
                      <button
                        onClick={() => setSelected(l)}
                        style={{ marginTop: 8, background: '#e07833', color: 'white', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}
                      >
                        Claim Food
                      </button>
                    </div>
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

      {selected && (
        <ClaimModal
          listing={selected}
          distance={selected.distance}
          onClose={() => setSelected(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}

function FoodCard({ listing, selected, onClick }) {
  const dist = listing.distance
  const distLabel = dist === null ? '' : dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`

  return (
    <div
      onClick={onClick}
      style={{
        ...styles.foodCard,
        ...(selected ? styles.foodCardSelected : {}),
      }}
    >
      {listing.photo_url ? (
        <img src={listing.photo_url} alt="food" style={styles.foodImg} />
      ) : (
        <div style={styles.foodImgPlaceholder}>🍽️</div>
      )}
      <div style={styles.foodCardBody}>
        <p style={styles.foodDesc}>{listing.description}</p>
        <div style={styles.foodTags}>
          <span style={styles.tag}><Users size={11} /> {listing.remaining_people} left</span>
          <span style={styles.tag}><Clock size={11} /> {timeAgo(listing.created_at)}</span>
          {distLabel && <span style={{ ...styles.tag, background: 'var(--orange-pale)', color: 'var(--orange)' }}><MapPin size={11} /> {distLabel}</span>}
        </div>
        <button className="btn btn-orange btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>
          Claim Food
        </button>
      </div>
    </div>
  )
}

function ClaimedCard({ claim }) {
  const l = claim.food_listings
  if (!l) return null
  return (
    <div style={styles.claimedCard}>
      {l.photo_url && <img src={l.photo_url} alt="food" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: '12px 12px 0 0' }} />}
      <div style={{ padding: '12px 14px' }}>
        <span className="badge badge-green" style={{ marginBottom: 8 }}>✅ Claimed</span>
        <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: 6 }}>{l.description}</p>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span><Users size={12} style={{ display: 'inline', marginRight: 4 }} />{claim.people_count} portion{claim.people_count > 1 ? 's' : ''} claimed</span>
          <span>📞 Donor: {l.contact}</span>
          <span><Clock size={12} style={{ display: 'inline', marginRight: 4 }} />{timeAgo(claim.created_at)}</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },
  layout: { display: 'flex', flex: 1, overflow: 'hidden' },

  sidebar: {
    width: 360, background: 'var(--white)',
    borderRight: '1.5px solid var(--cream-dark)',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
  },

  tabs: {
    display: 'flex', borderBottom: '1.5px solid var(--cream-dark)',
  },
  tabBtn: {
    flex: 1, padding: '14px 12px',
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-light)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    transition: 'var(--transition)', fontFamily: 'var(--font-body)',
    borderBottom: '2.5px solid transparent',
  },
  tabBtnActive: {
    color: 'var(--green-dark)',
    borderBottom: '2.5px solid var(--green-main)',
    background: 'var(--green-pale)',
  },
  tabCount: {
    background: 'var(--cream-dark)', color: 'var(--text-light)',
    borderRadius: 99, padding: '1px 8px', fontSize: '0.72rem',
  },
  tabCountActive: {
    background: 'var(--green-main)', color: 'white',
  },

  searchWrap: {
    margin: '14px 16px 0', position: 'relative',
  },
  searchIcon: {
    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
    color: 'var(--text-light)', pointerEvents: 'none',
  },
  searchInput: {
    width: '100%', padding: '11px 14px 11px 38px',
    border: '1.5px solid var(--cream-dark)', borderRadius: 12,
    fontSize: '0.88rem', background: 'var(--cream)',
    color: 'var(--text-dark)', outline: 'none',
    fontFamily: 'var(--font-body)',
    transition: 'var(--transition)',
  },

  list: { flex: 1, overflowY: 'auto', padding: '14px 16px 16px' },

  foodCard: {
    border: '1.5px solid var(--cream-dark)',
    borderRadius: 16, overflow: 'hidden',
    marginBottom: 12, cursor: 'pointer',
    background: 'var(--cream)', transition: 'var(--transition)',
  },
  foodCardSelected: {
    border: '2px solid var(--green-main)',
    boxShadow: '0 4px 20px rgba(45,90,27,0.15)',
    transform: 'scale(1.01)',
  },
  foodImg: { width: '100%', height: 110, objectFit: 'cover', display: 'block' },
  foodImgPlaceholder: {
    width: '100%', height: 60, background: 'var(--green-pale)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
  },
  foodCardBody: { padding: '10px 12px' },
  foodDesc: { fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-dark)', marginBottom: 8 },
  foodTags: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  tag: {
    display: 'flex', alignItems: 'center', gap: 4,
    background: 'var(--cream-dark)', color: 'var(--text-mid)',
    padding: '3px 9px', borderRadius: 99, fontSize: '0.75rem', fontWeight: 500,
  },

  claimedCard: {
    border: '1.5px solid var(--cream-dark)',
    borderRadius: 16, overflow: 'hidden', marginBottom: 12,
    background: 'var(--white)',
  },

  mapArea: { flex: 1, display: 'flex', flexDirection: 'column' },
  mapHeader: {
    padding: '12px 20px',
    borderBottom: '1.5px solid var(--cream-dark)',
    background: 'var(--white)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  },
  mapTitle: {
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-mid)',
  },
  mapLoading: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
  },
}
