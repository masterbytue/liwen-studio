import * as React from "react"
import { List, X } from "@phosphor-icons/react/dist/ssr"
import { Button, GlassNavbar } from "../glin"
import { cn } from "../lib/cn"
import { Brand } from "../site/Brand"
import { CONTACT_LINK, NAV_LINKS, SITE } from "../site/content"
import { useScrollSpy } from "../site/hooks"

const NAV_IDS = NAV_LINKS.map((link) => link.id)
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)]"

function desktopLinkClass(isActive: boolean) {
  return cn(
    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-fast ease-standard",
    FOCUS,
    isActive
      ? "bg-[color-mix(in_oklab,var(--color-foreground)_9%,transparent)] text-[var(--color-foreground)]"
      : "text-[var(--color-muted)] hover:bg-[color-mix(in_oklab,var(--color-foreground)_6%,transparent)] hover:text-[var(--color-foreground)]",
  )
}

/** Floating glass navigation bar. */
export function SiteNavbar() {
  const active = useScrollSpy(NAV_IDS)
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <GlassNavbar aria-label="主导航" className="static rounded-2xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-3 sm:px-5">
          <a
            href="#home"
            aria-label={`${SITE.name}首页`}
            className={cn("rounded-xl", FOCUS)}
          >
            <Brand />
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a href={link.href} aria-current={active === link.id ? "true" : undefined} className={desktopLinkClass(active === link.id)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Button asChild variant="solid" tone="accent" size="sm" className="hidden sm:inline-flex">
              <a href={CONTACT_LINK.href}>{CONTACT_LINK.label}</a>
            </Button>
            <Button
              variant="glass"
              size="icon"
              className="md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "关闭菜单" : "打开菜单"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X /> : <List />}
            </Button>
          </div>
        </div>

        {open ? (
          <div
            id="mobile-menu"
            className="animate-in fade-in-0 slide-in-from-top-2 duration-200 border-t border-[var(--line-soft)] px-3 pb-4 pt-2 md:hidden"
          >
            <ul className="flex flex-col">
              {[...NAV_LINKS, CONTACT_LINK].map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-xl px-4 py-3 text-base font-medium text-[var(--color-foreground)] hover:bg-[color-mix(in_oklab,var(--color-foreground)_6%,transparent)]",
                      FOCUS,
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </GlassNavbar>
    </header>
  )
}
