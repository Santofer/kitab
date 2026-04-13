import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/ui/sonner"

export default function BuilderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      storageKey="editor-theme"
      enableSystem={false}
    >
      <div className="h-screen overflow-hidden bg-background text-foreground">
        {children}
        <Toaster />
      </div>
    </ThemeProvider>
  )
}
