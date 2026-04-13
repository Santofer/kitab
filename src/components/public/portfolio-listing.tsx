import Link from "next/link"

type Project = {
  id: string
  title: string
  slug: string
  shortDescription: string | null
  featuredImage: string | null
  category: string | null
}

interface PortfolioListingProps {
  projects: Project[]
  basePath: string
  title?: string
}

export function PortfolioListing({ projects, basePath, title }: PortfolioListingProps) {
  if (projects.length === 0) {
    return (
      <div className="py-20 text-center">
        {title && (
          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--foreground, #111827)' }}>
            {title}
          </h1>
        )}
        <p className="text-lg" style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}>
          No projet pour le moment.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {title && (
        <h1 className="text-3xl font-bold mb-8" style={{ color: 'var(--foreground, #111827)' }}>
          {title}
        </h1>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/portfolio/${project.slug}`}
            className="group block"
          >
            <div
              className="relative aspect-[4/3] rounded-xl overflow-hidden"
              style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
            >
              {project.featuredImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.featuredImage}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(to bottom right, color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff)), color-mix(in srgb, var(--foreground, #111) 12%, transparent))' }}
                >
                  <svg
                    className="w-12 h-12"
                    style={{ color: 'color-mix(in srgb, var(--foreground, #111) 25%, transparent)' }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                {project.category && (
                  <span
                    className="text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--primary-light, #5eead4)' }}
                  >
                    {project.category}
                  </span>
                )}
                <h3 className="text-white text-lg font-bold mb-1">
                  {project.title}
                </h3>
                {project.shortDescription && (
                  <p className="text-gray-300 text-sm line-clamp-2">
                    {project.shortDescription}
                  </p>
                )}
              </div>
            </div>

            {/* Title below image (visible by default) */}
            <div className="mt-3 px-1">
              {project.category && (
                <span
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
                >
                  {project.category}
                </span>
              )}
              <h3
                className="text-base font-semibold transition-colors"
                style={{ color: 'var(--foreground, #111827)' }}
              >
                {project.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
