"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Building2,
  User,
  Shield,
  Globe,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  Zap,
  CircleCheck,
  CircleAlert,
  Mail,
} from "lucide-react"
import { toast } from "sonner"

type Tenant = {
  id: string
  name: string
  slug: string
  subdomain: string | null
  customDomain: string | null
  plan: string
  logo: string | null
  brandColors: string | null
  aiAnthropicKey: string | null
  aiAnthropicModel: string | null
  aiOpenaiKey: string | null
  aiOpenaiModel: string | null
  aiOllamaUrl: string | null
  aiOllamaModel: string | null
  createdAt: string
  updatedAt: string
}

type UserInfo = {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
}

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  owner: "Owner",
  admin: "Administrator",
  editor: "Editor",
  viewer: "Viewer",
}

const planLabels: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
  enterprise: "Enterprise",
}

// ---- Provider Test Status ----

type TestStatus = "idle" | "testing" | "success" | "error"

// ---- Main Component ----

export default function SettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingAi, setSavingAi] = useState(false)

  // Editable fields — Organisation
  const [orgName, setOrgName] = useState("")
  const [subdomain, setSubdomain] = useState("")
  const [customDomain, setCustomDomain] = useState("")
  const [error, setError] = useState<string | null>(null)

  // Editable fields — AI
  const [aiAnthropicKey, setAiAnthropicKey] = useState("")
  const [aiAnthropicModel, setAiAnthropicModel] = useState("")
  const [aiOpenaiKey, setAiOpenaiKey] = useState("")
  const [aiOpenaiModel, setAiOpenaiModel] = useState("")
  const [aiOllamaUrl, setAiOllamaUrl] = useState("")
  const [aiOllamaModel, setAiOllamaModel] = useState("")

  // Editable fields — SMTP
  const [smtpHost, setSmtpHost] = useState("")
  const [smtpPort, setSmtpPort] = useState("")
  const [smtpUser, setSmtpUser] = useState("")
  const [smtpPass, setSmtpPass] = useState("")
  const [smtpFrom, setSmtpFrom] = useState("")
  const [smtpSecure, setSmtpSecure] = useState(false)
  const [savingSmtp, setSavingSmtp] = useState(false)
  const [smtpTestStatus, setSmtpTestStatus] = useState<TestStatus>("idle")
  const [smtpTestMsg, setSmtpTestMsg] = useState("")

  // Show/hide keys
  const [showAnthropicKey, setShowAnthropicKey] = useState(false)
  const [showOpenaiKey, setShowOpenaiKey] = useState(false)
  const [showSmtpPass, setShowSmtpPass] = useState(false)

  // Plan usage
  const [planUsage, setPlanUsage] = useState<{
    plan: string
    limits: { sites: number; pagesPerSite: number; storageMb: number; customDomain: boolean }
    usage: { sites: number; storageMb: number }
  } | null>(null)

  // Test status per provider
  const [anthropicTest, setAnthropicTest] = useState<TestStatus>("idle")
  const [anthropicTestMsg, setAnthropicTestMsg] = useState("")
  const [openaiTest, setOpenaiTest] = useState<TestStatus>("idle")
  const [openaiTestMsg, setOpenaiTestMsg] = useState("")
  const [ollamaTest, setOllamaTest] = useState<TestStatus>("idle")
  const [ollamaTestMsg, setOllamaTestMsg] = useState("")

  useEffect(() => {
    async function fetchData() {
      try {
        const [tenantRes, userRes] = await Promise.all([
          fetch("/api/tenant"),
          fetch("/api/auth/session"),
        ])
        if (tenantRes.ok) {
          const t = await tenantRes.json()
          setTenant(t)
          setOrgName(t.name)
          setSubdomain(t.subdomain || "")
          setCustomDomain(t.customDomain || "")
          // AI fields
          setAiAnthropicKey(t.aiAnthropicKey || "")
          setAiAnthropicModel(t.aiAnthropicModel || "")
          setAiOpenaiKey(t.aiOpenaiKey || "")
          setAiOpenaiModel(t.aiOpenaiModel || "")
          setAiOllamaUrl(t.aiOllamaUrl || "")
          setAiOllamaModel(t.aiOllamaModel || "")
          // SMTP fields
          setSmtpHost(t.smtpHost || "")
          setSmtpPort(t.smtpPort ? String(t.smtpPort) : "")
          setSmtpUser(t.smtpUser || "")
          setSmtpPass(t.smtpPass || "")
          setSmtpFrom(t.smtpFrom || "")
          setSmtpSecure(t.smtpSecure || false)
        }
        if (userRes.ok) {
          const session = await userRes.json()
          if (session?.user) {
            setUser(session.user)
          }
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
    fetch("/api/tenant/usage").then((r) => r.json()).then(setPlanUsage).catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch("/api/tenant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: orgName,
          subdomain: subdomain || undefined,
          customDomain: customDomain || null,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        setTenant(updated)
        toast.success("Settings saved")
      } else {
        const data = await res.json()
        setError(data.error || "Error saving settings")
        toast.error(data.error || "Error saving settings")
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAi = async () => {
    setSavingAi(true)
    try {
      const res = await fetch("/api/tenant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiAnthropicKey: aiAnthropicKey || null,
          aiAnthropicModel: aiAnthropicModel || null,
          aiOpenaiKey: aiOpenaiKey || null,
          aiOpenaiModel: aiOpenaiModel || null,
          aiOllamaUrl: aiOllamaUrl || null,
          aiOllamaModel: aiOllamaModel || null,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        setTenant(updated)
        setAiAnthropicKey(updated.aiAnthropicKey || "")
        setAiOpenaiKey(updated.aiOpenaiKey || "")
        // Non-masked fields
        setAiAnthropicModel(updated.aiAnthropicModel || "")
        setAiOpenaiModel(updated.aiOpenaiModel || "")
        setAiOllamaUrl(updated.aiOllamaUrl || "")
        setAiOllamaModel(updated.aiOllamaModel || "")
        toast.success("AI configuration saved")
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || `Server error (${res.status})`)
      }
    } catch (err) {
      console.error("AI save error:", err)
      toast.error("Server connection error")
    } finally {
      setSavingAi(false)
    }
  }

  const testProvider = async (provider: "anthropic" | "openai" | "ollama") => {
    const setStatus = provider === "anthropic" ? setAnthropicTest : provider === "openai" ? setOpenaiTest : setOllamaTest
    const setMsg = provider === "anthropic" ? setAnthropicTestMsg : provider === "openai" ? setOpenaiTestMsg : setOllamaTestMsg

    setStatus("testing")
    setMsg("")

    try {
      // For keys that start with "••", we need the real key — tell user to re-enter
      const key = provider === "anthropic" ? aiAnthropicKey : provider === "openai" ? aiOpenaiKey : undefined
      if ((provider === "anthropic" || provider === "openai") && (!key || key.startsWith("••"))) {
        setStatus("error")
        setMsg("Enter the full API key to test")
        return
      }

      const res = await fetch("/api/ai/test-provider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          apiKey: key,
          baseUrl: provider === "ollama" ? aiOllamaUrl : undefined,
          model: provider === "anthropic" ? aiAnthropicModel : provider === "openai" ? aiOpenaiModel : aiOllamaModel,
        }),
      })

      const data = await res.json()
      if (data.ok) {
        setStatus("success")
        setMsg(data.message || "Connected")
      } else {
        setStatus("error")
        setMsg(data.error || "Connection failed")
      }
    } catch {
      setStatus("error")
      setMsg("Connection error")
    }
  }

  const handleSaveSmtp = async () => {
    setSavingSmtp(true)
    try {
      const res = await fetch("/api/tenant", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smtpHost: smtpHost || null,
          smtpPort: smtpPort ? parseInt(smtpPort) : null,
          smtpUser: smtpUser || null,
          smtpPass: smtpPass || null,
          smtpFrom: smtpFrom || null,
          smtpSecure,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        setTenant(updated)
        toast.success("SMTP configuration saved")
      } else {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || `Server error (${res.status})`)
      }
    } catch {
      toast.error("Connection error")
    } finally {
      setSavingSmtp(false)
    }
  }

  const testSmtp = async () => {
    setSmtpTestStatus("testing")
    setSmtpTestMsg("")
    try {
      const res = await fetch("/api/tenant/test-smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host: smtpHost,
          port: smtpPort ? parseInt(smtpPort) : 587,
          user: smtpUser,
          pass: smtpPass,
          secure: smtpSecure,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setSmtpTestStatus("success")
        setSmtpTestMsg("SMTP connection successful")
      } else {
        setSmtpTestStatus("error")
        setSmtpTestMsg(data.error || "Connection failed")
      }
    } catch {
      setSmtpTestStatus("error")
      setSmtpTestMsg("Connection error")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Workspace and profile settings
        </p>
      </div>

      {/* Plan & Usage */}
      {planUsage && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Plan & Usage</CardTitle>
              </div>
              {user && ["super_admin", "owner"].includes(user.role) && (
                <select
                  value={planUsage.plan}
                  onChange={async (e) => {
                    const newPlan = e.target.value
                    try {
                      const res = await fetch("/api/tenant", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ plan: newPlan }),
                      })
                      if (res.ok) {
                        toast.success(`Plan updated: ${planLabels[newPlan] || newPlan}`)
                        const usage = await fetch("/api/tenant/usage").then((r) => r.json())
                        setPlanUsage(usage)
                      } else {
                        const data = await res.json()
                        toast.error(data.error || "Error changing plan")
                      }
                    } catch {
                      toast.error("Connection error")
                    }
                  }}
                  className="h-8 rounded-md border border-border bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="free">Free</option>
                  <option value="starter">Starter</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              )}
            </div>
            <CardDescription>
              Current plan: <Badge variant="outline" className="ml-1">{planLabels[planUsage.plan] || planUsage.plan}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Sites */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sites</span>
                  <span className="font-medium">
                    {planUsage.usage.sites} / {planUsage.limits.sites === -1 ? "∞" : planUsage.limits.sites}
                  </span>
                </div>
                {planUsage.limits.sites !== -1 && (
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, (planUsage.usage.sites / planUsage.limits.sites) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Storage */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Storage</span>
                  <span className="font-medium">
                    {planUsage.usage.storageMb} MB / {planUsage.limits.storageMb === -1 ? "∞" : `${planUsage.limits.storageMb} MB`}
                  </span>
                </div>
                {planUsage.limits.storageMb !== -1 && (
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, (planUsage.usage.storageMb / planUsage.limits.storageMb) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Pages per site */}
              <div className="text-sm">
                <span className="text-muted-foreground">Pages / site: </span>
                <span className="font-medium">{planUsage.limits.pagesPerSite === -1 ? "Unlimited" : planUsage.limits.pagesPerSite}</span>
              </div>

              {/* Custom domain */}
              <div className="text-sm">
                <span className="text-muted-foreground">Custom domain: </span>
                <span className="font-medium">{planUsage.limits.customDomain ? "Yes" : "No"}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Organisation — Editable */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Organization</CardTitle>
            </div>
            <CardDescription>
              Workspace information and configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="org-name">Organization name</Label>
                <Input
                  id="org-name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="My Agency"
                />
              </div>
              <div className="space-y-2">
                <Label>Plan</Label>
                <div className="flex items-center h-10">
                  <Badge variant="secondary" className="text-sm">
                    {planLabels[tenant?.plan || "free"] || tenant?.plan}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Domains Section */}
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium">Domains</h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subdomain">Subdomain</Label>
                  <div className="flex items-center gap-0">
                    <Input
                      id="subdomain"
                      value={subdomain}
                      onChange={(e) => setSubdomain(e.target.value.toLowerCase())}
                      placeholder="my-agency"
                      className="rounded-r-none"
                    />
                    <span className="flex items-center h-10 px-3 rounded-r-md border border-l-0 bg-muted text-sm text-muted-foreground whitworkspace-nowrap">
                      .{process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    3-63 characters, lowercase letters, numbers, and hyphens
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-domain">Custom domain</Label>
                  <Input
                    id="custom-domain"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value.toLowerCase())}
                    placeholder="monsite.com"
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional — your own domain name
                  </p>
                </div>
              </div>

              {customDomain && (
                <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    <p className="text-sm font-medium">DNS configuration required</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Add a CNAME record pointing to your Kitab instance domain.
                  </p>
                  <div className="bg-background rounded border p-3 font-mono text-xs">
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-muted-foreground">Type</span>
                      <span className="text-muted-foreground">Name</span>
                      <span className="text-muted-foreground">Value</span>
                      <span>CNAME</span>
                      <span>{customDomain}</span>
                      <span>{process.env.NEXT_PUBLIC_SITE_DOMAIN || "your-kitab-instance.com"}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ========== AI Provider Settings ========== */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Artificial Intelligence</CardTitle>
            </div>
            <CardDescription>
              Configure your AI providers for page and content generation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Anthropic Card */}
            <AIProviderCard
              title="Anthropic (Claude)"
              description="Claude Sonnet, Opus, Haiku"
              hasKey={!!aiAnthropicKey}
              testStatus={anthropicTest}
              testMessage={anthropicTestMsg}
              onTest={() => testProvider("anthropic")}
            >
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="anthropic-key" className="text-xs">API Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="anthropic-key"
                        type={showAnthropicKey ? "text" : "password"}
                        value={aiAnthropicKey}
                        onChange={(e) => setAiAnthropicKey(e.target.value)}
                        placeholder="sk-ant-api03-..."
                        className="pr-10 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAnthropicKey(!showAnthropicKey)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showAnthropicKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="anthropic-model" className="text-xs">Model</Label>
                  <Input
                    id="anthropic-model"
                    value={aiAnthropicModel}
                    onChange={(e) => setAiAnthropicModel(e.target.value)}
                    placeholder="claude-sonnet-4-20250514"
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </AIProviderCard>

            {/* OpenAI Card */}
            <AIProviderCard
              title="OpenAI"
              description="GPT-4o, GPT-4o-mini, o1"
              hasKey={!!aiOpenaiKey}
              testStatus={openaiTest}
              testMessage={openaiTestMsg}
              onTest={() => testProvider("openai")}
            >
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="openai-key" className="text-xs">API Key</Label>
                  <div className="relative">
                    <Input
                      id="openai-key"
                      type={showOpenaiKey ? "text" : "password"}
                      value={aiOpenaiKey}
                      onChange={(e) => setAiOpenaiKey(e.target.value)}
                      placeholder="sk-..."
                      className="pr-10 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showOpenaiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="openai-model" className="text-xs">Model</Label>
                  <Input
                    id="openai-model"
                    value={aiOpenaiModel}
                    onChange={(e) => setAiOpenaiModel(e.target.value)}
                    placeholder="gpt-4o-mini"
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </AIProviderCard>

            {/* Ollama Card */}
            <AIProviderCard
              title="Ollama (Local)"
              description="Llama 3, Mistral, CodeGemma"
              hasKey={!!aiOllamaUrl}
              testStatus={ollamaTest}
              testMessage={ollamaTestMsg}
              onTest={() => testProvider("ollama")}
            >
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ollama-url" className="text-xs">Base URL</Label>
                  <Input
                    id="ollama-url"
                    value={aiOllamaUrl}
                    onChange={(e) => setAiOllamaUrl(e.target.value)}
                    placeholder="http://localhost:11434"
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ollama-model" className="text-xs">Model</Label>
                  <Input
                    id="ollama-model"
                    value={aiOllamaModel}
                    onChange={(e) => setAiOllamaModel(e.target.value)}
                    placeholder="llama3"
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </AIProviderCard>

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleSaveAi} disabled={savingAi}>
                {savingAi ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save AI config
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ========== SMTP Settings ========== */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Email (SMTP)</CardTitle>
            </div>
            <CardDescription>
              SMTP server configuration for sending notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="smtp-host" className="text-xs">SMTP Server</Label>
                <Input
                  id="smtp-host"
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                  placeholder="smtp.gmail.com"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="smtp-port" className="text-xs">Port</Label>
                <Input
                  id="smtp-port"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                  placeholder="587"
                  className="font-mono text-xs"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="smtp-user" className="text-xs">Username</Label>
                <Input
                  id="smtp-user"
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  placeholder="user@gmail.com"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="smtp-pass" className="text-xs">Password</Label>
                <div className="relative">
                  <Input
                    id="smtp-pass"
                    type={showSmtpPass ? "text" : "password"}
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    placeholder="••••••••"
                    className="pr-10 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSmtpPass(!showSmtpPass)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showSmtpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="smtp-from" className="text-xs">From address</Label>
                <Input
                  id="smtp-from"
                  value={smtpFrom}
                  onChange={(e) => setSmtpFrom(e.target.value)}
                  placeholder="noreply@example.com"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Security</Label>
                <div className="flex items-center gap-2 h-10">
                  <input
                    type="checkbox"
                    id="smtp-secure"
                    checked={smtpSecure}
                    onChange={(e) => setSmtpSecure(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="smtp-secure" className="text-xs font-normal text-muted-foreground">
                    Use TLS/SSL (port 465)
                  </Label>
                </div>
              </div>
            </div>

            {/* Test + Save */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-2">
                {smtpTestStatus === "testing" && (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Testing...</span>
                  </>
                )}
                {smtpTestStatus === "success" && (
                  <>
                    <CircleCheck className="h-3.5 w-3.5 text-green-600" />
                    <span className="text-xs text-green-600">{smtpTestMsg}</span>
                  </>
                )}
                {smtpTestStatus === "error" && (
                  <>
                    <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                    <span className="text-xs text-red-500 max-w-[300px] truncate">{smtpTestMsg}</span>
                  </>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testSmtp}
                  disabled={smtpTestStatus === "testing" || !smtpHost}
                  className="text-xs h-7"
                >
                  <Zap className="h-3 w-3 mr-1" />
                  Test
                </Button>
                <Button onClick={handleSaveSmtp} disabled={savingSmtp} size="sm">
                  {savingSmtp ? (
                    <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  ) : (
                    <Save className="mr-1 h-3 w-3" />
                  )}
                  Saver
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Profile — Read only */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Profile</CardTitle>
            </div>
            <CardDescription>
              Your personal information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{user?.name || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <Badge>
                  {roleLabels[user?.role || "editor"] || user?.role}
                </Badge>
              </div>
            </div>
            {user?.createdAt && (
              <div>
                <p className="text-sm text-muted-foreground">Member since</p>
                <p className="font-medium">
                  {new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tenant Info Summary */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Access</CardTitle>
            </div>
            <CardDescription>
              Access URLs for your site
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tenant?.subdomain && (
              <div>
                <p className="text-sm text-muted-foreground">Subdomain</p>
                <p className="font-medium text-blue-600">
                  {tenant.subdomain}.{process.env.NEXT_PUBLIC_SITE_DOMAIN || "localhost"}
                </p>
              </div>
            )}
            {tenant?.customDomain && (
              <div>
                <p className="text-sm text-muted-foreground">Custom domain</p>
                <p className="font-medium text-blue-600">
                  {tenant.customDomain}
                </p>
              </div>
            )}
            {!tenant?.subdomain && !tenant?.customDomain && (
              <p className="text-sm text-muted-foreground">
                No domain configured. Set up a subdomain above.
              </p>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Internal slug</p>
              <p className="font-medium font-mono text-xs">{tenant?.slug}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ---- AI Provider Card ----

function AIProviderCard({
  title,
  description,
  hasKey,
  testStatus,
  testMessage,
  onTest,
  children,
}: {
  title: string
  description: string
  hasKey: boolean
  testStatus: TestStatus
  testMessage: string
  onTest: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border bg-muted/20 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background border">
            <Zap className="h-4 w-4 text-foreground" />
          </div>
          <div>
            <h4 className="text-sm font-medium">{title}</h4>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Status indicator */}
          {hasKey ? (
            <Badge variant="secondary" className="text-xs gap-1 bg-green-100 text-green-700 border-green-200">
              <CircleCheck className="h-3 w-3" />
              Configured
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs gap-1 bg-amber-50 text-amber-600 border-amber-200">
              <CircleAlert className="h-3 w-3" />
              Not configured
            </Badge>
          )}
        </div>
      </div>

      {children}

      {/* Test connection */}
      <div className="flex items-center justify-between pt-2 border-t border-border/30">
        <div className="flex items-center gap-2">
          {testStatus === "testing" && (
            <>
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Testing...</span>
            </>
          )}
          {testStatus === "success" && (
            <>
              <CircleCheck className="h-3.5 w-3.5 text-green-600" />
              <span className="text-xs text-green-600">{testMessage}</span>
            </>
          )}
          {testStatus === "error" && (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-red-500" />
              <span className="text-xs text-red-500 max-w-[300px] truncate">{testMessage}</span>
            </>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onTest}
          disabled={testStatus === "testing"}
          className="text-xs h-7"
        >
          {testStatus === "testing" ? (
            <Loader2 className="h-3 w-3 animate-spin mr-1" />
          ) : (
            <Zap className="h-3 w-3 mr-1" />
          )}
          Test
        </Button>
      </div>
    </div>
  )
}
