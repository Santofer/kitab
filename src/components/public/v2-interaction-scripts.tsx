import type { PageDocument, Interaction, InteractionAction } from "@/types/editor-nodes"
import Script from "next/script"

interface V2InteractionScriptsProps {
  document: PageDocument
}

/**
 * Collects all nodes with interactions and generates a client-side script
 * that wires up triggers → actions.
 */
export function V2InteractionScripts({ document }: V2InteractionScriptsProps) {
  // Collect nodes with interactions
  const interactionNodes: { nodeId: string; interactions: Interaction[] }[] = []
  for (const node of Object.values(document.nodes)) {
    if (node.interactions && node.interactions.length > 0) {
      const enabled = node.interactions.filter((i) => i.enabled !== false)
      if (enabled.length > 0) {
        interactionNodes.push({ nodeId: node.id, interactions: enabled })
      }
    }
  }

  if (interactionNodes.length === 0) return null

  // Generate the runtime script
  const script = `
(function() {
  var interactions = ${JSON.stringify(interactionNodes)};

  function getEl(id) {
    return document.querySelector('[data-node-id="' + id + '"]');
  }

  function executeAction(action) {
    switch (action.type) {
      case 'navigate':
      case 'open-url':
        if (action.newTab) {
          window.open(action.url, '_blank');
        } else if (action.url.startsWith('#')) {
          var target = document.querySelector(action.url);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = action.url;
        }
        break;

      case 'scroll-to':
        var scrollTarget = getEl(action.targetNodeId);
        if (scrollTarget) {
          scrollTarget.scrollIntoView({ behavior: action.smooth !== false ? 'smooth' : 'auto' });
        }
        break;

      case 'show':
        var showEl = getEl(action.targetNodeId);
        if (showEl) showEl.style.display = '';
        break;

      case 'hide':
        var hideEl = getEl(action.targetNodeId);
        if (hideEl) hideEl.style.display = 'none';
        break;

      case 'toggle-visibility':
        var toggleEl = getEl(action.targetNodeId);
        if (toggleEl) {
          toggleEl.style.display = toggleEl.style.display === 'none' ? '' : 'none';
        }
        break;

      case 'add-class':
        var acEl = getEl(action.targetNodeId);
        if (acEl && action.className) acEl.classList.add(action.className);
        break;

      case 'remove-class':
        var rcEl = getEl(action.targetNodeId);
        if (rcEl && action.className) rcEl.classList.remove(action.className);
        break;

      case 'toggle-class':
        var tcEl = getEl(action.targetNodeId);
        if (tcEl && action.className) tcEl.classList.toggle(action.className);
        break;

      case 'animate':
        var animEl = getEl(action.targetNodeId);
        if (animEl) {
          var anim = 'np-' + action.animation;
          var dur = action.duration || '0.6s';
          animEl.style.animation = anim + ' ' + dur + ' ease-out forwards';
          animEl.addEventListener('animationend', function() {
            animEl.style.animation = '';
          }, { once: true });
        }
        break;
    }
  }

  function executeActions(actions) {
    for (var i = 0; i < actions.length; i++) {
      executeAction(actions[i]);
    }
  }

  function setupInteraction(nodeId, interaction) {
    var el = getEl(nodeId);
    if (!el) return;

    var trigger = interaction.trigger;
    var actions = interaction.actions;
    if (!actions || actions.length === 0) return;

    switch (trigger.type) {
      case 'click':
        el.style.cursor = el.style.cursor || 'pointer';
        el.addEventListener('click', function(e) {
          e.preventDefault();
          executeActions(actions);
        });
        break;

      case 'hover':
        el.addEventListener('mouseenter', function() {
          executeActions(actions);
        });
        break;

      case 'scroll-into-view':
        var threshold = trigger.threshold || 0.5;
        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              executeActions(actions);
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: threshold });
        observer.observe(el);
        break;

      case 'timer':
        var delay = trigger.delay || 1000;
        setTimeout(function() {
          executeActions(actions);
        }, delay);
        break;
    }
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    for (var i = 0; i < interactions.length; i++) {
      var item = interactions[i];
      for (var j = 0; j < item.interactions.length; j++) {
        setupInteraction(item.nodeId, item.interactions[j]);
      }
    }
  }
})();
`

  return (
    <Script
      id="np-interactions"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: script }}
    />
  )
}
