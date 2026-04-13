interface PageCustomCodeProps {
  headCode?: string | null
  bodyCode?: string | null
}

/**
 * Renders per-page custom code injection (headCode and bodyCode).
 * headCode: Custom CSS/JS injected inline (e.g. <style>, <script> tags)
 * bodyCode: Custom HTML injected before closing of page content
 */
export function PageCustomCode({ headCode, bodyCode }: PageCustomCodeProps) {
  if (!headCode && !bodyCode) return null

  return (
    <>
      {headCode && (
        <div
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: headCode }}
        />
      )}
      {bodyCode && (
        <div
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: bodyCode }}
        />
      )}
    </>
  )
}
