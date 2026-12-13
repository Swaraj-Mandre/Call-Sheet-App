// Our own small clapperboard mark: a black slate with the yellow and black
// diagonal stripes on the clapper. It nods to the black-and-yellow look of
// Pauly Jr Pictures' hiring pages without copying their logo.
export default function ClapperMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="clapper-mark">
      <defs>
        <clipPath id="clapper-top">
          <rect x="3" y="6" width="26" height="7" rx="1.5" />
        </clipPath>
      </defs>
      {/* the slate */}
      <rect x="3" y="13" width="26" height="15" rx="2" fill="var(--ink)" />
      {/* the clapper arm, tilted open, with stripes clipped to its shape */}
      <g className="clapper-arm" transform="rotate(-12 3 13)">
        <g clipPath="url(#clapper-top)">
          <rect x="3" y="6" width="26" height="7" fill="var(--signal)" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${6 + i * 7} 6h4l-5 7h-4z`} fill="var(--ink)" />
          ))}
        </g>
      </g>
    </svg>
  )
}
