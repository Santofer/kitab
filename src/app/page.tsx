import { redirect } from "next/navigation"

// Root page — middleware handles redirect to /dashboard or /login
export default function Home() {
  redirect("/dashboard")
}
