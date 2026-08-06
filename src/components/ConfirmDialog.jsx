import React from 'react'
import Modal from './Modal.jsx'

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', tone = 'rose', onConfirm, onCancel }) {
  const toneClasses = tone === 'rose' ? 'bg-rose hover:bg-rose-dark' : 'bg-forest hover:bg-forest-dark'
  return (
    <Modal onClose={onCancel} maxWidth="max-w-sm">
      <div className="p-6">
        <h2 className="font-display text-xl">{title}</h2>
        <p className="text-sm text-inkfaint mt-2 leading-relaxed">{message}</p>
        <div className="mt-6 flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-lg border border-line hover:bg-paper transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm rounded-lg text-white transition-colors ${toneClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
