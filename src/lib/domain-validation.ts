const RESERVED_SUBDOMAINS = ["app", "www", "api", "admin", "mail", "ftp", "smtp", "pop", "ns1", "ns2", "cdn", "static", "assets", "blog", "dev", "staging", "test"]

export function validateSubdomain(subdomain: string): { valid: boolean; error?: string } {
  if (!subdomain) return { valid: false, error: "Subdomain is required" }
  if (subdomain.length < 3) return { valid: false, error: "Minimum 3 characters" }
  if (subdomain.length > 63) return { valid: false, error: "Maximum 63 characters" }
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(subdomain)) return { valid: false, error: "Only lowercase letters, numbers, and hyphens are allowed" }
  if (RESERVED_SUBDOMAINS.includes(subdomain)) return { valid: false, error: "This subdomain is reserved" }
  return { valid: true }
}

export function validateCustomDomain(domain: string): { valid: boolean; error?: string } {
  if (!domain) return { valid: true } // optional
  const baseDomain = process.env.BASE_DOMAIN || "localhost"
  if (baseDomain !== "localhost" && domain.endsWith(`.${baseDomain}`)) return { valid: false, error: "Use the subdomain field for subdomains" }
  if (!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?.)+[a-z]{2,}$/.test(domain.toLowerCase())) return { valid: false, error: "Invalid domain format" }
  return { valid: true }
}
