export function CornerOrnament({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`corner-ornament ${className}`}
      viewBox="0 0 94 94"
      fill="none"
      aria-hidden="true"
    >
      <path d="M5 43V7h36M7 25c15-1 18 2 18 16 0 12 4 17 18 17" />
      <path d="M8 16c7-8 12-6 13 0 1 5-5 7-8 4 2 8 10 11 17 8M18 7c7 3 10 8 9 15M7 34c5-5 10-5 14-1" />
      <path d="M47 6c-4 4-4 9 0 12 4-3 4-8 0-12ZM6 48c4-4 9-4 12 0-3 4-8 4-12 0Z" />
      <circle cx="27" cy="27" r="2" />
    </svg>
  )
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`ornamental-divider ${className}`} aria-hidden="true">
      <span />
      <svg viewBox="0 0 42 20" fill="none">
        <path d="M21 2c-8 4-8 10 0 16 8-6 8-12 0-16Z" />
        <path d="M2 10h11m16 0h11M16 10c2-3 8-3 10 0-2 3-8 3-10 0Z" />
      </svg>
      <span />
    </div>
  )
}
