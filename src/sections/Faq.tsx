import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, BlurFade, Button, GlassCard } from "../glin"
import { SectionHeading } from "../site/SectionHeading"
import { CONTACT, FAQ } from "../site/content"

/** Serialised FAQPage schema; `<` and friends are escaped so the text can never close the script element. */
function faqJsonLd(items: readonly { q: string; a: string }[]) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  }
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
}

export function Faq() {
  return (
    <section id="faq" className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeading align="left" eyebrow="FAQ" title="常见问题" lede="整理了大家最常问的几个问题。" />

          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-[var(--color-foreground)]">还有其他问题？</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">欢迎直接联系我们。</p>
            <Button asChild variant="solid" tone="accent" className="mt-5 w-full">
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </Button>
            <p className="mt-3 text-center text-xs text-[var(--color-muted)]">{CONTACT.hours}</p>
          </GlassCard>
        </div>

        <BlurFade>
          <Accordion type="single" collapsible variant="glass" className="w-full">
            {FAQ.map((item, index) => (
              <AccordionItem key={item.q} value={`faq-${index}`}>
                <AccordionTrigger size="lg">{item.q}</AccordionTrigger>
                <AccordionContent size="lg" className="leading-7">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(FAQ) }} />
        </BlurFade>
      </div>
    </section>
  )
}
