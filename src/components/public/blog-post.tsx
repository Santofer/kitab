import Link from "next/link"
import { sanitizeHTML } from "@/lib/sanitize"

type BlogPostData = {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  author: string | null
  category: string | null
  tags: string | null
  publishedAt: Date | string | null
  createdAt: Date | string
}

interface BlogPostProps {
  post: BlogPostData
  basePath: string
}

export function BlogPostRenderer({ post, basePath }: BlogPostProps) {
  const tagsList = post.tags
    ? post.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : []

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      {/* Back link + Category */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
        <Link
          href={basePath}
          className="inline-flex items-center gap-1 text-sm transition-colors"
          style={{ color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Retour au blog
        </Link>

        {post.category && (
          <span
            className="inline-block text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--primary, #0d9488)' }}
          >
            {post.category}
          </span>
        )}
      </div>

      {/* Title */}
      <h1
        className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight"
        style={{ color: 'var(--foreground, #111827)' }}
      >
        {post.title}
      </h1>

      {/* Author & Date */}
      <div
        className="flex items-center gap-3 text-sm mb-8 pb-8"
        style={{
          color: 'color-mix(in srgb, var(--foreground, #111) 55%, transparent)',
          borderBottomWidth: '1px',
          borderBottomStyle: 'solid',
          borderBottomColor: 'color-mix(in srgb, var(--foreground, #111) 12%, transparent)',
        }}
      >
        {post.author && (
          <span className="font-medium" style={{ color: 'var(--foreground, #374151)' }}>{post.author}</span>
        )}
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

      {/* Featured Image */}
      {post.featuredImage && (
        <div
          className="aspect-video rounded-xl overflow-hidden mb-10"
          style={{ backgroundColor: 'color-mix(in srgb, var(--primary, #0d9488) 15%, var(--background, #fff))' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.featuredImage}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div
        className="tiptap-content prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeHTML(post.content) }}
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
