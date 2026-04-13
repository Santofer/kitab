import Link from "next/link"

type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  featuredImage: string | null
  author: string | null
  category: string | null
  publishedAt: Date | string | null
  createdAt: Date | string
}

interface BlogListingProps {
  posts: BlogPost[]
  basePath: string
  title?: string
}

export function BlogListing({ posts, basePath, title }: BlogListingProps) {
  if (posts.length === 0) {
    return (
      <div className="py-20 text-center">
        {title && (
          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--foreground, #111827)' }}>
            {title}
          </h1>
        )}
        <p className="text-lg" style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}>
          No articles at the moment.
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
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="group block"
          >
            <article
              className="h-full flex flex-col rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-300"
              style={{ borderWidth: '1px', borderStyle: 'solid', borderColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)' }}
            >
              {/* Image */}
              <div
                className="aspect-[16/10] overflow-hidden"
                style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
              >
                {post.featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg
                      className="w-12 h-12"
                      style={{ color: 'color-mix(in srgb, var(--foreground, #111) 25%, transparent)' }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 p-5 flex flex-col">
                {post.category && (
                  <span
                    className="inline-block text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: 'var(--primary, #0d9488)' }}
                  >
                    {post.category}
                  </span>
                )}
                <h3
                  className="text-lg font-bold mb-2 transition-colors line-clamp-2"
                  style={{ color: 'var(--foreground, #111827)' }}
                >
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p
                    className="text-sm mb-4 line-clamp-3 flex-1"
                    style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
                  >
                    {post.excerpt}
                  </p>
                )}
                <div
                  className="flex items-center gap-2 text-xs mt-auto pt-3"
                  style={{
                    color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)',
                    borderTopWidth: '1px',
                    borderTopStyle: 'solid',
                    borderTopColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)',
                  }}
                >
                  {post.author && <span>{post.author}</span>}
                  {post.author && post.publishedAt && <span>·</span>}
                  {post.publishedAt && (
                    <time>
                      {new Date(post.publishedAt).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </time>
                  )}
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  )
}
