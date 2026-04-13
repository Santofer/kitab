export type SeoAuditResult = {
  score: number
  level: "good" | "warning" | "bad"
  checks: SeoCheck[]
}

export type SeoCheck = {
  id: string
  label: string
  status: "pass" | "warning" | "fail"
  message: string
}

type AuditInput = {
  seoTitle?: string | null
  seoDescription?: string | null
  focusKeyword?: string | null
  content?: string | null
  slug?: string | null
  ogImage?: string | null
  canonicalUrl?: string | null
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

function extractHeadings(html: string): { tag: string; text: string }[] {
  const regex = /<(h[1-6])[^>]*>(.*?)<\/\1>/gi
  const headings: { tag: string; text: string }[] = []
  let match
  while ((match = regex.exec(html)) !== null) {
    headings.push({ tag: match[1].toLowerCase(), text: stripHtml(match[2]) })
  }
  return headings
}

function extractImages(html: string): { src: string; alt: string }[] {
  const regex = /<img[^>]*>/gi
  const images: { src: string; alt: string }[] = []
  let match
  while ((match = regex.exec(html)) !== null) {
    const srcMatch = match[0].match(/src=["']([^"']*)["']/)
    const altMatch = match[0].match(/alt=["']([^"']*)["']/)
    images.push({
      src: srcMatch ? srcMatch[1] : "",
      alt: altMatch ? altMatch[1] : "",
    })
  }
  return images
}

export function auditSeo(input: AuditInput): SeoAuditResult {
  const checks: SeoCheck[] = []
  const { seoTitle, seoDescription, focusKeyword, content, slug, ogImage, canonicalUrl } = input
  const plainContent = content ? stripHtml(content) : ""
  const headings = content ? extractHeadings(content) : []
  const images = content ? extractImages(content) : []
  const keyword = focusKeyword?.toLowerCase().trim() || ""

  // 1. Title length
  const titleLen = (seoTitle || "").length
  if (titleLen === 0) {
    checks.push({
      id: "title-missing",
      label: "SEO Title",
      status: "fail",
      message: "SEO title is missing",
    })
  } else if (titleLen < 30) {
    checks.push({
      id: "title-short",
      label: "SEO Title",
      status: "warning",
      message: `Title too short (${titleLen}/30-60 characters)`,
    })
  } else if (titleLen > 60) {
    checks.push({
      id: "title-long",
      label: "SEO Title",
      status: "warning",
      message: `Title too long (${titleLen}/60 max recommended)`,
    })
  } else {
    checks.push({
      id: "title-ok",
      label: "SEO Title",
      status: "pass",
      message: `Ideal length (${titleLen} characters)`,
    })
  }

  // 2. Description length
  const descLen = (seoDescription || "").length
  if (descLen === 0) {
    checks.push({
      id: "desc-missing",
      label: "Meta Description",
      status: "fail",
      message: "Meta description is missing",
    })
  } else if (descLen < 120) {
    checks.push({
      id: "desc-short",
      label: "Meta Description",
      status: "warning",
      message: `Description too short (${descLen}/120-160 characters)`,
    })
  } else if (descLen > 160) {
    checks.push({
      id: "desc-long",
      label: "Meta Description",
      status: "warning",
      message: `Description too long (${descLen}/160 max recommended)`,
    })
  } else {
    checks.push({
      id: "desc-ok",
      label: "Meta Description",
      status: "pass",
      message: `Ideal length (${descLen} characters)`,
    })
  }

  // 3. Focus keyword presence
  if (!keyword) {
    checks.push({
      id: "keyword-missing",
      label: "Focus keyword",
      status: "warning",
      message: "No focus keyword defined",
    })
  } else {
    // Keyword in title
    if (seoTitle?.toLowerCase().includes(keyword)) {
      checks.push({
        id: "keyword-title",
        label: "Keyword in title",
        status: "pass",
        message: "Keyword is present in the SEO title",
      })
    } else {
      checks.push({
        id: "keyword-title",
        label: "Keyword in title",
        status: "fail",
        message: "Keyword is not in the SEO title",
      })
    }

    // Keyword in description
    if (seoDescription?.toLowerCase().includes(keyword)) {
      checks.push({
        id: "keyword-desc",
        label: "Keyword in description",
        status: "pass",
        message: "Keyword is present in the meta description",
      })
    } else {
      checks.push({
        id: "keyword-desc",
        label: "Keyword in description",
        status: "fail",
        message: "Keyword is not in the meta description",
      })
    }

    // Keyword in content
    if (plainContent.toLowerCase().includes(keyword)) {
      checks.push({
        id: "keyword-content",
        label: "Keyword in content",
        status: "pass",
        message: "Keyword is present in the content",
      })
    } else if (plainContent) {
      checks.push({
        id: "keyword-content",
        label: "Keyword in content",
        status: "fail",
        message: "Keyword is not in the content",
      })
    }

    // Keyword in slug
    if (slug?.toLowerCase().includes(keyword.replace(/\s+/g, "-"))) {
      checks.push({
        id: "keyword-slug",
        label: "Keyword in URL",
        status: "pass",
        message: "Keyword is present in the slug",
      })
    } else if (slug) {
      checks.push({
        id: "keyword-slug",
        label: "Keyword in URL",
        status: "warning",
        message: "Keyword is not in the slug",
      })
    }

    // Keyword in headings
    const keywordInH = headings.some((h) =>
      h.text.toLowerCase().includes(keyword)
    )
    if (headings.length > 0) {
      if (keywordInH) {
        checks.push({
          id: "keyword-heading",
          label: "Keyword in headings",
          status: "pass",
          message: "Keyword is present in at least one heading (H2/H3)",
        })
      } else {
        checks.push({
          id: "keyword-heading",
          label: "Keyword in headings",
          status: "warning",
          message: "Keyword is not in any heading (H2/H3)",
        })
      }
    }
  }

  // 4. Content length
  if (plainContent) {
    const wordCount = plainContent.split(/\s+/).filter(Boolean).length
    if (wordCount < 100) {
      checks.push({
        id: "content-short",
        label: "Content length",
        status: "warning",
        message: `Short content (${wordCount} words). Aim for 300+ words`,
      })
    } else if (wordCount < 300) {
      checks.push({
        id: "content-medium",
        label: "Content length",
        status: "warning",
        message: `Medium content (${wordCount} words). Aim for 300+ words`,
      })
    } else {
      checks.push({
        id: "content-ok",
        label: "Content length",
        status: "pass",
        message: `Good length (${wordCount} words)`,
      })
    }
  }

  // 5. Images alt text
  if (images.length > 0) {
    const withoutAlt = images.filter((img) => !img.alt.trim())
    if (withoutAlt.length === 0) {
      checks.push({
        id: "img-alt",
        label: "Alt text",
        status: "pass",
        message: "All images have alt text",
      })
    } else {
      checks.push({
        id: "img-alt",
        label: "Alt text",
        status: "warning",
        message: `${withoutAlt.length}/${images.length} image(s) missing alt text`,
      })
    }
  }

  // 6. Heading hierarchy
  if (headings.length > 0) {
    const h1Count = headings.filter((h) => h.tag === "h1").length
    if (h1Count === 0) {
      checks.push({
        id: "heading-no-h1",
        label: "H1 Heading",
        status: "warning",
        message: "No H1 heading found in content",
      })
    } else if (h1Count === 1) {
      checks.push({
        id: "heading-h1-ok",
        label: "H1 Heading",
        status: "pass",
        message: "Single H1 found — good practice",
      })
    } else {
      checks.push({
        id: "heading-h1-multiple",
        label: "H1 Heading",
        status: "warning",
        message: `${h1Count} H1 found — only one H1 recommended`,
      })
    }
  }

  // 7. Slug optimization
  if (slug) {
    const slugLen = slug.length
    if (slugLen > 60) {
      checks.push({
        id: "slug-long",
        label: "URL (slug)",
        status: "warning",
        message: `Slug too long (${slugLen} characters). Aim for under 60`,
      })
    } else if (/[A-Z]/.test(slug)) {
      checks.push({
        id: "slug-case",
        label: "URL (slug)",
        status: "warning",
        message: "Slug contains uppercase letters — use lowercase only",
      })
    } else {
      checks.push({
        id: "slug-ok",
        label: "URL (slug)",
        status: "pass",
        message: "Slug optimized",
      })
    }
  }

  // 8. Open Graph
  if (ogImage) {
    checks.push({
      id: "og-image",
      label: "Image Open Graph",
      status: "pass",
      message: "OG image set for social sharing",
    })
  } else {
    checks.push({
      id: "og-image-missing",
      label: "Image Open Graph",
      status: "warning",
      message: "No OG image — social shares will be less engaging",
    })
  }

  // Calculate score
  let total = checks.length
  if (total === 0) total = 1
  const passed = checks.filter((c) => c.status === "pass").length
  const warnings = checks.filter((c) => c.status === "warning").length
  const score = Math.round(((passed + warnings * 0.5) / total) * 100)

  const level: SeoAuditResult["level"] =
    score >= 80 ? "good" : score >= 50 ? "warning" : "bad"

  return { score, level, checks }
}
