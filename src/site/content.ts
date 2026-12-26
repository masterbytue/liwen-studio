// All copy of the site lives here. Wording is carried over from the previous version of the page.

export const SITE = {
  name: "砺文学术",
  nameEn: "Liwen Academic",
  url: "https://liwen-academic.pages.dev",
  motto: "专业 · 权威 · 诚信",
} as const

export const NAV_LINKS = [
  { id: "about", label: "关于我们", href: "#about" },
  { id: "services", label: "服务项目", href: "#services" },
  { id: "advantages", label: "优势亮点", href: "#advantages" },
  { id: "cases", label: "成功案例", href: "#cases" },
] as const

/** Navigation call to action; it points at the contact form. */
export const CONTACT_LINK = { id: "contact", label: "在线咨询", href: "#contact" } as const

export const HERO = {
  title: "砺文学术",
  subtitle: "论文润色 · 考研辅导",
  lede: [
    "汇聚资深学术导师，为您的学术之路保驾护航。",
    "让每一篇论文都展现专业水准，让每一次考研都有的放矢。",
  ],
  primaryCta: "立即咨询",
  secondaryCta: "了解服务",
} as const

export const STATS = [
  { value: 500, suffix: "+", label: "服务学员" },
  { value: 98, suffix: "%", label: "好评率" },
  { value: 50, suffix: "+", label: "发表核心期刊" },
] as const

export type HighlightKey = "credential" | "speed" | "privacy"

export const ABOUT = {
  eyebrow: "ABOUT US",
  title: "机构简介",
  body: "砺文学术成立于2025年，是一家专注于学术论文润色与考研辅导的专业教育机构。我们的团队由来自各大高校的博士、硕士组成，每位导师都在各自领域拥有深厚的学术背景和丰富的教学经验。",
  belief: "我们相信，每一份努力都值得被尊重，每一篇论文都值得被精雕细琢。",
  highlights: [
    {
      key: "credential" as HighlightKey,
      title: "专业资质",
      body: "团队成员均为高校硕博背景，发表SCI/SSCI/北大中文核心论文百余篇",
    },
    {
      key: "speed" as HighlightKey,
      title: "高效服务",
      body: "标准润色72小时内交付，加急服务可当天完成",
    },
    {
      key: "privacy" as HighlightKey,
      title: "隐私保护",
      body: "签署保密协议，全流程加密处理，信息安全有保障",
    },
  ],
}

/** Values the contact API expects in `service_type`. */
export type ServiceType =
  | "paper_edit"
  | "exam_tutor"
  | "paper_check"
  | "thesis_proposal"
  | "graduation"
  | "sci_publish"
  | "other"

/** A service the visitor asked about from its card; `nonce` makes repeated picks of one service re-trigger the form. */
export type ServicePick = { type: ServiceType; nonce: number }

export type Service = {
  type: ServiceType
  title: string
  description: string
  points: string[]
  /** Delivery time or pricing note shown on the card. */
  note: string
}

export const SERVICES: Service[] = [
  {
    type: "paper_edit",
    title: "论文润色",
    description: "专业学术编辑对论文进行语言润色、逻辑优化、结构调整，提升论文质量与发表成功率。",
    points: ["语言语法精修", "学术表达优化", "格式规范调整"],
    note: "预计3-7天交付",
  },
  {
    type: "exam_tutor",
    title: "考研专业课辅导",
    description: "针对考研学子提供专业课一对一辅导，梳理知识点、讲解真题、模拟测试。",
    points: ["名校学长学姐", "个性化学习计划", "真题精讲+模拟"],
    note: "45分钟/课时",
  },
  {
    type: "paper_check",
    title: "论文查重降重",
    description: "使用专业查重系统定位重复内容，资深编辑帮您改写优化，降低重复率至合格范围。",
    points: ["权威查重系统", "深度改写润色", "降重至15%以下"],
    note: "预计2-5天交付",
  },
  {
    type: "thesis_proposal",
    title: "开题报告辅导",
    description: "帮助理清研究思路，完善研究设计，规范开题报告撰写，提升开题答辩通过率。",
    points: ["研究方向梳理", "文献综述指导", "答辩技巧培训"],
    note: "预计5-7天交付",
  },
  {
    type: "graduation",
    title: "毕业论文指导",
    description: "全程跟踪指导毕业论文写作，从选题到答辩各环节提供专业辅导与修改建议。",
    points: ["全程跟踪指导", "多轮修改润色", "答辩预演"],
    note: "视论文篇幅定价",
  },
  {
    type: "sci_publish",
    title: "SCI/SSCI发表辅导",
    description: "帮助规划发表路径，指导实验设计、数据分析、论文撰写，提高国际期刊发表成功率。",
    points: ["期刊选择建议", "全英文润色", "投稿全程指导"],
    note: "视期刊级别定价",
  },
]

