import { Heading, Text } from "../glin"
import { cn } from "../lib/cn"

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  lede?: string
  align?: "left" | "center"
  className?: string
}

/** Eyebrow label, section title and an optional lede. */
export function SectionHeading({ eyebrow, title, lede, align = "center", className }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-col gap-3", align === "center" ? "mx-auto max-w-2xl items-center text-center" : "items-start", className)}>
      {eyebrow ? (
        <Text variant="eyebrow" dot>
          {eyebrow}
        </Text>
      ) : null}
      <Heading level={2} size="h2" className="font-semibold tracking-[-0.02em]">
        {title}
      </Heading>
      {lede ? <Text lead>{lede}</Text> : null}
    </div>
  )
}
