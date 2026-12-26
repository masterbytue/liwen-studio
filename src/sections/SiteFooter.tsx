import { FooterBlock, type FooterLink, type FooterLinkGroup } from "../glin"
import { Brand } from "../site/Brand"
import { CONTACT, CONTACT_LINK, FOOTER, NAV_LINKS, SITE } from "../site/content"

const GROUPS: FooterLinkGroup[] = [
  {
    title: FOOTER.quickLinksTitle,
    links: [...NAV_LINKS, CONTACT_LINK].map(({ label, href }) => ({ label, href })),
  },
  {
    title: FOOTER.contactTitle,
    links: [
      { label: CONTACT.phone, href: CONTACT.phoneHref },
      { label: CONTACT.email, href: `mailto:${CONTACT.email}` },
      { label: `QQ：${CONTACT.qq}`, href: CONTACT.qqHref, target: "_blank" },
      { label: "微信公众号", href: CONTACT_LINK.href },
    ],
  },
]

const LEGAL: FooterLink[] = FOOTER.legal.map(({ label, href }) => ({ label, href }))

export function SiteFooter() {
  return (
    <FooterBlock
      brand={
        <div className="flex flex-col gap-4">
          <Brand />
          <p className="max-w-sm text-sm leading-6 text-[var(--color-muted)]">
            {FOOTER.description[0]}
            <br />
            {FOOTER.description[1]}
          </p>
          <p className="text-sm leading-6 text-[var(--color-muted)]">地址：{CONTACT.address}</p>
          <p className="text-sm leading-6 text-[var(--color-muted)]">微信公众号：{CONTACT.wechatName}</p>
        </div>
      }
      groups={GROUPS}
      legal={LEGAL}
      copyright={`© ${new Date().getFullYear()} ${SITE.name} 版权所有`}
    />
  )
}
