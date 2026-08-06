import React from 'react'

export default function StatusBadge({ status }) {
  const isAvailable = status === 'Available'
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${
        isAvailable ? 'bg-forest-light text-forest-dark' : 'bg-ochre-light text-ochre-dark'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-forest' : 'bg-ochre'}`} />
      {status}
    </span>
  )
}
