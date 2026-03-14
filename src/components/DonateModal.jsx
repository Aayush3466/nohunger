import { useState, useRef } from 'react'
import { X, Upload, Users, Phone, FileText, ImageIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function DonateModal({ location, onClose, onSuccess }) {
  const { user, profile } = useAuth()
  const [form, setForm] = useState({
    description: '',
    total_people: '',
    contact: profile?.phone || '',
  })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  function update(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return }
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function uploadPhoto() {
    if (!photo) return null
    const ext = photo.name.split('.').pop()
    const path = `food/${user.id}/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('food-photos').upload(path, photo)
    if (error) throw error
    const { data } = supabase.storage.from('food-photos').getPublicUrl(path)
    return data.publicUrl
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { description, total_people, contact } = form
    if (!description || !total_people || !contact) { toast.error('Please fill all fields'); return }
    if (!location) { toast.error('Location not available. Enable location access.'); return }
    const count = parseInt(total_people)
    if (isNaN(count) || count < 1) { toast.error('Enter a valid number of people'); return }

    setLoading(true)
    try {
      let photo_url = null
      if (photo) {
        photo_url = await uploadPhoto()
      }

      const { error } = await supabase.from('food_listings').insert({
        donor_id: user.id,
        description,
        total_people: count,
        remaining_people: count,
        photo_url,
        lat: location.lat,
        lng: location.lng,
        contact,
        status: 'available',
      })

      if (error) throw error
      toast.success('Food listed! 🌱 It\'s live on the map now.')
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to post donation')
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
              Donate Food 🌿
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: 4 }}>
              Your listing goes live on the map instantly
            </p>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Photo upload */}
            <div className="form-group">
              <label className="form-label">Food Photo</label>
              <div
                style={{
                  ...styles.photoUpload,
                  border: photoPreview ? '2px solid var(--green-main)' : '2px dashed var(--sand)',
                }}
                onClick={() => fileRef.current.click()}
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="preview" style={styles.photoPreview} />
                ) : (
                  <div style={styles.photoPlaceholder}>
                    <ImageIcon size={32} color="var(--text-light)" />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginTop: 8 }}>
                      Click to upload a photo
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>JPG, PNG, max 5MB</span>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">
                <FileText size={13} style={{ display: 'inline', marginRight: 5 }} />
                Food description
              </label>
              <textarea
                name="description" value={form.description} onChange={update}
                className="form-textarea"
                placeholder="e.g. Dal Bhat with vegetables, freshly cooked, still hot..."
              />
            </div>

            {/* People count */}
            <div className="form-group">
              <label className="form-label">
                <Users size={13} style={{ display: 'inline', marginRight: 5 }} />
                Enough for how many people?
              </label>
              <input
                name="total_people" type="number" min="1" max="100"
                value={form.total_people} onChange={update}
                className="form-input" placeholder="e.g. 4"
              />
            </div>

            {/* Contact */}
            <div className="form-group">
              <label className="form-label">
                <Phone size={13} style={{ display: 'inline', marginRight: 5 }} />
                Your contact number
              </label>
              <input
                name="contact" value={form.contact} onChange={update}
                className="form-input" placeholder="+977 98XXXXXXXX"
              />
            </div>

            {/* Location info */}
            {location && (
              <div style={styles.locationInfo}>
                <span style={{ fontSize: '0.8rem' }}>📍</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--green-main)', fontWeight: 500 }}>
                  Using your current location ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
                </span>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-orange" disabled={loading}>
              {loading ? <div className="spinner" /> : (
                <>
                  <Upload size={16} />
                  Go Live
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  photoUpload: {
    borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
    transition: 'var(--transition)',
    minHeight: 150,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--cream)',
  },
  photoPreview: { width: '100%', height: 200, objectFit: 'cover', display: 'block' },
  photoPlaceholder: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: 24,
  },
  locationInfo: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 14px', background: 'var(--green-pale)',
    borderRadius: 10,
  },
}
