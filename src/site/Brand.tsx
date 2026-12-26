import { BookOpen } from "@phosphor-icons/react/dist/ssr"
import { cn } from "../lib/cn"
import { SITE } from "./content"

const MARK =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-white [background:linear-gradient(135deg,var(--tone-info),var(--color-accent)_55%,color-mix(in_oklab,var(--color-accent)_55%,var(--gradient-to)))] shadow-[0_1px_2px_rgb(0_0_0_/_0.12),inset_0_1px_0_rgb(255_255_255_/_0.35)]"

export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn(MARK, className)}>
      <BookOpen weight="bold" className="size-5" />
    </span>
  )
}

/** Logo mark, Chinese name and the English name. */
export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-semibold tracking-[0.04em] text-[var(--color-foreground)]">{SITE.name}</span>
        <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted)]">
          {SITE.nameEn}
        </span>
      </span>
    </span>
  )
}
