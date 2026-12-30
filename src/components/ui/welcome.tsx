import { useEffect, useState } from "react"

// Midnight in Bangladesh, the moment 2027 begins. Nothing opens before this.
const OPENS_AT = new Date("2027-01-01T00:00:00+06:00").getTime()

// Only for you while testing: `npm run dev`, then add ?preview to the address.
// This does not work on the deployed website.
const PREVIEW =
  (import.meta.env.DEV && new URLSearchParams(location.search).has("preview")) || import.meta.env.VITE_PREVIEW === "1"

/** Time left, checked against the web server's clock so changing the phone's date does not unlock it. */
function useTimeLeft() {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    let timer = 0
    const start = async () => {
      let offset = 0
      try {
        const res = await fetch(location.href, { method: "HEAD", cache: "no-store" })
        const server = Date.parse(res.headers.get("date") ?? "")
        if (server) offset = server - Date.now()
      } catch {
        // offline or blocked: fall back to the phone's clock
      }
      if (!alive) return
      const tick = () => setLeft(Math.max(0, OPENS_AT - (Date.now() + offset)))
      tick()
      timer = window.setInterval(tick, 500)
    }
    start()
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [])

  return left
}

/** The front page: a sealed letter that unlocks when the countdown ends. */
export default function Welcome({ onOpen }: { onOpen: () => void }) {
  const [state, setState] = useState<"closed" | "leaving" | "gone">("closed")
  const left = useTimeLeft()
  const ready = left === 0

  useEffect(() => {
    if (state !== "leaving") return
    const t = window.setTimeout(() => setState("gone"), 1000)
    return () => clearTimeout(t)
  }, [state])

  if (state === "gone") return null

  const open = () => {
    setState("leaving")
    onOpen()
  }
  const s = Math.ceil((left ?? 0) / 1000)
  const parts = [
    ["Days", Math.floor(s / 86400)],
    ["Hours", Math.floor(s / 3600) % 24],
    ["Minutes", Math.floor(s / 60) % 60],
    ["Seconds", s % 60],
  ] as const

  return (
    <div
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center bg-night px-6 text-center text-cream transition duration-1000 ${
        state === "leaving" ? "pointer-events-none scale-110 opacity-0" : ""
      }`}
    >
      <p className="text-xs tracking-[0.35em] text-cream/60">A LITTLE SOMETHING, ONLY FOR</p>
      <h1 className="mt-3 font-serif text-7xl italic text-gold">Fariha</h1>

      {!ready && (
        <div className="mt-8 grid w-full max-w-md grid-cols-4 gap-2">
          {parts.map(([name, value]) => (
            <div key={name} className="rounded-2xl border border-cream/10 bg-panel py-4">
              <b className="block font-serif text-4xl tabular-nums">{left === null ? "--" : String(value).padStart(2, "0")}</b>
              <span className="text-[11px] tracking-widest text-cream/60">{name}</span>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={!ready}
        onClick={open}
        className={`mt-10 flex size-28 items-center justify-center rounded-full bg-rose/20 text-5xl ${
          ready ? "heartbeat cursor-pointer" : "cursor-not-allowed grayscale"
        }`}
        aria-label={ready ? "Open your surprise" : "Locked until the new year"}
      >
        {ready ? "❤️" : "🔒"}
      </button>
      <p className="mt-6 max-w-xs font-serif text-2xl">
        {ready ? "Tap my heart to open it" : "Wait for me, Fariha. This opens when 2027 begins."}
      </p>

      {PREVIEW && !ready && (
        <button type="button" onClick={open} className="mt-6 cursor-pointer text-sm text-cream/50 underline">
          Preview (only you can see this)
        </button>
      )}
    </div>
  )
}
