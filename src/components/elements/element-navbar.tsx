"use client"

import { useState, useEffect } from "react"
import { useEditorStore } from "@/stores/editor-store"
import type { EditorNode, NavMenuItem } from "@/types/editor-nodes"
import { Menu, X } from "lucide-react"
import * as LucideIcons from "lucide-react"

function getMegaIcon(name: string): LucideIcons.LucideIcon | null {
  if (!name) return null
  const pascal = name.split("-").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join("")
  return (LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[pascal] || null
}

interface ElementNavbarProps {
  node: EditorNode
  isEditor?: boolean
}

const DEFAULT_MENU_ITEMS: NavMenuItem[] = [
  { id: "1", label: "Accueil", href: "/" },
  { id: "2", label: "Services", href: "/services" },
  { id: "3", label: "Portfolio", href: "/portfolio" },
  { id: "4", label: "Contact", href: "/contact" },
]

export function ElementNavbar({ node, isEditor = false }: ElementNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cmsMenuItems, setCmsMenuItems] = useState<NavMenuItem[] | null>(null)
  const siteId = useEditorStore((s) => s.siteId)
  const breakpoints = useEditorStore((s) => s.breakpoints)
  const activeBreakpointId = useEditorStore((s) => s.activeBreakpointId)

  // Detect if the editor is previewing a mobile breakpoint
  const activeBp = breakpoints.find((b) => b.id === activeBreakpointId)
  const isMobilePreview = isEditor && activeBp && !activeBp.isBase && activeBp.width <= (Number(node.props.navMobileBreakpoint) || 768)

  const navId = `nav-${node.id}`

  const {
    logoSrc,
    logoText = "Logo",
    logoHref = "/",
    menuItems = DEFAULT_MENU_ITEMS,
    navVariant = "left-logo",
    navSticky = false,
    navMobileStyle = "dropdown",
    navMenuId,
    navShowButton = false,
    navButtonText = "Contact",
    navButtonHref = "/contact",
    navButtonStyle = "primary",
    navButtonBg,
    navButtonColor,
    navMode = "dynamic",
    navCenteredGap = "32px",
  } = node.props

  // Fetch CMS navigation only in dynamic mode
  // Use public endpoint on public site (no auth), private endpoint in editor
  useEffect(() => {
    if (siteId && navMode === "dynamic") {
      const endpoint = isEditor
        ? `/api/navigation?siteId=${siteId}`
        : `/api/navigation/public?siteId=${siteId}`
      fetch(endpoint)
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setCmsMenuItems(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              data.map((item: any) => ({
                id: item.id,
                label: item.label,
                href: item.url || (item.page ? `/${item.page.slug}` : (item.targetPageId ? `/__page__/${item.targetPageId}` : "#")),
                openInNewTab: item.openInNewTab,
                subtitle: item.subtitle || undefined,
                icon: item.icon || undefined,
                description: item.description || undefined,
                isMegaMenu: item.isMegaMenu || false,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                children: item.children
                  ? (item.children as any[]).map((c: any) => ({
                      id: c.id,
                      label: c.label,
                      href: c.url || (c.page ? `/${c.page.slug}` : "#"),
                      openInNewTab: c.openInNewTab,
                      subtitle: c.subtitle || undefined,
                      icon: c.icon || undefined,
                      description: c.description || undefined,
                    }))
                  : undefined,
              }))
            )
          }
        })
        .catch(() => {})
    }
  }, [siteId, navMode])

  // In static mode, always use the menuItems from props; in dynamic, prefer CMS items
  const items = navMode === "static" ? (menuItems as NavMenuItem[]) : (cmsMenuItems || (menuItems as NavMenuItem[]))
  const isCentered = navVariant === "centered"

  // Only pick safe visual styles from node.styles — don't let layout-breaking properties through
  const {
    backgroundColor: nodeBg,
    color: nodeColor,
    fontFamily,
    fontSize,
    borderRadius,
    boxShadow,
    // Destructure out properties that would break layout
    width: _w,
    maxWidth: _mw,
    minWidth: _minw,
    margin: _m,
    marginLeft: _ml,
    marginRight: _mr,
    display: _d,
    position: _pos,
    flex: _f,
    ...safeNodeStyles
  } = node.styles as Record<string, unknown>

  // Suppress unused var warnings
  void _w; void _mw; void _minw; void _m; void _ml; void _mr; void _d; void _pos; void _f

  const navStyles: React.CSSProperties = {
    width: "100%",
    position: navSticky ? "sticky" : "relative",
    top: navSticky ? 0 : undefined,
    zIndex: navSticky ? 50 : undefined,
    backgroundColor: navVariant === "transparent"
      ? "transparent"
      : (nodeBg as string) || "var(--background, #ffffff)",
    color: (nodeColor as string) || "var(--foreground, inherit)",
    borderBottom: navVariant === "transparent" ? "none" : "1px solid rgba(128,128,128,0.15)",
    fontFamily: fontFamily as string,
    fontSize: fontSize as string,
    borderRadius: borderRadius as string,
    boxShadow: boxShadow as string,
    ...(safeNodeStyles as React.CSSProperties),
    overflow: "visible",
  }

  const containerStyles: React.CSSProperties = isCentered
    ? {
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
        gap: navCenteredGap as string,
        maxWidth: "1280px",
        width: "100%",
        margin: "0 auto",
        padding: "12px 24px",
      }
    : {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        maxWidth: "1280px",
        width: "100%",
        margin: "0 auto",
        padding: "12px 24px",
        gap: "32px",
      }

  const LinkComponent = isEditor ? "span" : "a"

  const logoElement = (
    <LinkComponent
      {...(!isEditor ? { href: logoHref } : {})}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        textDecoration: "none",
        color: "inherit",
        fontWeight: 700,
        fontSize: "18px",
        flexShrink: 0,
        justifySelf: isCentered ? "center" : undefined,
      }}
    >
      {logoSrc ? (
        logoSrc.endsWith(".svg") ? (
          <span
            role="img"
            aria-label={logoText || "Logo"}
            style={{
              display: "inline-block",
              height: "32px",
              width: "auto",
              minWidth: "32px",
              aspectRatio: "auto",
              backgroundColor: "currentColor",
              WebkitMaskImage: `url(${logoSrc})`,
              WebkitMaskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskImage: `url(${logoSrc})`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
              maskPosition: "center",
            } as React.CSSProperties}
          />
        ) : (
          <img
            src={logoSrc}
            alt={logoText || "Logo"}
            style={{ height: "32px", width: "auto", objectFit: "contain" }}
          />
        )
      ) : (
        <span style={{ fontFamily: "inherit" }}>{logoText}</span>
      )}
    </LinkComponent>
  )

  const menuElement = (
    <div
      style={{
        display: isMobilePreview ? "none" : "flex",
        alignItems: "center",
        gap: "8px",
        justifyContent: "center",
        overflow: "visible",
        minWidth: 0,
        ...(isCentered ? {} : { flex: 1 }),
      }}
      className={`${navId}-dm`}
    >
      {items.map((item) => (
        <div key={item.id} style={{ position: "relative" }} className={`${navId}-ig`}>
          <LinkComponent
            {...(!isEditor ? { href: item.href, target: item.openInNewTab ? "_blank" : undefined } : {})}
            style={{
              textDecoration: "none",
              color: "inherit",
              fontSize: "14px",
              fontWeight: 500,
              padding: "8px 12px",
              borderRadius: "6px",
              transition: "background-color 0.15s, color 0.15s",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
            className={`${navId}-ml`}
          >
            {item.label}
            {/* Dropdown indicator */}
            {item.children && item.children.length > 0 && (
              <svg
                style={{ display: "inline", marginLeft: "4px", verticalAlign: "middle", width: "12px", height: "12px", opacity: 0.5 }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </LinkComponent>
          {/* Dropdown children */}
          {item.children && item.children.length > 0 && (
            <div className={`${navId}-dd`} style={{
              position: "absolute",
              top: "100%",
              left: "50%",
              transform: "translateX(-50%)",
              minWidth: item.isMegaMenu ? "420px" : "200px",
              backgroundColor: item.isMegaMenu ? ((node.props.navMegaBg as string) || "var(--background, #ffffff)") : "var(--background, #ffffff)",
              borderRadius: (node.props.navMegaRadius as string) || "8px",
              boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
              padding: item.isMegaMenu ? "12px" : "6px",
              display: "none",
              flexDirection: "column",
              zIndex: 100,
              marginTop: "4px",
            }}>
              {item.isMegaMenu ? (
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${Number(node.props.navMegaColumns) || 2}, 1fr)`, gap: "4px" }}>
                  {item.children.map((child) => {
                    const IconComp = child.icon ? getMegaIcon(child.icon) : null
                    return (
                      <LinkComponent
                        key={child.id}
                        {...(!isEditor ? { href: child.href, target: child.openInNewTab ? "_blank" : undefined } : {})}
                        style={{
                          textDecoration: "none",
                          color: (node.props.navMegaTextColor as string) || "inherit",
                          padding: "10px 12px",
                          borderRadius: "6px",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "10px",
                        }}
                        className={`${navId}-dl`}
                      >
                        {IconComp && (
                          <span style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "32px",
                            height: "32px",
                            borderRadius: "6px",
                            backgroundColor: (node.props.navMegaIconBg as string) || "var(--primary, #3b82f6)",
                            color: (node.props.navMegaIconColor as string) || "white",
                            flexShrink: 0,
                            marginTop: "2px",
                          }}>
                            <IconComp style={{ width: "16px", height: "16px" }} />
                          </span>
                        )}
                        <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <span style={{ fontSize: "13px", fontWeight: 500 }}>{child.label}</span>
                          {child.description && (
                            <span style={{ fontSize: "11px", opacity: 0.6, lineHeight: 1.3 }}>{child.description}</span>
                          )}
                        </span>
                      </LinkComponent>
                    )
                  })}
                </div>
              ) : (
                item.children.map((child) => (
                  <LinkComponent
                    key={child.id}
                    {...(!isEditor ? { href: child.href, target: child.openInNewTab ? "_blank" : undefined } : {})}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      fontSize: "13px",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      display: "block",
                      whiteSpace: "nowrap",
                    }}
                    className={`${navId}-dl`}
                  >
                    {child.label}
                  </LinkComponent>
                ))
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )

  const ctaButtonStyles: React.CSSProperties = navButtonStyle === "outline"
    ? {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px 20px",
        fontSize: "14px",
        fontWeight: 500,
        borderRadius: "6px",
        textDecoration: "none",
        cursor: "pointer",
        transition: "all 0.15s ease",
        whiteSpace: "nowrap",
        border: "1.5px solid currentColor",
        background: "transparent",
        color: "inherit",
      }
    : navButtonStyle === "ghost"
      ? {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "8px 20px",
          fontSize: "14px",
          fontWeight: 500,
          borderRadius: "6px",
          textDecoration: "none",
          cursor: "pointer",
          transition: "all 0.15s ease",
          whiteSpace: "nowrap",
          border: "none",
          background: "transparent",
          color: "inherit",
        }
      : {
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "8px 20px",
          fontSize: "14px",
          fontWeight: 500,
          borderRadius: "6px",
          textDecoration: "none",
          cursor: "pointer",
          transition: "all 0.15s ease",
          whiteSpace: "nowrap",
          border: "none",
          background: "var(--primary, #6d28d9)",
          color: "var(--primary-foreground, #ffffff)",
        }

  // Apply custom CTA button colors if set
  if (navButtonBg) ctaButtonStyles.background = navButtonBg as string
  if (navButtonColor) ctaButtonStyles.color = navButtonColor as string

  const ctaButton = navShowButton ? (
    <LinkComponent
      {...(!isEditor ? { href: navButtonHref as string } : {})}
      style={ctaButtonStyles}
      className={`${navId}-cta`}
    >
      {(navButtonText as string) || "Contact"}
    </LinkComponent>
  ) : null

  const rightElement = (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      flexShrink: 0,
      justifySelf: isCentered ? "end" : undefined,
    }}>
      {/* Desktop CTA button — hidden on mobile via same media query as menu */}
      {ctaButton && (
        <span className={`${navId}-dm`} style={{ display: isMobilePreview ? "none" : "flex" }}>
          {ctaButton}
        </span>
      )}
      {/* Mobile hamburger */}
      <button
        className={`${navId}-mt`}
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          display: isMobilePreview ? "flex" : "none",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "8px",
          color: "inherit",
        }}
        aria-label="Menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </div>
  )

  // For centered variant: split menu items into left/right halves around the logo
  const leftMenuItems = isCentered ? items.slice(0, Math.ceil(items.length / 2)) : []
  const rightMenuItems = isCentered ? items.slice(Math.ceil(items.length / 2)) : []

  const renderMenuItemInline = (item: NavMenuItem) => (
    <div key={item.id} style={{ position: "relative" }} className={`${navId}-ig`}>
      <LinkComponent
        {...(!isEditor ? { href: item.href, target: item.openInNewTab ? "_blank" : undefined } : {})}
        style={{
          textDecoration: "none",
          color: "inherit",
          fontSize: "14px",
          fontWeight: 500,
          padding: "8px 12px",
          borderRadius: "6px",
          transition: "background-color 0.15s, color 0.15s",
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
        className={`${navId}-ml`}
      >
        {item.label}
        {item.children && item.children.length > 0 && (
          <svg
            style={{ display: "inline", marginLeft: "4px", verticalAlign: "middle", width: "12px", height: "12px", opacity: 0.5 }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </LinkComponent>
      {item.children && item.children.length > 0 && (
        <div className={`${navId}-dd`} style={{
          position: "absolute",
          top: "100%",
          left: "50%",
          transform: "translateX(-50%)",
          minWidth: "200px",
          backgroundColor: "var(--background, #ffffff)",
          borderRadius: "8px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
          padding: "6px",
          display: "none",
          flexDirection: "column",
          zIndex: 100,
          marginTop: "4px",
        }}>
          {item.children.map((child) => (
            <LinkComponent
              key={child.id}
              {...(!isEditor ? { href: child.href, target: child.openInNewTab ? "_blank" : undefined } : {})}
              style={{
                textDecoration: "none",
                color: "inherit",
                fontSize: "13px",
                padding: "8px 12px",
                borderRadius: "4px",
                display: "block",
                whiteSpace: "nowrap",
              }}
              className={`${navId}-dl`}
            >
              {child.label}
            </LinkComponent>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <nav style={navStyles} data-variant={navVariant} data-node-id={node.id}>
      {isCentered ? (
        <div style={containerStyles}>
          {/* Left menu items */}
          <div
            style={{ display: isMobilePreview ? "none" : "flex", alignItems: "center", gap: "8px", justifySelf: "end", overflow: "visible" }}
            className={`${navId}-dm`}
          >
            {leftMenuItems.map(renderMenuItemInline)}
          </div>
          {/* Center logo */}
          {logoElement}
          {/* Right menu items + CTA */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", justifySelf: "start" }}>
            <div
              style={{ display: isMobilePreview ? "none" : "flex", alignItems: "center", gap: "8px", overflow: "visible" }}
              className={`${navId}-dm`}
            >
              {rightMenuItems.map(renderMenuItemInline)}
            </div>
            {ctaButton && (
              <span className={`${navId}-dm`} style={{ display: isMobilePreview ? "none" : "flex", marginLeft: "8px" }}>
                {ctaButton}
              </span>
            )}
            {/* Mobile hamburger */}
            <button
              className={`${navId}-mt`}
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: isMobilePreview ? "flex" : "none",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "8px",
                color: "inherit",
              }}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      ) : (
        <div style={containerStyles}>
          {logoElement}
          {menuElement}
          {rightElement}
        </div>
      )}

      {/* Mobile Menu — Dropdown variant */}
      {mobileOpen && navMobileStyle === "dropdown" && (
        <div
          className={`${navId}-mm`}
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "16px 24px",
            gap: "4px",
            borderTop: "1px solid rgba(128,128,128,0.15)",
            backgroundColor: navVariant === "transparent" ? "rgba(255,255,255,0.95)" : "inherit",
          }}
        >
          {items.map((item) => (
            <div key={item.id}>
              <LinkComponent
                {...(!isEditor ? { href: item.href } : {})}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  fontSize: "15px",
                  fontWeight: 500,
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(128,128,128,0.1)",
                  display: "block",
                }}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </LinkComponent>
              {item.children && item.children.length > 0 && (
                <div style={{ paddingLeft: "16px" }}>
                  {item.children.map((child) => (
                    <LinkComponent
                      key={child.id}
                      {...(!isEditor ? { href: child.href } : {})}
                      style={{
                        textDecoration: "none",
                        color: "inherit",
                        fontSize: "14px",
                        fontWeight: 400,
                        padding: "8px 0",
                        opacity: 0.8,
                        display: "block",
                      }}
                      onClick={() => setMobileOpen(false)}
                    >
                      {child.label}
                    </LinkComponent>
                  ))}
                </div>
              )}
            </div>
          ))}
          {navShowButton && (
            <LinkComponent
              {...(!isEditor ? { href: navButtonHref as string } : {})}
              style={{ ...ctaButtonStyles, width: "100%", marginTop: "12px" }}
              onClick={() => setMobileOpen(false)}
            >
              {(navButtonText as string) || "Contact"}
            </LinkComponent>
          )}
        </div>
      )}

      {/* Mobile Menu — Sidebar variant */}
      {mobileOpen && navMobileStyle === "sidebar" && (
        <>
          {/* Dark overlay */}
          <div
            onClick={() => setMobileOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.4)",
              zIndex: 998,
            }}
          />
          {/* Slide-in panel */}
          <div
            className={`${navId}-mm`}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "min(80vw, 320px)",
              backgroundColor: navVariant === "transparent"
                ? "rgba(255,255,255,0.98)"
                : (nodeBg as string) || "var(--background, #ffffff)",
              color: (nodeColor as string) || "var(--foreground, inherit)",
              zIndex: 999,
              display: "flex",
              flexDirection: "column",
              boxShadow: "-4px 0 24px rgba(0,0,0,0.12)",
              animation: "navSlideIn 0.25s ease-out",
            }}
          >
            {/* Close button */}
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "16px 20px 8px" }}>
              <button
                onClick={() => setMobileOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "inherit",
                  padding: "4px",
                }}
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            </div>
            {/* Links */}
            <div style={{ display: "flex", flexDirection: "column", padding: "8px 24px", gap: "2px", flex: 1, overflow: "auto" }}>
              {items.map((item) => (
                <div key={item.id}>
                  <LinkComponent
                    {...(!isEditor ? { href: item.href } : {})}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      fontSize: "16px",
                      fontWeight: 500,
                      padding: "12px 0",
                      borderBottom: "1px solid rgba(128,128,128,0.1)",
                      display: "block",
                    }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </LinkComponent>
                  {item.children && item.children.length > 0 && (
                    <div style={{ paddingLeft: "16px" }}>
                      {item.children.map((child) => (
                        <LinkComponent
                          key={child.id}
                          {...(!isEditor ? { href: child.href } : {})}
                          style={{
                            textDecoration: "none",
                            color: "inherit",
                            fontSize: "14px",
                            fontWeight: 400,
                            padding: "8px 0",
                            opacity: 0.7,
                            display: "block",
                          }}
                          onClick={() => setMobileOpen(false)}
                        >
                          {child.label}
                        </LinkComponent>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {navShowButton && (
                <LinkComponent
                  {...(!isEditor ? { href: navButtonHref as string } : {})}
                  style={{ ...ctaButtonStyles, width: "100%", marginTop: "16px" }}
                  onClick={() => setMobileOpen(false)}
                >
                  {(navButtonText as string) || "Contact"}
                </LinkComponent>
              )}
            </div>
          </div>
        </>
      )}

      {/* Mobile Menu — Fullscreen variant */}
      {mobileOpen && navMobileStyle === "fullscreen" && (
        <div
          className={`${navId}-mm`}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: navVariant === "transparent"
              ? "rgba(255,255,255,0.98)"
              : (nodeBg as string) || "var(--background, #ffffff)",
            color: (nodeColor as string) || "var(--foreground, inherit)",
            zIndex: 999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            animation: "navFadeIn 0.2s ease-out",
          }}
        >
          {/* Close button — top right */}
          <button
            onClick={() => setMobileOpen(false)}
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "inherit",
              padding: "8px",
            }}
            aria-label="Close menu"
          >
            <X size={28} />
          </button>
          {/* Centered links */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
            {items.map((item) => (
              <div key={item.id} style={{ textAlign: "center" }}>
                <LinkComponent
                  {...(!isEditor ? { href: item.href } : {})}
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                    fontSize: "28px",
                    fontWeight: 600,
                    padding: "12px 16px",
                    display: "block",
                    transition: "opacity 0.15s",
                  }}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </LinkComponent>
                {item.children && item.children.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                    {item.children.map((child) => (
                      <LinkComponent
                        key={child.id}
                        {...(!isEditor ? { href: child.href } : {})}
                        style={{
                          textDecoration: "none",
                          color: "inherit",
                          fontSize: "18px",
                          fontWeight: 400,
                          opacity: 0.7,
                          padding: "6px 12px",
                          display: "block",
                        }}
                        onClick={() => setMobileOpen(false)}
                      >
                        {child.label}
                      </LinkComponent>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {navShowButton && (
              <LinkComponent
                {...(!isEditor ? { href: navButtonHref as string } : {})}
                style={{ ...ctaButtonStyles, marginTop: "20px", fontSize: "18px", padding: "12px 32px" }}
                onClick={() => setMobileOpen(false)}
              >
                {(navButtonText as string) || "Contact"}
              </LinkComponent>
            )}
          </div>
        </div>
      )}

      {/* Responsive + Interaction CSS */}
      <style>{`
        @media (max-width: ${node.props.navMobileBreakpoint || 768}px) {
          .${navId}-dm { display: none !important; }
          .${navId}-mt { display: flex !important; }
        }
        @media (min-width: ${(Number(node.props.navMobileBreakpoint) || 768) + 1}px) {
          .${navId}-mm { display: none !important; }
        }
        .${navId}-ml:hover {
          background-color: rgba(128,128,128,0.1);
        }
        .${navId}-dl:hover {
          background-color: ${(node.props.navMegaHoverBg as string) || "rgba(128,128,128,0.1)"};
        }
        .${navId}-ig:hover .${navId}-dd {
          display: flex !important;
        }
        .${navId}-cta:hover {
          opacity: 0.85;
          transform: translateY(-1px);
        }
        @keyframes navSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes navFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </nav>
  )
}
