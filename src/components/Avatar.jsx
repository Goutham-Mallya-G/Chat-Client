import { useState } from "react"

const COLORS = ["bg-red-800", "bg-amber-700", "bg-lime-800", "bg-teal-700", "bg-cyan-800", "bg-blue-800", "bg-rose-800", "bg-stone-600"]
const colorFor = (name = "") => COLORS[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % COLORS.length]

export default function Avatar({ src, name, online }) {
    const [failedSrc, setFailedSrc] = useState(null)

    return (
        <span className="relative shrink-0">
            {src && src !== failedSrc ? (
                <img src={src} alt="" onError={() => setFailedSrc(src)} className="size-10 rounded-full bg-white dark:bg-gray-900 object-cover" />
            ) : (
                <span aria-hidden="true" className={`flex size-10 items-center justify-center rounded-full font-semibold text-white uppercase ${colorFor(name)}`}>{name?.[0]}</span>
            )}
            {online && <span title="Online" className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-green-500" />}
        </span>
    )
}
