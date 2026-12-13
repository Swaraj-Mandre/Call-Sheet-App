// The AI helper's symbol: a small clapperboard in one colour (the text
// colour), so it can sit on the yellow AI badge like the old star did and
// read as "AI here", not as part of the company logo.
export default function AiMark({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ai-mark"
    >
      {/* the slate */}
      <rect x="3" y="10" width="18" height="11" rx="1.5" fill="currentColor" />
      {/* the clapper arm, tilted open, with its diagonal stripes */}
      <g transform="rotate(-14 3 10)">
        <rect x="3" y="5" width="18" height="5" rx="1" />
        <path d="M8 5l-2.5 5M13 5l-2.5 5M18 5l-2.5 5" />
      </g>
    </svg>
  )
}
