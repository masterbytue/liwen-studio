import type { ServiceType } from "./content"

export const API_BASE = "https://liwen-backend.xia13793816032.workers.dev/api"

export type ContactPayload = {
  name: string
  phone: string
  email?: string
  service_type: ServiceType | ""
  message: string
}

export type SubmitResult = { ok: true } | { ok: false; message: string }

/** Same request and messages as the previous version of the contact form. */
export async function submitContact(data: ContactPayload): Promise<SubmitResult> {
  try {
    const response = await fetch(`${API_BASE}/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    const result = (await response.json()) as { success?: boolean; error?: string }
    if (response.ok && result.success) return { ok: true }
    return { ok: false, message: result.error || "提交失败，请稍后重试。" }
  } catch {
    return { ok: false, message: "网络错误，请稍后重试。" }
  }
}
