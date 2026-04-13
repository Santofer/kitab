import { prisma } from "@/lib/prisma"

interface LogActivityParams {
  tenantId: string
  userId?: string | null
  userName?: string | null
  action: string
  target?: string | null
  targetId?: string | null
  metadata?: Record<string, unknown> | null
}

/**
 * Log an activity event for the tenant.
 * Fire-and-forget — errors are silently caught to avoid blocking operations.
 */
export function logActivity(params: LogActivityParams) {
  prisma.activityLog
    .create({
      data: {
        tenantId: params.tenantId,
        userId: params.userId || null,
        userName: params.userName || null,
        action: params.action,
        target: params.target || null,
        targetId: params.targetId || null,
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    })
    .catch((err) => {
      console.error("Failed to log activity:", err)
    })
}

/** Activity action types */
export const ActivityActions = {
  // Pages
  PAGE_CREATED: "page.created",
  PAGE_UPDATED: "page.updated",
  PAGE_DELETED: "page.deleted",
  PAGE_PUBLISHED: "page.published",
  PAGE_UNPUBLISHED: "page.unpublished",
  // Blog
  BLOG_CREATED: "blog.created",
  BLOG_UPDATED: "blog.updated",
  BLOG_DELETED: "blog.deleted",
  BLOG_PUBLISHED: "blog.published",
  // Portfolio
  PORTFOLIO_CREATED: "portfolio.created",
  PORTFOLIO_UPDATED: "portfolio.updated",
  PORTFOLIO_DELETED: "portfolio.deleted",
  // Services
  SERVICE_CREATED: "service.created",
  SERVICE_UPDATED: "service.updated",
  SERVICE_DELETED: "service.deleted",
  // Media
  MEDIA_UPLOADED: "media.uploaded",
  MEDIA_DELETED: "media.deleted",
  // Testimonials
  TESTIMONIAL_CREATED: "testimonial.created",
  TESTIMONIAL_UPDATED: "testimonial.updated",
  TESTIMONIAL_DELETED: "testimonial.deleted",
  // FAQ
  FAQ_CREATED: "faq.created",
  FAQ_UPDATED: "faq.updated",
  FAQ_DELETED: "faq.deleted",
  // Settings
  SITE_SETTINGS: "site.settings",
  SITE_CREATED: "site.created",
  // Users
  USER_LOGIN: "user.login",
  USER_REGISTERED: "user.registered",
  TEAM_INVITED: "team.invited",
} as const
