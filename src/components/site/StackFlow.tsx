import { motion, useReducedMotion } from "motion/react"
import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Hub-and-node diagram of how this site is built: the site in the centre,
 * the code it's written in and the tools used to make it around it. Light
 * pulses travel out from the hub along each spoke, staggered so only one
 * or two are moving at a time.
 *
 * Geometry lives in a 400×400 SVG viewBox; node labels are HTML positioned
 * by percentage over it, so text stays crisp at any size. Decorative only:
 * the whole thing is one labelled image for assistive tech.
 *
 * Reduced motion: lines and nodes appear without travel and the pulses
 * don't run.
 */

type Kind = "code" | "platform" | "tools"

const KINDS: Record<Kind, { label: string; color: string }> = {
  code: { label: "Code", color: "#96d6cd" },
  platform: { label: "Build & content", color: "#e9d8b4" },
  tools: { label: "Design & AI", color: "#c9c2f2" },
}

// Grouped by kind so each colour holds one arc of the ring.
const NODES: { name: string; role: string; kind: Kind }[] = [
  { name: "React", role: "UI", kind: "code" },
  { name: "TypeScript", role: "Language", kind: "code" },
  { name: "Motion", role: "Animation", kind: "code" },
  { name: "Tailwind", role: "Styling", kind: "code" },
  { name: "Vite", role: "Build", kind: "platform" },
  { name: "Notion", role: "CMS", kind: "platform" },
  { name: "Figma", role: "Design", kind: "tools" },
  { name: "Claude", role: "AI pair", kind: "tools" },
]

const SIZE = 400
const C = SIZE / 2
/** Spoke starts just outside the hub and ends under the node pill. */
const START_R = 64
const NODE_R = 158
const SPOKE = NODE_R - START_R
/** Pulse length, in viewBox units. */
const PULSE = SPOKE * 0.3
const PULSE_DURATION = 2.4
/** Seconds between one spoke's pulse and the next. */
const PULSE_GAP = 0.9

const points = NODES.map((_, i) => {
  // Start at 12 o'clock, go clockwise.
  const a = (i / NODES.length) * Math.PI * 2 - Math.PI / 2
  return { cos: Math.cos(a), sin: Math.sin(a) }
})

export function StackFlow({ className, delay = 0.6 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const cycle = NODES.length * PULSE_GAP

  return (
    <div
      role="img"
      aria-label={`How this site is built: ${NODES.map((n) => `${n.name} (${n.role})`).join(", ")}.`}
      className={cn("relative flex flex-col items-center gap-6", className)}
    >
      <div aria-hidden className="relative aspect-square w-[78%]">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <filter id="stackflow-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Faint orbit through the nodes */}
          <motion.circle
            cx={C}
            cy={C}
            r={NODE_R}
            fill="none"
            stroke="white"
            strokeOpacity={0.08}
            strokeDasharray="2 6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay }}
          />

          {NODES.map((node, i) => {
            const { cos, sin } = points[i]
            const line = {
              x1: C + cos * START_R,
              y1: C + sin * START_R,
              x2: C + cos * NODE_R,
              y2: C + sin * NODE_R,
            }
            const color = KINDS[node.kind].color
            return (
              <g key={node.name}>
                <motion.line
                  {...line}
                  stroke="white"
                  strokeOpacity={0.18}
                  strokeWidth={1}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: delay + 0.2 + i * 0.05, ease: ease.out }}
                />
                {!reduce && (
                  <motion.line
                    {...line}
                    stroke={color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeDasharray={`${PULSE} ${SIZE}`}
                    filter="url(#stackflow-glow)"
                    initial={{ strokeDashoffset: PULSE }}
                    animate={{ strokeDashoffset: -SPOKE }}
                    transition={{
                      duration: PULSE_DURATION,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatDelay: cycle - PULSE_DURATION,
                      delay: delay + 1.2 + i * PULSE_GAP,
                    }}
                  />
                )}
              </g>
            )
          })}
        </svg>

        {/* Hub */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay, ease: ease.out }}
          style={{ x: "-50%", y: "-50%" }}
          className="absolute left-1/2 top-1/2 flex aspect-square w-[28%] flex-col items-center justify-center rounded-[30%] border border-white/20 bg-black/70 text-center shadow-[0_0_60px_-10px_rgba(150,214,205,0.45)] backdrop-blur-sm"
        >
          <span className="text-[0.6rem] font-medium uppercase tracking-[0.18em] text-white/55">This site</span>
          <span className="mt-1 font-display text-[clamp(0.85rem,1.4vw,1.05rem)] font-semibold leading-tight tracking-[-0.02em] text-white">
            natewalsh
            <br />
            design
          </span>
        </motion.div>

        {/* Nodes */}
        {NODES.map((node, i) => {
          const { cos, sin } = points[i]
          const color = KINDS[node.kind].color
          return (
            <motion.div
              key={node.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.5 + i * 0.06, ease: ease.out }}
              style={{
                x: "-50%",
                y: "-50%",
                left: `${((C + cos * NODE_R) / SIZE) * 100}%`,
                top: `${((C + sin * NODE_R) / SIZE) * 100}%`,
              }}
              className="absolute"
            >
              <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-black/75 py-1.5 pl-2.5 pr-3.5 backdrop-blur-sm">
                <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }} />
                <span className="flex flex-col leading-none">
                  <span className="text-[0.8rem] font-semibold text-white">{node.name}</span>
                  <span className="mt-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-white/50">{node.role}</span>
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Legend */}
      <motion.ul
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: delay + 1 }}
        className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[0.65rem] uppercase tracking-[0.14em] text-white/55"
      >
        {Object.values(KINDS).map((k) => (
          <li key={k.label} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: k.color }} />
            {k.label}
          </li>
        ))}
      </motion.ul>
    </div>
  )
}
