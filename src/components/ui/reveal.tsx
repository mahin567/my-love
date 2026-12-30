import { useEffect, useRef, useState, type ReactNode } from "react"

/** Lets a line appear softly when she scrolls to it. */
export default function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        watcher.disconnect()
      },
      { rootMargin: "0px 0px -18% 0px" },
    )
    watcher.observe(ref.current!)
    return () => watcher.disconnect()
  }, [])

  return (
    <div ref={ref} className={`transition duration-1000 motion-reduce:transition-none ${seen ? "" : "translate-y-6 opacity-0 blur-sm"}`}>
      {children}
    </div>
  )
}
