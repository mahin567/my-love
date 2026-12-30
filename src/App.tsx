import { useState } from "react"
import TrainWindowHero from "@/components/ui/train-window-hero"
import WorksWheel from "@/components/ui/works-wheel"
import LoveStory from "@/components/ui/love-story"
import LuminaList from "@/components/ui/lumina-interactive-list"
import Fireworks, { celebrate } from "@/components/ui/fireworks"
import Welcome from "@/components/ui/welcome"
import Finale from "@/components/ui/finale"
import Reveal from "@/components/ui/reveal"
import MemoryDialog from "@/components/ui/memory-dialog"
import { ALL_PHOTOS, DREAM, MEMORIES, SLIDES } from "@/data/memories"

// Edit your letter here
export default function App() {
  const [open, setOpen] = useState<number | null>(null)
  const [unlocked, setUnlocked] = useState(false)

  return (
    <main>
      <Fireworks />
      <Welcome
        onOpen={() => {
          setUnlocked(true)
          celebrate(true)
        }}
      />
      {/* Nothing below exists on the page until she opens it */}
      {unlocked && (
        <>
          <TrainWindowHero />
          <WorksWheel items={MEMORIES} label="Tap a photo ❤️" onPick={setOpen} />
          <MemoryDialog items={ALL_PHOTOS} index={open} onChange={setOpen} />
          <LoveStory photos={MEMORIES} onPick={setOpen} />
          <LuminaList slides={SLIDES} paused={open !== null} onOpen={(i) => setOpen(MEMORIES.length + i)} />
          <section className="mx-auto max-w-2xl px-6 pt-24 text-center">
            <button type="button" onClick={() => setOpen(ALL_PHOTOS.length - 1)} className="block w-full cursor-pointer overflow-hidden rounded-2xl">
              <img src={DREAM.full} alt="Fariha holding her stethoscope up to the evening sky" loading="lazy" className="w-full" />
            </button>
            <h2 className="mt-8 font-serif text-5xl italic text-gold">{DREAM.title}</h2>
            <p className="mt-4 font-serif text-2xl leading-relaxed text-cream">{DREAM.message}</p>
          </section>
          <section className="mx-auto max-w-xl px-7 py-[18vh] text-center font-serif text-[21px] leading-[1.7] text-cream">
            <Reveal><h2 className="mb-5 text-4xl text-gold">My dearest Fariha,</h2></Reveal>
            <Reveal>
            <p className="mb-4">
              Another year is ending, and when I think about everything I am grateful for, my heart goes straight to you.
            </p>
            </Reveal>
            <Reveal>
            <p className="mb-4">
              I know medical life is not easy. The long nights, the heavy books, the fear before a viva, the days when you
              feel you are not enough. Please hear me: you are more than enough. You always were.
            </p>
            </Reveal>
            <Reveal>
            <p className="mb-4">
              One day you will wear that white coat as a doctor, and someone who is scared will feel safe because of you. I
              want to be there to see it, clapping the loudest, maybe with tears in my eyes.
            </p>
            </Reveal>
            <Reveal>
            <p>
              Until then, when you are tired, lean on me. You do not have to carry it all alone. In 2027 and in every year
              after, I choose you.
            </p>
            </Reveal>
            <Reveal>
            <p className="mt-10 text-rose">
              Happy New Year, my love ❤️
              <br />
              Yours, always
            </p>
            </Reveal>
          </section>
          <Finale />
          <footer className="border-t border-cream/10 px-6 py-10 text-center font-serif text-cream/70">
            Made with ❤️ only for you · New Year 2027
          </footer>
        </>
      )}
    </main>
  )
}
