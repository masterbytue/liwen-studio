import * as React from "react"
import {
  ChatsCircle,
  Check,
  Copy,
  EnvelopeSimple,
  MapPin,
  PaperPlaneTilt,
  Phone,
  WechatLogo,
} from "@phosphor-icons/react/dist/ssr"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Field,
  FieldControl,
  FieldLabel,
  FieldGroup,
  GlassCard,
  IconFrame,
  Input,
  Select,
  Separator,
  ShineBorder,
  Textarea,
  toast,
} from "../glin"
import { submitContact, type ContactPayload } from "../site/api"
import { SectionHeading } from "../site/SectionHeading"
import { ABOUT, CONTACT, SERVICES, type ServicePick, type ServiceType } from "../site/content"

type Status = { kind: "loading" | "success" | "error"; text: string } | null

const SERVICE_OPTIONS = [
  { value: "", label: "请选择服务类型" },
  ...SERVICES.map((service) => ({ value: service.type, label: service.title })),
  { value: "other" as ServiceType, label: "其他咨询" },
]

const CONTACT_ITEMS: Array<{
  key: string
  icon: React.ReactElement
  label: string
  value: string
  href?: string
  note?: string
  external?: boolean
}> = [
  { key: "phone", icon: <Phone weight="duotone" />, label: "联系电话", value: CONTACT.phone, href: CONTACT.phoneHref, note: CONTACT.hours },
  { key: "email", icon: <EnvelopeSimple weight="duotone" />, label: "电子邮箱", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { key: "qq", icon: <ChatsCircle weight="duotone" />, label: "联系QQ", value: CONTACT.qq, href: CONTACT.qqHref, external: true },
  { key: "address", icon: <MapPin weight="duotone" />, label: "地址", value: CONTACT.address },
]

type ContactProps = {
  /** Set when a visitor picks a service; preselects it in the form and scrolls here. */
  picked: ServicePick | null
}

export function Contact({ picked }: ContactProps) {
  const [service, setService] = React.useState("")
  const [status, setStatus] = React.useState<Status>(null)
  const nameRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (!picked) return
    setService(picked.type)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
      nameRef.current?.focus({ preventScroll: true })
    }, 50)
    return () => window.clearTimeout(timer)
  }, [picked])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries()) as ContactPayload
    setStatus({ kind: "loading", text: "正在提交..." })
    const result = await submitContact(data)
    if (result.ok) {
      form.reset()
      setService("")
      setStatus({ kind: "success", text: "感谢您的咨询！我们将尽快与您联系。" })
      toast.success("咨询已提交", { description: "感谢您的咨询！我们将尽快与您联系。" })
    } else {
      setStatus({ kind: "error", text: result.message })
      toast.error("提交失败", { description: result.message })
    }
  }

  async function copyWechat() {
    const description = `微信公众号「${CONTACT.wechatName}」`
    try {
      await navigator.clipboard.writeText(CONTACT.wechatName)
      toast.success("已复制", { description: `${description}已复制，可在微信中搜索` })
    } catch {
      toast.error("复制失败", { description: `请手动搜索${description}` })
    }
  }

  return (
    <section id="contact" className="px-4 pb-24 sm:px-6 sm:pb-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="CONTACT US" title="咨询联系" lede="留下您的需求，我们会尽快与您联系。" />

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8 sm:mt-14">
          {/* On phones the form comes first: visitors arriving from a call to action want to write, not to read. */}
          <GlassCard className="relative order-2 h-full overflow-hidden p-6 sm:p-8 lg:order-1">
            <ShineBorder variant="glass" duration={18} />
            <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">立即预约咨询</h3>

            <ul className="mt-6 flex flex-col gap-5">
              {CONTACT_ITEMS.map((item) => (
                <li key={item.key} className="flex items-start gap-4">
                  <IconFrame size="lg" tone="accent" className="mt-0.5 rounded-2xl [&_svg]:size-6">
                    {item.icon}
                  </IconFrame>
                  <div className="min-w-0">
                    <div className="text-sm text-[var(--color-muted)]">{item.label}</div>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        className="break-all text-base font-medium text-[var(--color-foreground)] transition-colors hover:text-[var(--color-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)]"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <div className="text-base font-medium text-[var(--color-foreground)]">{item.value}</div>
                    )}
                    {item.note ? <div className="mt-0.5 text-xs text-[var(--color-muted)]">{item.note}</div> : null}
                  </div>
                </li>
              ))}
            </ul>

            <Separator className="my-6" />

            <div className="text-sm text-[var(--color-muted)]">关注微信公众号</div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copyWechat}
                title="复制公众号名称"
                className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--glass-border-strong)] bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)] px-3 py-2 text-sm font-medium text-[var(--color-foreground)] transition-colors hover:bg-[color-mix(in_oklab,var(--color-foreground)_9%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)]"
              >
                <WechatLogo weight="fill" className="size-5 text-[var(--color-signal-ok)]" />
                {CONTACT.wechatName}
                <Copy className="size-3.5 opacity-60" />
              </button>
              <span className="text-xs text-[var(--color-muted)]">{CONTACT.wechatNote}</span>
            </div>

            <Separator className="my-6" />

            <div className="text-sm text-[var(--color-muted)]">服务保障</div>
            <ul className="mt-3 flex flex-col gap-3">
              {ABOUT.highlights.map((item) => (
                <li key={item.key} className="flex items-start gap-3 text-sm leading-6 text-[var(--color-foreground)]">
                  <Check weight="bold" className="mt-1 size-4 shrink-0 text-[var(--tone-success)]" />
                  <span>
                    <span className="font-medium">{item.title}</span> · {item.body}
                  </span>
                </li>
              ))}
            </ul>
          </GlassCard>

          <div className="order-1 flex flex-col gap-5 lg:order-2">
            <GlassCard className="p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-[var(--color-foreground)]">填写咨询信息</h3>
              <form name="contact" className="mt-6" onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel>您的姓名</FieldLabel>
                    <FieldControl>
                      <Input ref={nameRef} name="name" placeholder="请输入您的姓名" autoComplete="name" required size="lg" />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>联系电话</FieldLabel>
                    <FieldControl>
                      <Input name="phone" type="tel" placeholder="请输入您的手机号" autoComplete="tel" inputMode="tel" required size="lg" />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>电子邮箱（选填）</FieldLabel>
                    <FieldControl>
                      <Input name="email" type="email" placeholder="请输入您的邮箱（选填）" autoComplete="email" size="lg" />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>咨询类型</FieldLabel>
                    <FieldControl>
                      <Select
                        name="service_type"
                        options={SERVICE_OPTIONS}
                        value={service}
                        onChange={(event) => setService(event.target.value)}
                        size="lg"
                      />
                    </FieldControl>
                  </Field>
                  <Field>
                    <FieldLabel>留言内容</FieldLabel>
                    <FieldControl>
                      <Textarea name="message" rows={4} placeholder="请简单描述您的需求..." required size="lg" className="resize-y" />
                    </FieldControl>
                  </Field>

                  <Button
                    type="submit"
                    size="lg"
                    variant="solid"
                    tone="accent"
                    loading={status?.kind === "loading"}
                    trailingIcon={<PaperPlaneTilt weight="fill" />}
                    className="w-full"
                  >
                    提交咨询
                  </Button>

                  {status ? (
                    <Alert variant="soft" tone={status.kind === "success" ? "success" : status.kind === "error" ? "danger" : "info"} size="sm">
                      <AlertDescription className="flex items-center gap-2">
                        {status.kind === "success" ? <Check weight="bold" className="size-4 shrink-0" /> : null}
                        {status.text}
                      </AlertDescription>
                    </Alert>
                  ) : null}
                </FieldGroup>
              </form>
            </GlassCard>

            <Alert variant="soft" tone="info">
              <AlertTitle>{CONTACT.tip.title}</AlertTitle>
              <AlertDescription>{CONTACT.tip.body}</AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    </section>
  )
}
