import { useEffect, useRef } from "react"

type Spark = { x: number; y: number; u: number; v: number; life: number; fade: number; color: string }
type Rocket = { x: number; y: number; top: number; heart: boolean; color: string }
const COLORS = ["#f4c766", "#ff7b93", "#f08ca0", "#8fd3ff", "#c9a2ff", "#ffffff"]

/** Ask for a burst from anywhere in the app. `big` sends up a show of hearts. */
export const celebrate = (big = false) => window.dispatchEvent(new CustomEvent("celebrate", { detail: big }))

/** Fireworks over the whole page. They never block taps or scrolling. */
export default function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")
    if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let sparks: Spark[] = []
    let rockets: Rocket[] = []
    let next = 0
    let raf = 0
    const timers: number[] = []
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)]

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const burst = (x: number, y: number, color: string, heart: boolean) => {
      const count = heart ? 60 : 44
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2
        const speed = 1.2 + Math.random() * 1.8
        const u = heart ? (16 * Math.sin(t) ** 3) / 6.5 : Math.cos(t) * speed
        const v = heart ? -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 6.5 : Math.sin(t) * speed
        sparks.push({ x, y, u, v, life: 1, fade: heart ? 0.01 : 0.015, color })
      }
    }
    const launch = (heart = Math.random() < 0.25) => {
      const h = canvas.clientHeight
      rockets.push({
        x: canvas.clientWidth * (0.1 + Math.random() * 0.8),
        y: h,
        top: h * (0.1 + Math.random() * 0.4),
        heart,
        color: heart ? "#ff7b93" : pick(),
      })
    }
    const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const frame = (time: number) => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      if (time > next) {
        next = time + 1100 + Math.random() * 900
        launch()
      }
      rockets = rockets.filter((r) => {
        r.y -= 9
        dot(r.x, r.y, 2.5, r.color, 0.9)
        if (r.y > r.top) return true
        burst(r.x, r.y, r.color, r.heart)
        return false
      })
      sparks = sparks.filter((s) => (s.life -= s.fade) > 0)
      for (const s of sparks) {
        s.x += s.u
        s.y += s.v
        s.u *= 0.985
        s.v = s.v * 0.985 + 0.022
        dot(s.x, s.y, 2.2, s.color, s.life)
      }
      raf = requestAnimationFrame(frame)
    }

    const onCelebrate = (e: Event) => {
      const n = (e as CustomEvent<boolean>).detail ? 9 : 2
      for (let i = 0; i < n; i++) timers.push(window.setTimeout(() => launch(true), i * 220))
    }
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("button, a, dialog")) return
      burst(e.clientX, e.clientY, pick(), false)
    }

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("celebrate", onCelebrate)
    window.addEventListener("click", onClick)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener("resize", resize)
      window.removeEventListener("celebrate", onCelebrate)
      window.removeEventListener("click", onClick)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
}
