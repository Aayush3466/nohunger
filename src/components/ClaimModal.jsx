import { useState } from 'react'
import { X, Users, Phone, Clock, MapPin, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { timeAgo } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function ClaimModal({ listing, distance, onClose, onSuccess }) {
  const { user, profile } = useAuth()
  const [count, setCount] = useState(listing.remaining_people)
  const [contact, setContact] = useState(profile?.phone || '')
  const [loading, setLoading] = useState(false)

  async function handleClaim(e) {
    e.preventDefault()
    if (!contact) { toast.error('Please enter your contact number'); return }
    const requested = parseInt(count)
    if (isNaN(requested) || requested < 1) { toast.error('Enter valid number'); return }
    if (requested > listing.remaining_people) { toast.error(`Max available: ${listing.remaining_people}`); return }

    setLoading(true)
    try {
      // Insert claim record
      const { error: claimError } = await supabase.from('food_claims').insert({
        listing_id: listing.id,
        receiver_id: user.id,
        people_count: requested,
        receiver_contact: contact,
      })
      if (claimError) throw claimError

      const newRemaining = listing.remaining_people - requested

      if (newRemaining <= 0) {
        // Fully claimed → mark as claimed
        const { error } = await supabase
          .from('food_listings')
          .update({ status: 'claimed', remaining_people: 0 })
          .eq('id', listing.id)
        if (error) throw error
        toast.success('🎉 Food claimed! Check your dashboard.')
      } else {
        // Partial claim → decrement remaining
        const { error } = await supabase
          .from('food_listings')
          .update({ remaining_people: newRemaining })
          .eq('id', listing.id)
        if (error) throw error
        toast.success(`✅ Claimed for ${requested} people! ${newRemaining} portions still available.`)
      }

      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to claim food')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--green-dark)' }}>
              Claim Food 🤲
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: 4 }}>
              Select how many portions you need
            </p>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Food preview */}
          <div style={styles.foodPreview}>
            {listing.photo_url ? (
              <img src={listing.photo_url} alt="food" style={styles.foodImg} />
            ) : (
              <div style={styles.noImg}>🍽️</div>
            )}
            <div style={styles.foodInfo}>
              <p style={styles.foodDesc}>{listing.description}</p>
              <div style={styles.foodMeta}>
                <span style={styles.metaTag}>
                  <Users size={12} /> {listing.remaining_people} portions left
                </span>
                <span style={styles.metaTag}>
                  <Clock size={12} /> {timeAgo(listing.created_at)}
                </span>
                {distance !== null && (
                  <span style={styles.metaTag}>
                    <MapPin size={12} /> {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`}
                  </span>
                )}
              </div>
              <div style={styles.donorContact}>
                <Phone size={12} />
                Donor: {listing.contact}
              </div>
            </div>
          </div>

          <hr className="divider" />

          {/* Claim form */}
          <form onSubmit={handleClaim} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label">Portions needed</label>
              <div style={styles.counterRow}>
                <button
                  type="button" style={styles.counterBtn}
                  onClick={() => setCount(c => Math.max(1, c - 1))}
                >−</button>
                <div style={styles.counterVal}>{count}</div>
                <button
                  type="button" style={styles.counterBtn}
                  onClick={() => setCount(c => Math.min(listing.remaining_people, c + 1))}
                >+</button>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
                  / {listing.remaining_people} available
                </span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Your contact number</label>
              <input
                value={contact} onChange={e => setContact(e.target.value)}
                className="form-input" placeholder="+977 98XXXXXXXX"
              />
            </div>

            <div style={styles.noteBox}>
              <Star size={14} color="var(--orange)" />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-mid)' }}>
                Contact the donor at <strong>{listing.contact}</strong> to arrange pickup.
              </span>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-orange" disabled={loading}>
                {loading ? <div className="spinner" /> : (
                  <>
                    <Users size={16} />
                    Claim {count} portion{count > 1 ? 's' : ''}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const styles = {
  foodPreview: {
    border: '1.5px solid var(--cream-dark)',
    borderRadius: 16, overflow: 'hidden',
  },
  foodImg: { width: '100%', height: 180, objectFit: 'cover', display: 'block' },
  noImg: {
    width: '100%', height: 80,
    background: 'var(--cream-dark)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '2rem',
  },
  foodInfo: { padding: '14px 16px' },
  foodDesc: { fontSize: '0.92rem', color: 'var(--text-dark)', fontWeight: 500, marginBottom: 10 },
  foodMeta: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  metaTag: {
    display: 'flex', alignItems: 'center', gap: 4,
    background: 'var(--cream)', padding: '4px 10px', borderRadius: 99,
    fontSize: '0.78rem', color: 'var(--text-mid)', fontWeight: 500,
  },
  donorContact: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: '0.82rem', color: 'var(--green-main)', fontWeight: 600,
  },
  counterRow: { display: 'flex', alignItems: 'center', gap: 14 },
  counterBtn: {
    width: 38, height: 38, borderRadius: 10,
    border: '1.5px solid var(--sand)', background: 'var(--cream)',
    fontSize: '1.3rem', cursor: 'pointer', fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--green-main)', transition: 'var(--transition)',
    fontFamily: 'var(--font-body)',
  },
  counterVal: {
    width: 52, height: 38, borderRadius: 10,
    background: 'var(--green-pale)', border: '1.5px solid var(--green-main)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: '1.1rem', color: 'var(--green-dark)',
  },
  noteBox: {
    display: 'flex', gap: 10, alignItems: 'flex-start',
    padding: '12px 14px', background: 'var(--orange-pale)',
    borderRadius: 12,
  },
}
