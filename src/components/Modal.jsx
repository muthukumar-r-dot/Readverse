import React, { useEffect } from 'react'

export default function Modal({ onClose, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`relative bg-card w-full ${maxWidth} sm:rounded-card shadow-pop max-h-full sm:max-h-[90vh] overflow-y-auto scrollbar-thin`}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  )
}
