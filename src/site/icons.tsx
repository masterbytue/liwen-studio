import type React from "react"
import {
  BookOpen,
  BookOpenText,
  ChartLineUp,
  ClipboardText,
  ClockClockwise,
  Exam,
  FileMagnifyingGlass,
  GlobeHemisphereWest,
  Headset,
  Medal,
  ShieldCheck,
  Timer,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr"
import type { AdvantageKey, HighlightKey, ServiceType } from "./content"

const icon = (node: React.ReactElement) => node

export const SERVICE_ICONS: Record<ServiceType, React.ReactElement> = {
  paper_edit: icon(<BookOpenText weight="duotone" />),
  exam_tutor: icon(<Exam weight="duotone" />),
  paper_check: icon(<FileMagnifyingGlass weight="duotone" />),
  thesis_proposal: icon(<ClipboardText weight="duotone" />),
  graduation: icon(<BookOpen weight="duotone" />),
  sci_publish: icon(<GlobeHemisphereWest weight="duotone" />),
  other: icon(<ChartLineUp weight="duotone" />),
}

export const HIGHLIGHT_ICONS: Record<HighlightKey, React.ReactElement> = {
  credential: icon(<Medal weight="duotone" />),
  speed: icon(<ClockClockwise weight="duotone" />),
  privacy: icon(<ShieldCheck weight="duotone" />),
}

export const ADVANTAGE_ICONS: Record<AdvantageKey, React.ReactElement> = {
  faculty: icon(<UsersThree weight="duotone" />),
  quality: icon(<Medal weight="duotone" />),
  ontime: icon(<Timer weight="duotone" />),
  service: icon(<Headset weight="duotone" />),
}
