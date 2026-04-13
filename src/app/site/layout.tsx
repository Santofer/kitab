import { PageTransitions } from "@/components/public/page-transitions"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <PageTransitions type="fade" duration={250} />
      {children}
    </>
  )
}
