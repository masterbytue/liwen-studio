import { AuroraBackground, BlurFade, GlassCard, IconFrame } from "../glin"
import { SectionHeading } from "../site/SectionHeading"
import { ADVANTAGES } from "../site/content"
import { ADVANTAGE_ICONS } from "../site/icons"

/** Dark glass band, so the light sections above and below read as separate movements. */
export function Advantages() {
  return (
    <section
      id="advantages"
      data-glin-theme="dark"
      className="relative isolate overflow-hidden bg-background px-4 py-20 text-foreground sm:px-6 sm:py-28"
    >
      <AuroraBackground blobCount={4} intensity={0.35} blur={100} duration={20} colors={["var(--color-accent)", "var(--tone-info)"]} />

      <div className="mx-auto max-w-6xl">
        <BlurFade>
          <SectionHeading eyebrow="WHY CHOOSE US" title="优势亮点" />
        </BlurFade>

        <div className="mt-12 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((item, index) => (
            <BlurFade key={item.key} delay={index * 80} className="h-full">
              <GlassCard className="flex h-full flex-col items-center gap-4 p-6 text-center">
                <IconFrame size="lg" tone="accent" className="rounded-2xl [&_svg]:size-6">
                  {ADVANTAGE_ICONS[item.key]}
                </IconFrame>
                <h3 className="text-lg font-semibold text-[var(--color-foreground)]">{item.title}</h3>
                <p className="text-sm leading-6 text-[var(--color-muted)]">{item.body}</p>
              </GlassCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
