import Link from "next/link"

type Service = {
  id: string
  title: string
  slug: string
  shortDescription: string | null
  icon: string | null
  featuredImage: string | null
  category: string | null
}

interface ServiceListingProps {
  services: Service[]
  basePath: string
  title?: string
}

export function ServiceListing({ services, basePath, title }: ServiceListingProps) {
  if (services.length === 0) {
    return (
      <div className="py-20 text-center">
        {title && (
          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--foreground, #111827)' }}>
            {title}
          </h1>
        )}
        <p className="text-lg" style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}>
          No service pour le moment.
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => (
          <Link
            key={service.id}
            href={`/services/${service.slug}`}
            className="group block"
          >
            <article
              className="h-full flex flex-col rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
              style={{ borderWidth: '1px', borderStyle: 'solid', borderColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)' }}
            >
              {/* Image / Icon */}
              <div
                className="aspect-[16/10] overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
              >
                {service.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.featuredImage}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : service.icon ? (
                  <span className="text-5xl">{service.icon}</span>
                ) : (
                  <svg
                    className="w-12 h-12"
                    style={{ color: 'color-mix(in srgb, var(--foreground, #111) 25%, transparent)' }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 p-5 flex flex-col">
                {service.category && (
                  <span
                    className="inline-block text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--primary, #0d9488)' }}
                  >
                    {service.category}
                  </span>
                )}
                <h3
                  className="text-lg font-bold mb-2 transition-colors line-clamp-2"
                  style={{ color: 'var(--foreground, #111827)' }}
                >
                  {service.title}
                </h3>
                {service.shortDescription && (
                  <p
                    className="text-sm mb-4 line-clamp-3 flex-1"
                    style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
                  >
                    {service.shortDescription}
                  </p>
                )}
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  )
}
