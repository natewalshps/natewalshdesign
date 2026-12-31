import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g

/** The inline markdown the Notion sync preserves that case studies use:
 *  `**bold**` lead-ins and `[text](url)` links. */
export function InlineMarkdown({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let lastIndex = 0
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, label, href] = match
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index))
    parts.push(
      bold ? (
        <strong key={match.index} className="font-semibold text-foreground">
          <InlineMarkdown text={bold} />
        </strong>
      ) : (
        <a
          key={match.index}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="text-foreground underline underline-offset-4 hover:no-underline"
        >
          {label}
        </a>
      )
    )
    lastIndex = match.index + whole.length
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex))
  return <>{parts}</>
}

/** Section body copy: blank-line paragraphs, with runs of `- ` lines
 *  gathered into one list. */
export function CaseStudyProse({ text, className }: { text: string; className?: string }) {
  const blocks: (string | string[])[] = []
  for (const line of text.split(/\n+/).filter((l) => l.trim())) {
    const bullet = line.match(/^- (.*)/)?.[1]
    const last = blocks.at(-1)
    if (bullet === undefined) blocks.push(line)
    else if (Array.isArray(last)) last.push(bullet)
    else blocks.push([bullet])
  }

  return (
    <div className={cn("flex flex-col gap-7 text-lg leading-[1.6] text-muted-foreground", className)}>
      {blocks.map((block, i) =>
        Array.isArray(block) ? (
          <ul key={i} className="list-disc pl-5">
            {block.map((item) => (
              <li key={item}>
                <InlineMarkdown text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <InlineMarkdown text={block} />
          </p>
        )
      )}
    </div>
  )
}
