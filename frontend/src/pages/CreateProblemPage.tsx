import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { problemsApi } from '../api/problems'

export default function CreateProblemPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [tags, setTags] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      const tagsArray = tags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)
      const created = await problemsApi.create({
        title,
        description,
        location: location || undefined,
        tags: tagsArray.length ? tagsArray : undefined,
      })
      navigate(`/problems/${created.id}`)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create problem')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">Report a Problem</h1>
          <p className="text-secondary-600">Describe the issue so the community can help.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
          {error && (
            <div className="p-3 rounded bg-red-50 text-red-700 text-sm">{error}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Title</label>
            <input
              className="input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Concise summary of the problem"
              required
              minLength={5}
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1">Description</label>
            <textarea
              className="input min-h-[140px]"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Provide details, context, and why it matters"
              required
              minLength={20}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Location (optional)</label>
              <input
                className="input"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g., Main St & Oak Ave"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Tags (optional)</label>
              <input
                className="input"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="Comma-separated, e.g., safety, lighting"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
