import React, { useState } from 'react'

const GENRES = [
  'Fiction',
  'Non Fiction',
  'Essay',
  'Poem',
]

const LANGUAGES = [
  'Tamil',
  'English',
]

export default function WishlistFormModal({
  onSave,
  onClose,
  item = null,
}) {
  const [form, setForm] = useState({
    title: item?.title || '',
    author: item?.author || '',
    genre: item?.genre || '',
    language: item?.language || '',
    notes: item?.notes || '',
  })

  const [saving, setSaving] = useState(false)

  const isEdit = Boolean(item)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title.trim()) return

    try {
      setSaving(true)

      await onSave(form)

      onClose()
    } catch (error) {
      console.error(
        `Failed to ${isEdit ? 'update' : 'add'} wishlist item:`,
        error
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-xl">

        {/* Header */}
        <div className="px-6 py-5 border-b border-ink/10">
          <h2 className="font-display text-2xl">
            {isEdit ? 'Edit Wishlist' : 'Add to Wishlist'}
          </h2>

          <p className="text-sm text-inkfaint mt-1">
            {isEdit
              ? 'Update the details of this wishlist book.'
              : 'Save a book you want to purchase later.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5 space-y-4">

            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Title *
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Book title"
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo"
                required
              />
            </div>

            {/* Author */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Author
              </label>

              <input
                type="text"
                name="author"
                value={form.author}
                onChange={handleChange}
                placeholder="Author name"
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo"
              />
            </div>

            {/* Genre */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Genre
              </label>

              <select
                name="genre"
                value={form.genre}
                onChange={handleChange}
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo bg-white"
              >
                <option value="">Select genre</option>

                {GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Language
              </label>

              <select
                name="language"
                value={form.language}
                onChange={handleChange}
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo bg-white"
              >
                <option value="">Select language</option>

                {LANGUAGES.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Notes
              </label>

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Optional notes"
                rows={3}
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm outline-none focus:border-indigo resize-none"
              />
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-ink/10 flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-lg text-sm text-inkfaint hover:bg-ink/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !form.title.trim()}
              className="px-4 py-2.5 rounded-lg bg-indigo text-white text-sm font-medium hover:bg-indigo-dark disabled:opacity-50"
            >
              {saving
                ? isEdit
                  ? 'Saving…'
                  : 'Adding…'
                : isEdit
                  ? 'Save Changes'
                  : 'Add to Wishlist'}
            </button>

          </div>
        </form>
      </div>
    </div>
  )
}