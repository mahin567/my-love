"use client"

import { useEffect, useRef, type ReactNode } from "react"

export interface TrainWindowHeroProps {
  imageSrc?: string
  imageAlt?: string
  title?: string
  tagline?: ReactNode
  scrollHint?: string
  /** How many screen heights of scrolling the whole animation takes. */
  screens?: number
  className?: string
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => v * v * (3 - 2 * v)

export default function TrainWindowHero({
  imageSrc = "/hero.webp",
  imageAlt = "Woman in a black saree walking through a flower-decorated doorway",
  title = "For you, Fariha",
  tagline = <>Happy New Year 2027,<br />my Fariha ❤️</>,
  scrollHint = "SCROLL TO OPEN",
  screens = 4,
  className,
}: TrainWindowHeroProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const q = (s: string) => el.querySelector<HTMLElement>(s)!
    const win = q(".tw-window"), pane = q(".tw-pane"), photo = q(".tw-photo")
    const head = q(".tw-title"), tag = q(".tw-tag"), hint = q(".tw-hint"), bar = q(".tw-bar")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let current = 0
    let raf = 0

    const frame = () => {
      const r = el.getBoundingClientRect()
      const stage = q(".tw-stage")
      const target = reduce.matches ? 1 : clamp(-r.top / Math.max(1, r.height - stage.clientHeight))
      current += (target - current) * 0.15
      if (Math.abs(target - current) < 0.0005) current = target

      const open = ease(clamp(current / 0.4))
      const zoom = ease(clamp((current - 0.35) / 0.5))
      const end = ease(clamp((current - 0.82) / 0.16))
      const fill = Math.max(stage.clientWidth / win.offsetWidth, stage.clientHeight / win.offsetHeight) * 1.35

      pane.style.transform = `translateY(${-101 * open}%)`
      win.style.transform = `translate(-50%, -50%) scale(${1 + (fill - 1) * zoom})`
      win.style.visibility = zoom >= 1 ? "hidden" : "visible"
      photo.style.transform = `scale(${1 + zoom * 0.14})`
      head.style.opacity = String(1 - clamp(current / 0.25))
      hint.style.opacity = current > 0.01 ? "0" : "1"
      tag.style.opacity = String(end)
      tag.style.transform = `translateY(${(1 - end) * 24}px)`
      bar.style.transform = `scaleX(${current})`
      raf = requestAnimationFrame(frame)
    }
    frame()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div ref={root} className={className} style={{ position: "relative", height: `${screens * 100}vh` }}>
      <style>{CSS}</style>
      <div className="tw-stage">
        <img className="tw-backdrop" src={imageSrc} alt="" aria-hidden />
        <img className="tw-photo" src={imageSrc} alt={imageAlt} />
        <div className="tw-window" aria-hidden>
          <div className="tw-glass"><div className="tw-pane" /></div>
        </div>
        <h1 className="tw-title">{title}</h1>
        <p className="tw-tag">{tagline}</p>
        <div className="tw-hint">{scrollHint} ↓</div>
        <div className="tw-bar" />
      </div>
    </div>
  )
}

const CSS = `
.tw-stage{position:sticky;top:0;height:100vh;height:100svh;width:100%;overflow:hidden;background:#120d14;
  font-family:var(--font-sans);color:#f7ecd9}
.tw-stage img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
.tw-backdrop{object-fit:cover;filter:blur(30px) brightness(.45);transform:scale(1.15)}
.tw-photo{object-fit:cover;object-position:46% 40%;transform-origin:45% 42%}
@media (min-aspect-ratio:3/4){.tw-photo{object-fit:contain;object-position:center}}
.tw-window{position:absolute;left:50%;top:50%;width:min(74vw,46vh);aspect-ratio:3/4;transform:translate(-50%,-50%);
  border-radius:48px;pointer-events:none;
  box-shadow:0 0 0 10px #b9c0c8,0 0 0 18px #59616c,0 0 0 24px #cfd5da,0 0 0 200vmax #2a1826}
.tw-glass{position:absolute;inset:0;overflow:hidden;border-radius:inherit;box-shadow:inset 0 0 28px rgba(0,0,0,.55)}
.tw-pane{position:absolute;inset:0;border-bottom:14px solid #aab2bb;
  background:linear-gradient(115deg,rgba(150,185,205,.92) 0 30%,rgba(215,235,245,.95) 42%,rgba(130,165,188,.93) 55%,rgba(90,125,150,.95))}
.tw-pane::after{content:"";position:absolute;left:50%;bottom:16px;width:72px;height:10px;margin-left:-36px;border-radius:8px;background:#59616c}
.tw-title,.tw-tag{position:absolute;left:0;right:0;margin:0;padding:0 6%;text-align:center;text-shadow:0 3px 20px rgba(0,0,0,.8)}
.tw-title{top:6%;font:italic 600 clamp(36px,7vw,72px)/1.1 var(--font-serif);color:#f4c766}
.tw-tag{font-family:var(--font-serif);bottom:7%;text-shadow:0 1px 3px #000,0 0 18px #000,0 0 30px #000;font-size:clamp(30px,4.6vw,48px);font-weight:600;opacity:0}
.tw-hint{position:absolute;bottom:5%;left:0;right:0;text-align:center;font-size:12px;font-weight:600;letter-spacing:.3em;transition:opacity .4s}
.tw-bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#fff;transform:scaleX(0);transform-origin:left}
`
