import { Badge, BlurFade, GlassCard, Separator, ShineBorder } from "../glin"
import { SectionHeading } from "../site/SectionHeading"
import { CASES } from "../site/content"

/** Three anonymised cases, as on the previous page. */
export function Cases() {
  return (
    <section id="cases" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <BlurFade>
          <SectionHeading eyebrow="SUCCESS CASES" title="成功案例" />
        </BlurFade>

        <div className="mt-12 grid gap-5 sm:mt-14 md:grid-cols-3">
          {CASES.map((item, index) => (
            <BlurFade key={item.mark} delay={index * 90} className="h-full">
              <GlassCard className="relative flex h-full flex-col overflow-hidden p-6">
                <ShineBorder variant="glass" duration={16} />

                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--tone-info),var(--color-accent))] text-xl font-semibold text-white [box-shadow:var(--solid-elev-1)]"
                  >
                    {item.mark}
                  </span>
                  <Badge variant="soft" tone="success" dot>
                    已完成
                  </Badge>
                </div>

                <Badge variant="outline" className="mt-6 w-fit">
                  {item.category}
                </Badge>
                <h3 className="mt-3 text-lg font-semibold text-[var(--color-foreground)]">{item.who}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{item.summary}</p>

                <div className="mt-auto pt-6">
                  <Separator />
                  <dl className="mt-4 flex items-center justify-between text-sm">
                    <dt className="text-[var(--color-muted)]">{item.periodLabel}</dt>
                    <dd className="font-medium text-[var(--color-foreground)]">{item.period}</dd>
                  </dl>
                </div>
              </GlassCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
