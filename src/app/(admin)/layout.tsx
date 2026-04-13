import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AdminSidebar } from "@/components/shared/admin-sidebar"
import { AdminTopbar } from "@/components/shared/admin-topbar"
import { ThemeProvider } from "@/components/shared/theme-provider"
import { Toaster } from "@/components/ui/sonner"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground">
        <SidebarProvider>
          <AdminSidebar />
          <main className="flex-1 flex flex-col min-h-screen">
            <AdminTopbar>
              <SidebarTrigger />
            </AdminTopbar>
            <div className="flex-1 p-4 md:p-6 overflow-x-hidden"><div className="max-w-screen-xl mx-auto">{children}</div></div>
          </main>
        </SidebarProvider>
        <Toaster />
      </div>
    </ThemeProvider>
  )
}
