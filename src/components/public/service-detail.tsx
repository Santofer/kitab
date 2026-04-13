import Link from "next/link"
import { sanitizeHTML } from "@/lib/sanitize"

type ServiceData = {
  id: string
  title: string
  slug: string
  description: string
  shortDescription: string | null
  icon: string | null
  featuredImage: string | null
  category: string | null
  tags: string | null
}

interface ServiceDetailProps {
  service: ServiceData
  basePath: string
}

export function ServiceDetailRenderer({ service, basePath }: ServiceDetailProps) {
  const tagsList = service.tags
    ? service.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      {/* Back link */}
      <Link
        href={basePath}
        className="inline-flex items-center gap-1 text-sm mb-8 transition-colors"
        style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Retour aux services
      </Link>

      {/* Category */}
      {service.category && (
        <span
          className="inline-block text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: 'var(--primary, #0d9488)' }}
        >
          {service.category}
        </span>
      )}

      {/* Icon */}
      {service.icon && (
        <div className="text-5xl mb-4">{service.icon}</div>
      )}

      {/* Title */}
      <h1
        className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight"
        style={{ color: 'var(--foreground, #111827)' }}
      >
        {service.title}
      </h1>

      {/* Short description */}
      {service.shortDescription && (
        <p
          className="text-lg mb-8 pb-8"
          style={{
            color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)',
            borderBottomWidth: '1px',
            borderBottomStyle: 'solid',
            borderBottomColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)',
          }}
        >
          {service.shortDescription}
        </p>
      )}

      {/* Featured Image */}
      {service.featuredImage && (
        <div
          className="aspect-video rounded-xl overflow-hidden mb-10"
          style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={service.featuredImage}
            alt={service.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div
        className="tiptap-content prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeHTML(service.description) }}
      />

      {/* Tags */}
      {tagsList.length > 0 && (
        <div
          className="mt-12 pt-8"
          style={{
            borderTopWidth: '1px',
            borderTopStyle: 'solid',
            borderTopColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)',
          }}
        >
          <div className="flex flex-wrap gap-2">
            {tagsList.map((tag) => (
              <span
                key={tag}
                className="inline-block px-3 py-1 text-xs font-medium rounded-full"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))',
                  color: 'var(--primary-dark, var(--primary, #0d9488))',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
