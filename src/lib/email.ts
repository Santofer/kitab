import nodemailer from "nodemailer"

// SMTP config type for tenant-level settings
interface SmtpConfig {
  host?: string | null
  port?: number | null
  user?: string | null
  pass?: string | null
  from?: string | null
  secure?: boolean
}

/** Create a nodemailer transporter — uses tenant SMTP config, falls back to env vars */
function createTransporter(config?: SmtpConfig) {
  const host = config?.host || process.env.SMTP_HOST || "smtp.gmail.com"
  const port = config?.port || parseInt(process.env.SMTP_PORT || "587")
  const secure = config?.secure ?? process.env.SMTP_SECURE === "true"
  const user = config?.user || process.env.SMTP_USER
  const pass = config?.pass || process.env.SMTP_PASS

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  })
}

/** Lazy default transporter (env vars only) — avoid creating at module load time */
let _defaultTransporter: ReturnType<typeof createTransporter> | null = null
function getDefaultTransporter() {
  if (!_defaultTransporter) {
    _defaultTransporter = createTransporter()
  }
  return _defaultTransporter
}

export async function sendFormNotification({
  to,
  siteName,
  formId,
  data,
  smtpConfig,
}: {
  to: string
  siteName: string
  formId: string
  data: Record<string, unknown>
  smtpConfig?: SmtpConfig
}) {
  const rows = Object.entries(data)
    .map(([key, value]) => `<tr><td style="padding:8px 12px;border:1px solid #e5e7eb;font-weight:500;">${key}</td><td style="padding:8px 12px;border:1px solid #e5e7eb;">${String(value)}</td></tr>`)
    .join("")

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
      <h2 style="color:#1f2937;">New form submission</h2>
      <p style="color:#6b7280;">Site: <strong>${siteName}</strong> — Form: <strong>${formId}</strong></p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        <thead>
          <tr style="background-color:#f9fafb;">
            <th style="padding:8px 12px;border:1px solid #e5e7eb;text-align:left;">Field</th>
            <th style="padding:8px 12px;border:1px solid #e5e7eb;text-align:left;">Value</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="color:#9ca3af;font-size:12px;margin-top:24px;">Sent by Kitab</p>
    </div>
  `

  const transporter = smtpConfig?.host ? createTransporter(smtpConfig) : getDefaultTransporter()
  const from = smtpConfig?.from || process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@example.com"

  await transporter.sendMail({
    from,
    to,
    subject: `[${siteName}] New submission — ${formId}`,
    html,
  })
}

export async function sendWebhookNotification({
  url,
  payload,
}: {
  url: string
  payload: Record<string, unknown>
}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeout)
  }
}
