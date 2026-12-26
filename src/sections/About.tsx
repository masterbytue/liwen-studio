import { Quotes } from "@phosphor-icons/react/dist/ssr"
import { BlurFade, GlassCard, IconFrame, ShineBorder } from "../glin"
import { SectionHeading } from "../site/SectionHeading"
import { ABOUT } from "../site/content"
import { HIGHLIGHT_ICONS } from "../site/icons"

/** Who the organisation is, plus the three standing points from the previous page. */
export function About() {
  return (
    <section id="about" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <BlurFade>
          <div className="flex flex-col gap-6">
            <SectionHeading align="left" eyebrow={ABOUT.eyebrow} title={ABOUT.title} />
            <p className="text-base leading-8 text-[var(--color-muted)] sm:text-lg sm:leading-9">{ABOUT.body}</p>

            <GlassCard className="relative mt-2 overflow-hidden p-6">
              <ShineBorder variant="glass" duration={16} />
              <div className="flex gap-4">
                <IconFrame size="lg" tone="accent" className="rounded-2xl [&_svg]:size-6">
                  <Quotes weight="fill" />
                </IconFrame>
                <p className="text-lg font-medium leading-8 text-[var(--color-foreground)]">{ABOUT.belief}</p>
              </div>
            </GlassCard>
          </div>
        </BlurFade>

        <div className="flex flex-col gap-4">
          {ABOUT.highlights.map((item, index) => (
            <BlurFade key={item.key} delay={index * 90} className="h-full">
              <GlassCard className="flex h-full gap-5 p-5 sm:p-6">
                <IconFrame size="lg" tone="accent" className="rounded-2xl [&_svg]:size-6">
                  {HIGHLIGHT_ICONS[item.key]}
                </IconFrame>
                <div>
                  <h3 className="text-lg font-semibold text-[var(--color-foreground)]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)] sm:text-base sm:leading-7">{item.body}</p>
                </div>
              </GlassCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
