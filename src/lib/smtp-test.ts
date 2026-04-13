import nodemailer from "nodemailer"

/** Test SMTP connection by verifying transport */
export async function testSmtpConnection(config: {
  host: string
  port?: number
  user?: string | null
  pass?: string | null
  secure?: boolean
}): Promise<{ success: boolean; error?: string }> {
  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port || 587,
      secure: config.secure || false,
      auth:
        config.user && config.pass
          ? { user: config.user, pass: config.pass }
          : undefined,
    })
    await transporter.verify()
    return { success: true }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Connection failed",
    }
  }
}
