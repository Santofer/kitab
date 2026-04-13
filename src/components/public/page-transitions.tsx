/**
 * Page Transitions — Uses the View Transitions API for smooth cross-page transitions.
 * Wraps internal link navigations in document.startViewTransition().
 * Falls back to normal navigation on unsupported browsers.
 */

interface PageTransitionsProps {
  type?: "fade" | "slide" | "scale" | "none"
  duration?: number
}

export function PageTransitions({ type = "fade", duration = 300 }: PageTransitionsProps) {
  if (type === "none") return null

  // CSS for the View Transitions API
  const css = `
@view-transition {
  navigation: auto;
}

::view-transition-old(root) {
  animation: np-vt-out ${duration}ms ease-in-out forwards;
}
::view-transition-new(root) {
  animation: np-vt-in ${duration}ms ease-in-out forwards;
}

${type === "fade" ? `
@keyframes np-vt-out {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes np-vt-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
` : type === "slide" ? `
@keyframes np-vt-out {
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(-30px); opacity: 0; }
}
@keyframes np-vt-in {
  from { transform: translateX(30px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
` : type === "scale" ? `
@keyframes np-vt-out {
  from { transform: scale(1); opacity: 1; }
  to { transform: scale(0.95); opacity: 0; }
}
@keyframes np-vt-in {
  from { transform: scale(1.05); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
` : ""}
`

  // JS to intercept link clicks for browsers that support startViewTransition
  // but don't yet support the CSS @view-transition navigation: auto
  const script = `
(function() {
  if (!document.startViewTransition) return;
  document.addEventListener('click', function(e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
    if (link.target === '_blank') return;
    try {
      var url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin) return;
    } catch(err) { return; }
    e.preventDefault();
    document.startViewTransition(function() {
      window.location.href = href;
    });
  });
})();
`

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  )
}
