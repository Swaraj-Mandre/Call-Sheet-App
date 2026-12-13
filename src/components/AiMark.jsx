// A small clapperboard, used as the AI helper's symbol: a black slate with
// the yellow and black diagonal stripes on the clapper arm. Pure SVG, so it
// stays sharp at any size and needs no image file. The black parts use the
// text colour, so the slate shows on light and dark backgrounds alike.
export default function AiMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="ai-mark">
      <defs>
        <clipPath id="ai-mark-arm">
          <rect x="3" y="6" width="26" height="7" rx="1.5" />
        </clipPath>
      </defs>
      {/* the slate */}
      <rect x="3" y="13" width="26" height="15" rx="2" fill="currentColor" />
      {/* the clapper arm, tilted open, with stripes clipped to its shape */}
      <g transform="rotate(-12 3 13)">
        <g clipPath="url(#ai-mark-arm)">
          <rect x="3" y="6" width="26" height="7" fill="#f5c518" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${6 + i * 7} 6h4l-5 7h-4z`} fill="currentColor" />
          ))}
        </g>
      </g>
    </svg>
  )
}
