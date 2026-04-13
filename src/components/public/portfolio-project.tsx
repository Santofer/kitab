import Link from "next/link"
import { sanitizeHTML } from "@/lib/sanitize"

type ProjectData = {
  id: string
  title: string
  slug: string
  clientName: string | null
  shortDescription: string | null
  description: string
  category: string | null
  tags: string | null
  servicesUsed: string | null
  featuredImage: string | null
  images: string | null
  videos: string | null
  results: string | null
  testimonialQuote: string | null
  testimonialAuthor: string | null
}

type ResultItem = {
  metric: string
  value: string
  description: string
}

interface PortfolioProjectProps {
  project: ProjectData
  basePath: string
}

export function PortfolioProjectRenderer({
  project,
  basePath,
}: PortfolioProjectProps) {
  const tagsList = project.tags
    ? project.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  const servicesList = project.servicesUsed
    ? project.servicesUsed.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  let imageUrls: string[] = []
  try {
    imageUrls = project.images ? JSON.parse(project.images) : []
  } catch {
    imageUrls = []
  }

  let resultItems: ResultItem[] = []
  try {
    resultItems = project.results ? JSON.parse(project.results) : []
  } catch {
    resultItems = []
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Back link */}
      <Link
        href={basePath}
        className="inline-flex items-center gap-1 text-sm mb-8 transition-colors"
        style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Retour au portfolio
      </Link>

      {/* Hero */}
      {project.featuredImage && (
        <div
          className="aspect-video rounded-xl overflow-hidden mb-10"
          style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.featuredImage}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Title & Info */}
      <div className="mb-10">
        {project.category && (
          <span
            className="inline-block text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--primary, #0d9488)' }}
          >
            {project.category}
          </span>
        )}
        <h1
          className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4"
          style={{ color: 'var(--foreground, #111827)' }}
        >
          {project.title}
        </h1>

        {/* Meta badges */}
        <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}>
          {project.clientName && (
            <div>
              <span className="font-medium" style={{ color: 'var(--foreground, #111827)' }}>Client :</span>{" "}
              {project.clientName}
            </div>
          )}
          {servicesList.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-medium" style={{ color: 'var(--foreground, #111827)' }}>Services :</span>
              <div className="flex flex-wrap gap-1">
                {servicesList.map((service) => (
                  <span
                    key={service}
                    className="inline-block px-2 py-0.5 text-xs rounded-full"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))',
                      color: 'var(--primary-dark, var(--primary, #0d9488))',
                    }}
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {project.description && (
        <div
          className="tiptap-content prose prose-lg max-w-none mb-12"
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(project.description) }}
        />
      )}

      {/* Image Gallery */}
      {imageUrls.length > 0 && (
        <div className="mb-12">
          <h2
            className="text-2xl font-bold mb-6"
            style={{ color: 'var(--foreground, #111827)' }}
          >
            Galerie
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {imageUrls.map((url, index) => (
              <div
                key={index}
                className="aspect-video rounded-lg overflow-hidden"
                style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${project.title} - ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results / Metrics */}
      {resultItems.length > 0 && (
        <div className="mb-12">
          <h2
            className="text-2xl font-bold mb-6"
            style={{ color: 'var(--foreground, #111827)' }}
          >
            R&eacute;sultats
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resultItems.map((result, index) => (
              <div
                key={index}
                className="rounded-xl p-6 text-center"
                style={{
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)',
                }}
              >
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: 'var(--primary, #0d9488)' }}
                >
                  {result.value}
                </div>
                <div
                  className="text-sm font-semibold mb-1"
                  style={{ color: 'var(--foreground, #111827)' }}
                >
                  {result.metric}
                </div>
                {result.description && (
                  <div
                    className="text-xs"
                    style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
                  >
                    {result.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimonial */}
      {project.testimonialQuote && (
        <div
          className="mb-12 rounded-xl p-8"
          style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
        >
          <blockquote className="text-lg italic mb-4 relative" style={{ color: 'var(--foreground, #374151)' }}>
            <svg
              className="absolute -top-2 -left-2 w-8 h-8"
              style={{ color: 'var(--primary-trans-70, #ccfbf1)' }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
            <p className="pl-8">{project.testimonialQuote}</p>
          </blockquote>
          {project.testimonialAuthor && (
            <p
              className="text-sm font-medium pl-8"
              style={{ color: 'var(--foreground, #111827)' }}
            >
              — {project.testimonialAuthor}
            </p>
          )}
        </div>
      )}

      {/* Tags */}
      {tagsList.length > 0 && (
        <div
          className="pt-8"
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
    </div>
  )
}
