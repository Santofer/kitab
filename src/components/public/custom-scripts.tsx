"use client"

import { useEffect, useRef } from "react"

interface CustomScriptsProps {
  headScripts?: string | null
  bodyScripts?: string | null
  gaId?: string | null
  gtmId?: string | null
  metaPixelId?: string | null
}

/**
 * Injects custom scripts (chatbot widgets, analytics, etc.) into the public site.
 * Head scripts are dynamically injected into <head>; body scripts are rendered inline.
 */
export function CustomScripts({
  headScripts,
  bodyScripts,
  gaId,
  gtmId,
  metaPixelId,
}: CustomScriptsProps) {
  const headInjected = useRef(false)

  // Inject head scripts dynamically
  useEffect(() => {
    if (headInjected.current) return
    headInjected.current = true

    // Google Tag Manager
    if (gtmId) {
      const gtmScript = document.createElement("script")
      gtmScript.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${gtmId}');`
      document.head.appendChild(gtmScript)
    }

    // Google Analytics (gtag.js)
    if (gaId) {
      const gaScript = document.createElement("script")
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
      gaScript.async = true
      document.head.appendChild(gaScript)

      const gaInit = document.createElement("script")
      gaInit.innerHTML = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`
      document.head.appendChild(gaInit)
    }

    // Meta Pixel
    if (metaPixelId) {
      const pixelScript = document.createElement("script")
      pixelScript.innerHTML = `!function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${metaPixelId}');
        fbq('track', 'PageView');`
      document.head.appendChild(pixelScript)
    }

    // Custom head scripts
    if (headScripts) {
      const container = document.createElement("div")
      container.innerHTML = headScripts
      // Move script tags to head — innerHTML doesn't execute scripts
      const scripts = container.querySelectorAll("script")
      scripts.forEach((original) => {
        const script = document.createElement("script")
        // Copy attributes
        Array.from(original.attributes).forEach((attr) => {
          script.setAttribute(attr.name, attr.value)
        })
        // Copy content
        if (original.innerHTML) {
          script.innerHTML = original.innerHTML
        }
        document.head.appendChild(script)
      })
      // Also add non-script elements (meta, link, style)
      const others = container.querySelectorAll("meta, link, style")
      others.forEach((el) => {
        document.head.appendChild(el.cloneNode(true))
      })
    }
  }, [headScripts, gaId, gtmId, metaPixelId])

  return (
    <>
      {/* GTM noscript fallback */}
      {gtmId && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}

      {/* Body scripts rendered inline */}
      {bodyScripts && (
        <div
          dangerouslySetInnerHTML={{ __html: bodyScripts }}
          suppressHydrationWarning
          style={{ display: "contents" }}
        />
      )}
    </>
  )
}
