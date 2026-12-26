import { ArrowRight } from "@phosphor-icons/react/dist/ssr"
import { AuroraBackground, Badge, Button, GlassCard, GradientText, MagneticCTA, NumberTicker, Reveal } from "../glin"
import { HERO, SITE, STATS } from "../site/content"

/** First screen: motto pill, brand, lede, two actions and the numbers strip, over an aurora. */
export function Hero() {
  return (
    <section id="home" className="relative isolate overflow-hidden">
      <AuroraBackground
        blobCount={5}
        intensity={0.5}
        blur={90}
        duration={16}
        colors={[
          "var(--color-accent)",
          "var(--tone-info)",
          "var(--color-signal-ok)",
          "color-mix(in_oklab,var(--color-accent)_60%,white)",
        ]}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24">
        <Reveal variant="blur-slide" immediate className="flex w-full flex-col items-center gap-6">
          <Badge variant="glass" dot dotTone="accent" size="lg">
            {SITE.motto}
          </Badge>

          <h1 className="text-[clamp(3.25rem,10vw,6.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-[var(--color-foreground)]">
            <GradientText effect="flow" from="var(--tone-info-text)" to="var(--color-accent)" speed={0.5}>
              {HERO.title}
            </GradientText>
          </h1>

          <p className="text-2xl font-medium tracking-wide text-[var(--color-foreground)] sm:text-3xl sm:tracking-wider">
            {HERO.subtitle}
          </p>

          <p className="max-w-2xl text-base leading-8 text-[var(--color-muted)] sm:text-lg sm:leading-9">
            {HERO.lede[0]}
            <br className="hidden sm:block" />
            {HERO.lede[1]}
          </p>

          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <MagneticCTA asChild size="lg" variant="solid" tone="accent" trailingIcon={<ArrowRight weight="bold" />} className="w-full sm:w-auto">
              <a href="#contact">{HERO.primaryCta}</a>
            </MagneticCTA>
            <Button asChild size="lg" variant="glass" className="w-full sm:w-auto">
              <a href="#services">{HERO.secondaryCta}</a>
            </Button>
          </div>
        </Reveal>

        <Reveal variant="blur-slide" immediate delay={200} className="mt-14 w-full sm:mt-16">
          <GlassCard className="mx-auto grid w-full max-w-3xl grid-cols-3 divide-x divide-[color:var(--line-soft)]">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1 px-2 py-5 sm:px-6 sm:py-7">
                <div className="text-3xl font-semibold tabular-nums text-[var(--color-foreground)] sm:text-4xl">
                  <NumberTicker value={stat.value} duration={2} />
                  <span className="text-[var(--color-accent)]">{stat.suffix}</span>
                </div>
                <div className="text-xs text-[var(--color-muted)] sm:text-sm">{stat.label}</div>
              </div>
            ))}
          </GlassCard>
        </Reveal>
      </div>
    </section>
  )
}
