import { useEffect, useRef, useState } from 'react'
import { usersApi, Profile } from '../api/users'

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [avatar, setAvatar] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const p = await usersApi.getProfile()
        if (!mounted) return
        setProfile(p)
        setUsername(p.username)
        setBio(p.bio || '')
        setLocation(p.location || '')
        setAvatar(p.avatar || null)
      } catch (e: any) {
        if (mounted) setError(e?.response?.data?.message || 'Failed to load profile')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  function onPickFile() {
    fileInput.current?.click()
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setAvatar(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  async function onSave() {
    try {
      const updated = await usersApi.updateProfile({ username, bio, location, avatar: avatar || undefined })
      setProfile(updated)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to save profile')
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-secondary-900 mb-6">Profile</h1>

        {error && <div className="p-3 rounded bg-red-50 text-red-700 text-sm mb-4">{error}</div>}
        {loading && <div className="text-secondary-500">Loading...</div>}

        {profile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card">
              <div className="card-content">
                <div className="flex flex-col items-center">
                  <div className="w-28 h-28 rounded-full overflow-hidden bg-secondary-200 mb-3">
                    {avatar ? (
                      <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-secondary-500">No Avatar</div>
                    )}
                  </div>
                  <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                  <button className="btn btn-outline btn-sm" onClick={onPickFile}>Change Avatar</button>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 card">
              <div className="card-content space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Username</label>
                  <input className="input" value={username} onChange={e => setUsername(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Bio</label>
                  <textarea className="input min-h-[100px]" value={bio} onChange={e => setBio(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Location</label>
                  <input className="input" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div className="flex justify-end">
                  <button className="btn btn-primary" onClick={onSave}>Save</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
