import * as React from "react"
import { GlinProvider, Toaster } from "./glin"
import { About } from "./sections/About"
import { Advantages } from "./sections/Advantages"
import { Cases } from "./sections/Cases"
import { Contact } from "./sections/Contact"
import { Faq } from "./sections/Faq"
import { Hero } from "./sections/Hero"
import { Services } from "./sections/Services"
import { SiteFooter } from "./sections/SiteFooter"
import { SiteNavbar } from "./sections/SiteNavbar"
import type { ServicePick, ServiceType } from "./site/content"

// Mirrors the data-glin-* attributes on <html> in index.html, so there is no flash of the default theme.
const GLIN_DEFAULTS = { style: "glass", accent: "blue", base: "slate", motion: "system" } as const

export default function App() {
  const [picked, setPicked] = React.useState<ServicePick | null>(null)
  const pickService = React.useCallback(
    (type: ServiceType) => setPicked({ type, nonce: Date.now() }),
    [],
  )

  return (
    <GlinProvider defaults={GLIN_DEFAULTS} target="document">
      <a href="#main" className="skip-link">
        跳到主要内容
      </a>
      <SiteNavbar />
      <main id="main">
        <Hero />
        <About />
        <Services onPick={pickService} />
        <Advantages />
        <Cases />
        <Faq />
        <Contact picked={picked} />
      </main>
      <SiteFooter />
      <Toaster position="top-center" />
    </GlinProvider>
  )
}
