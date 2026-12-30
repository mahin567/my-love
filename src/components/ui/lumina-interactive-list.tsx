import { useEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import * as THREE from "three"
import "./lumina.css"

export type Slide = { title: string; full: string; message: string }

const DURATION = 2.5
const AUTO_SECONDS = 5

const vertexShader = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }`
const fragmentShader = `
uniform sampler2D uTexture1, uTexture2;
uniform float uProgress;
uniform vec2 uResolution, uTexture1Size, uTexture2Size;
varying vec2 vUv;

vec2 cover(vec2 uv, vec2 size){
  vec2 s = uResolution / size;
  vec2 scaled = size * max(s.x, s.y);
  return (uv * uResolution - (uResolution - scaled) * 0.5) / scaled;
}

void main(){
  vec4 oldImg = texture2D(uTexture1, cover(vUv, uTexture1Size));
  if (uProgress <= 0.0) { gl_FragColor = oldImg; return; }
  vec2 uv2 = cover(vUv, uTexture2Size);
  float radius = uProgress * length(uResolution) * 0.85;
  vec2 p = vUv * uResolution, c = uResolution * 0.5;
  float d = length(p - c), nd = d / max(radius, 0.001);
  float inside = 1.0 - smoothstep(radius - 3.0, radius + 3.0, d);
  vec2 dir = d > 0.0 ? (p - c) / d : vec2(0.0);
  float time = uProgress * 5.0;
  vec2 uv = uv2 - dir * 0.08 * pow(smoothstep(0.3, 1.0, nd), 1.5);
  uv += vec2(sin(time + nd * 10.0), cos(time * 0.8 + nd * 8.0)) * 0.015 * nd * inside;
  float ca = 0.02 * pow(smoothstep(0.3, 1.0, nd), 1.2);
  vec3 img = vec3(texture2D(uTexture2, uv + dir * ca * 1.2).r, texture2D(uTexture2, uv + dir * ca * 0.2).g, texture2D(uTexture2, uv - dir * ca * 0.8).b);
  img += smoothstep(0.95, 1.0, nd) * (1.0 - smoothstep(1.0, 1.01, nd)) * 0.08;
  img = mix(img, texture2D(uTexture2, uv2).rgb, clamp((uProgress - 0.95) / 0.05, 0.0, 1.0));
  gl_FragColor = vec4(mix(oldImg.rgb, img, inside), 1.0);
}`

/** One entrance per slide, as in the original component. */
const ENTRANCES: gsap.TweenVars[] = [
  { y: 20 },
  { y: -20 },
  { filter: "blur(10px)", scale: 1.5 },
  { scale: 0 },
  { rotationX: 90 },
  { x: 30 },
]

export default function LuminaList({ slides, paused, onOpen }: { slides: Slide[]; paused: boolean; onOpen: (i: number) => void }) {
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const show = useRef<(i: number) => void>(() => {})

  useEffect(() => {
    const el = stage.current!
    const watcher = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    watcher.observe(el)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: false })
    } catch {
      return () => watcher.disconnect() // the <img> underneath stays as the fallback
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const uniforms = {
      uTexture1: { value: null as THREE.Texture | null },
      uTexture2: { value: null as THREE.Texture | null },
      uTexture1Size: { value: new THREE.Vector2(1, 1) },
      uTexture2Size: { value: new THREE.Vector2(1, 1) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uProgress: { value: 0 },
    }
    const geometry = new THREE.PlaneGeometry(2, 2)
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
    scene.add(new THREE.Mesh(geometry, material))
    const draw = () => renderer.render(scene, camera)

    let textures: THREE.Texture[] = []
    let alive = true
    const size = (t: THREE.Texture) => {
      const img = t.image as HTMLImageElement
      return new THREE.Vector2(img.width, img.height)
    }
    const set = (slot: 1 | 2, t: THREE.Texture) => {
      uniforms[`uTexture${slot}`].value = t
      uniforms[`uTexture${slot}Size`].value = size(t)
    }

    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight, false)
      uniforms.uResolution.value.set(el.clientWidth, el.clientHeight)
      if (textures.length) draw()
    })

    let current = 0
    let tween: gsap.core.Tween | undefined
    const loader = new THREE.TextureLoader()
    Promise.all(slides.map((s) => loader.loadAsync(s.full))).then((loaded) => {
      if (!alive) return
      textures = loaded
      textures.forEach((t) => (t.minFilter = THREE.LinearFilter))
      set(1, textures[current])
      set(2, textures[current])
      resize.observe(el)
      show.current = (next) => {
        if (next === current) return
        tween?.kill()
        set(1, textures[current])
        set(2, textures[next])
        current = next
        tween = gsap.fromTo(uniforms.uProgress, { value: 0 }, {
          value: 1,
          duration: DURATION,
          ease: "power2.inOut",
          onUpdate: draw,
          onComplete: () => {
            set(1, textures[next])
            uniforms.uProgress.value = 0
            draw()
          },
        })
      }
      setReady(true)
    })

    return () => {
      alive = false
      show.current = () => {}
      tween?.kill()
      watcher.disconnect()
      resize.disconnect()
      textures.forEach((t) => t.dispose())
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [slides])

  useEffect(() => {
    show.current(index)
    const letters = title.current?.querySelectorAll("span")
    if (!letters) return
    const from = { opacity: 0, ...ENTRANCES[index % ENTRANCES.length] }
    const anim = gsap.fromTo(letters, from, { opacity: 1, x: 0, y: 0, scale: 1, rotationX: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.03, ease: "power3.out" })
    return () => void anim.kill()
  }, [index, ready])

  // Auto-advance only while the slider is on screen and no message is open.
  useEffect(() => {
    bars.current.forEach((b) => b && gsap.set(b, { scaleX: 0 }))
    const bar = bars.current[index]
    if (!bar || !visible || paused || !ready) return
    const timer = gsap.to(bar, { scaleX: 1, duration: AUTO_SECONDS, delay: DURATION, ease: "none", onComplete: () => setIndex((i) => (i + 1) % slides.length) })
    return () => void timer.kill()
  }, [index, visible, paused, ready, slides.length])

  const slide = slides[index]
  return (
    <section className="lumina" aria-label="Favourite moments">
      <div ref={stage} className="lumina-stage">
        <img src={slides[0].full} alt="" className="lumina-fallback" />
        <canvas ref={canvas} className={ready ? "lumina-canvas loaded" : "lumina-canvas"} />
        <button type="button" className="lumina-open" aria-label={`Open ${slide.title}`} onClick={() => onOpen(index)} />
        <div className="lumina-text">
          <span className="lumina-count">
            {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <h2 ref={title} key={index} aria-label={slide.title}>
            {slide.title.split(" ").map((word, w) => (
              <b key={w} aria-hidden>
                {[...word].map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </b>
            ))}
          </h2>
          <p>{slide.message}</p>
          <nav>
            {slides.map((s, i) => (
              <button key={i} type="button" aria-label={s.title} aria-current={i === index} onClick={() => setIndex(i)}>
                <i>
                  <span ref={(n) => void (bars.current[i] = n)} />
                </i>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
