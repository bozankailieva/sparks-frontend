interface Props {
  valid?: boolean
  revoked?: boolean
  expired?: boolean
  label?: string
}

export default function StatusBadge({ valid, revoked, expired, label }: Props) {
  if (revoked) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 ring-1 ring-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Revoked
      </span>
    )
  }
  if (expired) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Expired
      </span>
    )
  }
  if (valid) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 ring-1 ring-green-200">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        {label || 'Valid'}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-50 text-gray-600 ring-1 ring-gray-200">
      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
      {label || 'Unknown'}
    </span>
  )
}
