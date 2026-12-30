import { useEffect, useRef } from "react"

type Memory = { title: string; full: string; message: string }

export default function MemoryDialog({
  items,
  index,
  onChange,
}: {
  items: Memory[]
  index: number | null
  onChange: (i: number | null) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const item = index === null ? null : items[index]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (item && !dialog.open) dialog.showModal()
    if (!item && dialog.open) dialog.close()
    if (!item) return
    document.documentElement.style.overflow = "hidden"
    return () => void (document.documentElement.style.overflow = "")
  }, [item])

  const step = (d: number) => onChange(((index ?? 0) + d + items.length) % items.length)
  const button = "cursor-pointer rounded-full border border-white/25 px-4 py-2 text-sm"

  return (
    <dialog
      ref={ref}
      onClose={() => onChange(null)}
      className="m-auto max-h-[92svh] w-[min(92vw,420px)] overflow-y-auto rounded-2xl bg-panel p-4 text-center text-cream backdrop:bg-black/85"
    >
      {item && (
        <>
          <img src={item.full} alt={item.title} className="mx-auto max-h-[55svh] w-auto rounded-xl" />
          <h3 className="mt-4 font-serif text-3xl text-gold">{item.title}</h3>
          <p className="mt-2 font-serif text-xl leading-relaxed">{item.message}</p>
          <div className="mt-4 flex justify-between">
            <button type="button" className={button} onClick={() => step(-1)}>← Back</button>
            <button type="button" className={button} onClick={() => onChange(null)}>Close</button>
            <button type="button" className={button} onClick={() => step(1)}>Next →</button>
          </div>
        </>
      )}
    </dialog>
  )
}
