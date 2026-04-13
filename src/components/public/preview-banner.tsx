"use client"

export function PreviewBanner() {
  return (
    <div className="relative z-[9999] bg-amber-500 text-amber-950 text-center py-2 px-4 text-sm font-medium shadow-md">
      <span className="inline-flex items-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        MODE PREVIEW — Cette page n&apos;est pas encore publishede
      </span>
    </div>
  )
}
