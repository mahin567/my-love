import { useState } from "react"
import { celebrate } from "./fireworks"
import Reveal from "./reveal"

export default function Finale() {
  const [said, setSaid] = useState(false)

  return (
    <section className="flex min-h-svh flex-col items-center justify-center px-6 text-center text-cream">
      <Reveal>
        <h2 className="font-serif text-4xl text-gold">Happy New Year, Fariha ❤️</h2>
      </Reveal>
      <button
        type="button"
        onClick={() => {
          setSaid(true)
          celebrate(true)
        }}
        className="heartbeat mt-14 cursor-pointer rounded-full bg-rose px-8 py-4 font-semibold text-night"
      >
        One last thing, Fariha
      </button>
      <div aria-live="polite" className="mt-10 min-h-48">
        {said && (
          <>
            <p className="rise font-serif text-6xl italic text-rose">I love you.</p>
            <p className="rise mx-auto mt-5 max-w-sm font-serif text-2xl leading-relaxed [animation-delay:1.4s]">
              Not only tonight. On your tired days, your exam days and every ordinary day after. Always you.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