export type AdvantageKey = "faculty" | "quality" | "ontime" | "service"

export const ADVANTAGES = [
  {
    key: "faculty" as AdvantageKey,
    title: "专业师资",
    body: "高校博士硕士导师团队，多年学术研究与教学经验",
  },
  {
    key: "quality" as AdvantageKey,
    title: "品质保证",
    body: "严格质量管控，交付前多轮审核，确保每一份作品都达到高标准",
  },
  {
    key: "ontime" as AdvantageKey,
    title: "准时交付",
    body: "合理时间规划，标准服务72小时交付，加急服务当天完成",
  },
  {
    key: "service" as AdvantageKey,
    title: "全程服务",
    body: "一对一专属顾问，7x24小时在线答疑，售后有保障",
  },
]

export const CASES = [
  {
    mark: "A",
    category: "论文润色",
    who: "某高校硕士生",
    summary: "硕士论文润色，语言表达更加规范，顺利通过答辩",
    periodLabel: "服务周期",
    period: "2周",
  },
  {
    mark: "B",
    category: "专业课辅导",
    who: "某高校本科生",
    summary: "专业课系统辅导，基础知识更加扎实，顺利参加考试",
    periodLabel: "辅导周期",
    period: "3个月",
  },
  {
    mark: "C",
    category: "查重降重",
    who: "某高校硕士生",
    summary: "毕业论文降重服务，查重率符合学校要求，顺利提交",
    periodLabel: "服务周期",
    period: "5天",
  },
] as const

/** Answers only restate facts that are already on the page. */
export const FAQ = [
  {
    q: "导师团队是什么背景？",
    a: "团队成员均为高校硕博背景，来自各大高校的博士、硕士，发表SCI/SSCI/北大中文核心论文百余篇。每位导师都在各自领域拥有深厚的学术背景和丰富的教学经验。",
  },
  {
    q: "服务周期一般多长？",
    a: "标准润色72小时内交付，加急服务可当天完成。论文润色预计3-7天交付，论文查重降重预计2-5天交付，开题报告辅导预计5-7天交付。",
  },
  {
    q: "如何保护论文隐私？",
    a: "签署保密协议，全流程加密处理，信息安全有保障。",
  },
  {
    q: "费用如何计算？",
    a: "毕业论文指导视论文篇幅定价，SCI/SSCI发表辅导视期刊级别定价。其他服务的费用可以通过咨询表单或客服热线了解。",
  },
  {
    q: "提交咨询后多久回复？",
    a: "提交后我们将在2小时内与您联系。如需即时咨询，欢迎拨打客服热线 189-4716-9280（周一至周日 9:00-21:00）。",
  },
] as const

export const CONTACT = {
  phone: "189-4716-9280",
  phoneHref: "tel:18947169280",
  hours: "周一至周日 9:00-21:00",
  email: "xzx_happy@163.com",
  qq: "946883902",
  qqHref: "https://wpa.qq.com/msgrd?v=3&uin=946883902&site=qq&menu=yes",
  address: "山东省济南市历下区砺文学术",
  wechatName: "砺文 ManuscriptPro",
  wechatNote: "获取更多资讯",
  tip: {
    title: "温馨提示",
    body: "提交后我们将在2小时内与您联系。如需即时咨询，欢迎拨打客服热线。",
  },
} as const

export const FOOTER = {
  description: [
    "砺文学术致力于为广大学子提供专业、权威的学术论文润色与考研辅导服务。",
    "我们相信，每一份努力都值得被尊重，每一篇论文都值得被精雕细琢。",
  ],
  quickLinksTitle: "快速链接",
  contactTitle: "联系我们",
  legal: [
    { label: "隐私政策", href: "#" },
    { label: "服务条款", href: "#" },
  ],
} as const
