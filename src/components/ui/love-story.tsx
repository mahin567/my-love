import { useEffect, useRef } from "react"

type Photo = { title: string; image: string; full: string }

const REASONS = [
  { photo: 2, title: "Your smile", text: "One smile from you, and my worst day forgets how to hurt." },
  { photo: 3, title: "Your heart", text: "So soft and so kind. A heart like yours is what every patient will be lucky to find." },
  { photo: 4, title: "Your hard work", text: "Sleepless nights, endless pages, and you still get up and try again. I see all of it." },
]

const PROMISES = [
  "Listen to you with my whole heart",
  "Stand by you through every exam and viva",
  "Say sorry first more often",
  "Make you laugh when you want to cry",
  "Remember the little things",
  "Bring you flowers without a reason",
  "Take more photos of us",
  "Give you space when you need it",
  "Stay honest, always",
  "Celebrate every small step to Dr. Fariha",
  "Pray for your health and peace",
  "Choose you, every single day",
]

export default function LoveStory({ photos, onPick }: { photos: Photo[]; onPick: (i: number) => void }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const items = root.current?.querySelectorAll<HTMLElement>(".reveal")
    if (!items || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.remove("opacity-0", "translate-y-8")
          seen.unobserve(e.target)
        }),
      { threshold: 0.15 },
    )
    items.forEach((el) => {
      el.classList.add("opacity-0", "translate-y-8")
      seen.observe(el)
    })
    return () => seen.disconnect()
  }, [])

  const Pic = ({ i, className }: { i: number; className: string }) => (
    <button type="button" onClick={() => onPick(i)} aria-label={photos[i].title} className={`cursor-pointer overflow-hidden rounded-2xl ${className}`}>
      <img src={photos[i].full} alt={photos[i].title} loading="lazy" className="size-full object-cover object-[50%_30%] transition duration-500 hover:scale-105" />
    </button>
  )
  const reveal = "reveal transition duration-700"
  const h2 = "font-serif text-gold text-4xl leading-tight sm:text-5xl"

  return (
    <div ref={root} className="overflow-x-clip bg-night text-cream">
      <header className="px-6 pt-20 pb-16 text-center">
        <div className={`${reveal} mx-auto max-w-3xl`}>
          <p className="mb-4 text-sm font-semibold tracking-[0.25em] text-gold">THE STORY OF MY FARIHA</p>
          <h1 className="font-serif text-5xl leading-[1.05] sm:text-7xl">
            Every year is better <em className="text-rose">with you</em>
          </h1>
        </div>
        <div className={`${reveal} mx-auto mt-12 grid max-w-4xl grid-cols-3 items-end gap-3`}>
          <Pic i={6} className="h-52 sm:h-80" />
          <Pic i={5} className="h-72 sm:h-[26rem]" />
          <Pic i={7} className="h-52 sm:h-80" />
        </div>
      </header>

      <div className="bg-panel py-5" aria-label="More moments">
        <div className="love-marquee flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-3 pr-3" aria-hidden={copy === 1}>
              {photos.map((p, i) => (
                <button key={i} type="button" tabIndex={copy ? -1 : 0} onClick={() => onPick(i)} className="h-24 w-36 shrink-0 cursor-pointer overflow-hidden rounded-xl">
                  <img src={p.image} alt={p.title} className="size-full object-cover" />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className={`${reveal} ${h2} text-center`}>Why I love you</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {REASONS.map((r) => (
            <article key={r.title} className={`${reveal} rounded-2xl border border-cream/10 bg-panel p-3`}>
              <Pic i={r.photo} className="block h-72 w-full" />
              <h3 className="px-3 pt-4 font-serif text-3xl text-gold">{r.title}</h3>
              <p className="px-3 pt-1 pb-3">{r.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-panel px-6 py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-10 sm:grid-cols-2">
          <Pic i={14} className={`${reveal} block h-[28rem] w-full`} />
          <div className={reveal}>
            <h2 className={h2}>May every wish of yours come true</h2>
            <p className="mt-5 text-lg leading-relaxed">
              Fariha, leave every tear and every fear behind in 2026. I pray 2027 gives you peace, good results, sound sleep and a thousand reasons to smile like this.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className={`${reveal} ${h2} text-center`}>12 promises for 2027</h2>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROMISES.map((p, i) => (
            <li key={p} className={`${reveal} flex items-center gap-4 rounded-2xl border border-cream/10 bg-panel p-4`}>
              <span className="font-serif text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
