const QUOTES = [
  "Mastery is quiet repetition, faithfully kept",
  "Solve once to understand · Recall twice to own",
  "350 curated problems across eleven disciplines",
  "Honest logs outlast empty green checkmarks",
  "Consistency is sharper than intensity",
  "No noise. Only the next right problem.",
]

export function RoyalMarquee() {
  const track = [...QUOTES, ...QUOTES]

  return (
    <div className="gold-marquee-wrapper relative overflow-hidden border-y border-[#D4AF37]/15 bg-[#110F0D]/80 py-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#0C0B0A] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#0C0B0A] to-transparent"
      />
      <div className="gold-marquee-track items-center gap-10">
        {track.map((line, i) => (
          <div key={`${line}-${i}`} className="flex shrink-0 items-center gap-10">
            <span className="font-display text-xl italic tracking-wide text-[#E8D5B5]/85 sm:text-2xl">
              {line}
            </span>
            <span
              aria-hidden="true"
              className="size-1.5 rotate-45 bg-[#D4AF37]/65"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
