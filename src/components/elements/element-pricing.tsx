"use client"

import { useState } from "react"
import type { EditorNode, PricingPlan } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { Check, CreditCard } from "lucide-react"

interface ElementPricingProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    name: "Basic",
    price: "$9",
    period: "/month",
    description: "Perfect for getting started",
    features: ["1 Project", "5GB Storage", "Basic Support", "Email Notifications"],
    buttonText: "Get Started",
    buttonHref: "#",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Best for growing businesses",
    features: ["10 Projects", "50GB Storage", "Priority Support", "Advanced Analytics", "Custom Domain", "Team Collaboration"],
    buttonText: "Start Free Trial",
    buttonHref: "#",
    highlighted: true,
    badge: "Popular",
  },
  {
    name: "Enterprise",
    price: "$79",
    period: "/month",
    description: "For large-scale operations",
    features: ["Unlimited Projects", "500GB Storage", "24/7 Support", "Advanced Analytics", "Custom Domain", "Team Collaboration", "API Access", "SLA Guarantee"],
    buttonText: "Contact Sales",
    buttonHref: "#",
    highlighted: false,
  },
]

export function ElementPricing({ node, isEditor }: ElementPricingProps) {
  const plans = (node.props.pricingPlans as PricingPlan[]) || DEFAULT_PLANS
  const columns = Number(node.props.pricingColumns) || 3
  const showToggle = node.props.pricingToggle === true
  const annualDiscount = Number(node.props.pricingAnnualDiscount) || 20

  const [isAnnual, setIsAnnual] = useState(false)

  const s = node.styles
  const wrapperStyle: React.CSSProperties = {
    width: s.width || "100%",
    maxWidth: s.maxWidth,
    marginTop: s.marginTop,
    marginRight: s.marginRight,
    marginBottom: s.marginBottom,
    marginLeft: s.marginLeft,
    paddingTop: s.paddingTop,
    paddingRight: s.paddingRight,
    paddingBottom: s.paddingBottom,
    paddingLeft: s.paddingLeft,
    fontFamily: s.fontFamily || "var(--gs-font-body, 'Inter', sans-serif)",
    opacity: s.opacity,
    boxShadow: s.boxShadow,
    transform: s.transform,
    filter: s.filter,
    zIndex: s.zIndex,
  }

  const getAdjustedPrice = (price: string): string => {
    if (!isAnnual) return price
    const num = parseFloat(price.replace(/[^0-9.]/g, ""))
    if (isNaN(num)) return price
    const prefix = price.replace(/[0-9.]/g, "").trim()
    const adjusted = Math.round(num * (1 - annualDiscount / 100))
    return `${prefix}${adjusted}`
  }

  if (plans.length === 0 && isEditor) {
    return (
      <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
        <div
          style={{
            border: "2px dashed rgba(0,0,0,0.1)",
            borderRadius: "12px",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <CreditCard style={{ margin: "0 auto 8px", opacity: 0.4 }} size={32} />
          <p style={{ fontSize: "14px", opacity: 0.5 }}>Pricing Table</p>
          <p style={{ fontSize: "12px", opacity: 0.35, marginTop: "4px" }}>Add plans in the props panel</p>
        </div>
      </div>
    )
  }

  return (
    <div style={wrapperStyle} className={cn(node.className)} data-node-id={node.id}>
      {/* Toggle */}
      {showToggle && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            marginBottom: "32px",
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: isAnnual ? 400 : 600,
              color: isAnnual ? "rgba(0,0,0,0.4)" : "var(--foreground, #0a0a0a)",
              transition: "all 0.2s",
            }}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            style={{
              position: "relative",
              width: "48px",
              height: "26px",
              borderRadius: "13px",
              backgroundColor: isAnnual ? "#3b82f6" : "#d4d4d8",
              border: "none",
              cursor: "pointer",
              transition: "background-color 0.2s",
              padding: 0,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: "3px",
                left: isAnnual ? "25px" : "3px",
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                backgroundColor: "#ffffff",
                transition: "left 0.2s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }}
            />
          </button>
          <span
            style={{
              fontSize: "14px",
              fontWeight: isAnnual ? 600 : 400,
              color: isAnnual ? "var(--foreground, #0a0a0a)" : "rgba(0,0,0,0.4)",
              transition: "all 0.2s",
            }}
          >
            Annual
            {annualDiscount > 0 && (
              <span
                style={{
                  marginLeft: "6px",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#16a34a",
                  backgroundColor: "#dcfce7",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                Save {annualDiscount}%
              </span>
            )}
          </span>
        </div>
      )}

      {/* Plans grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(columns, plans.length)}, 1fr)`,
          gap: "24px",
          alignItems: "start",
        }}
      >
        {plans.map((plan, index) => (
          <div
            key={index}
            style={{
              position: "relative",
              borderRadius: "16px",
              border: plan.highlighted ? "2px solid #3b82f6" : "1px solid rgba(0,0,0,0.08)",
              backgroundColor: plan.highlighted ? "#fafbff" : "#ffffff",
              padding: "32px 24px",
              boxShadow: plan.highlighted
                ? "0 8px 30px -8px rgba(59, 130, 246, 0.2)"
                : "0 1px 3px rgba(0,0,0,0.04)",
              transform: plan.highlighted ? "scale(1.03)" : "none",
              transition: "all 0.3s ease",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Badge */}
            {plan.badge && (
              <div
                style={{
                  position: "absolute",
                  top: "-12px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: "#3b82f6",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "4px 12px",
                  borderRadius: "100px",
                  letterSpacing: "0.03em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                {plan.badge}
              </div>
            )}

            {/* Plan name */}
            <h3
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "var(--foreground, #18181b)",
                marginBottom: "4px",
                fontFamily: "var(--gs-font-heading, inherit)",
              }}
            >
              {plan.name}
            </h3>

            {/* Description */}
            {plan.description && (
              <p
                style={{
                  fontSize: "13px",
                  color: "rgba(0,0,0,0.5)",
                  marginBottom: "16px",
                  lineHeight: 1.4,
                }}
              >
                {plan.description}
              </p>
            )}

            {/* Price */}
            <div style={{ display: "flex", alignItems: "baseline", marginBottom: "24px" }}>
              <span
                style={{
                  fontSize: "42px",
                  fontWeight: 700,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                  color: "var(--foreground, #18181b)",
                  fontFamily: "var(--gs-font-heading, inherit)",
                }}
              >
                {getAdjustedPrice(plan.price)}
              </span>
              <span style={{ fontSize: "14px", color: "rgba(0,0,0,0.4)", marginLeft: "4px" }}>
                {isAnnual ? "/year" : plan.period}
              </span>
            </div>

            {/* Features */}
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", flex: 1 }}>
              {plan.features.map((feature, fi) => (
                <li
                  key={fi}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    padding: "6px 0",
                    fontSize: "14px",
                    color: "rgba(0,0,0,0.7)",
                    lineHeight: 1.4,
                  }}
                >
                  <Check
                    size={16}
                    style={{
                      flexShrink: 0,
                      marginTop: "2px",
                      color: plan.highlighted ? "#3b82f6" : "#22c55e",
                    }}
                  />
                  {feature}
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            {isEditor ? (
              <div
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "12px 24px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  backgroundColor: plan.highlighted ? "#3b82f6" : "#18181b",
                  color: "#ffffff",
                }}
              >
                {plan.buttonText}
              </div>
            ) : (
              <a
                href={plan.buttonHref || "#"}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "12px 24px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 600,
                  textDecoration: "none",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  backgroundColor: plan.highlighted ? "#3b82f6" : "#18181b",
                  color: "#ffffff",
                  boxSizing: "border-box",
                }}
              >
                {plan.buttonText}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
