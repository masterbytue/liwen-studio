import { ArrowRight, Check } from "@phosphor-icons/react/dist/ssr"
import { Badge, BlurFade, Button, GlassCard, IconFrame, ShineBorder } from "../glin"
import { SectionHeading } from "../site/SectionHeading"
import { SERVICES, type ServiceType } from "../site/content"
import { SERVICE_ICONS } from "../site/icons"

type ServicesProps = {
  /** Called with the service the visitor wants to ask about; the contact form is prefilled with it. */
  onPick: (type: ServiceType) => void
}

/** The six services. Each card links straight into a prefilled contact form. */
export function Services({ onPick }: ServicesProps) {
  return (
    <section id="services" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        <BlurFade>
          <SectionHeading eyebrow="OUR SERVICES" title="服务项目" lede="六项专业服务，覆盖论文写作、发表与考研备考。" />
        </BlurFade>

        <div className="mt-12 grid gap-5 sm:mt-14 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <BlurFade key={service.type} delay={(index % 3) * 80} className="h-full">
              <GlassCard className="relative h-full overflow-hidden p-6">
                <ShineBorder variant="glass" duration={18} />
                <div className="flex items-start justify-between gap-3">
                  <IconFrame size="lg" tone="accent" className="rounded-2xl [&_svg]:size-6">
                    {SERVICE_ICONS[service.type]}
                  </IconFrame>
                  <Badge variant="soft">{service.note}</Badge>
                </div>

                <h3 className="mt-5 text-xl font-semibold tracking-[-0.01em] text-[var(--color-foreground)]">{service.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{service.description}</p>

                <ul className="mt-4 flex flex-col gap-2">
                  {service.points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-sm text-[var(--color-foreground)]">
                      <Check weight="bold" className="size-4 shrink-0 text-[var(--tone-success)]" />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-[var(--line-soft)] pt-5">
                  <Button variant="outline" size="sm" trailingIcon={<ArrowRight />} onClick={() => onPick(service.type)}>
                    咨询此服务
                  </Button>
                </div>
              </GlassCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  )
}
