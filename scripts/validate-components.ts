#!/usr/bin/env npx tsx
// ============================================================
// Component Validation Script
// Validates all 153 components produce valid node trees
// Run: npx tsx scripts/validate-components.ts
// ============================================================

import { COMPONENT_LIBRARY } from "../src/lib/component-library"
import { NODE_TYPES } from "../src/types/editor-nodes"

const VALID_NODE_TYPES = new Set<string>(NODE_TYPES)

const VALID_ANIMATIONS = new Set([
  "fade-in",
  "slide-up",
  "slide-down",
  "slide-left",
  "slide-right",
  "scale-up",
  "scale-down",
  "blur-in",
  "rotate-in",
  "bounce-in",
])

interface ValidationResult {
  name: string
  id: string
  category: string
  passed: boolean
  nodeCount: number
  rootCount: number
  errors: string[]
}

function validateComponent(comp: (typeof COMPONENT_LIBRARY)[number]): ValidationResult {
  const result: ValidationResult = {
    name: comp.name,
    id: comp.id,
    category: comp.category,
    passed: true,
    nodeCount: 0,
    rootCount: 0,
    errors: [],
  }

  // Check 1: build() doesn't throw
  let nodes: Record<string, any>
  let rootNodeIds: string[]
  try {
    const built = comp.build()
    nodes = built.nodes
    rootNodeIds = built.rootNodeIds
  } catch (e: any) {
    result.passed = false
    result.errors.push(`build() threw: ${e.message}`)
    return result
  }

  result.nodeCount = Object.keys(nodes).length
  result.rootCount = rootNodeIds.length

  // Check 2: Valid node types
  for (const [id, node] of Object.entries(nodes)) {
    if (!VALID_NODE_TYPES.has((node as any).type)) {
      result.errors.push(`Node ${id} has invalid type: "${(node as any).type}"`)
    }
  }

  // Check 3: Parent-child integrity
  for (const [id, node] of Object.entries(nodes)) {
    const n = node as any
    // Check children exist
    for (const childId of n.children || []) {
      if (!nodes[childId]) {
        result.errors.push(`Node "${id}" (${n.type}) references missing child "${childId}"`)
      } else {
        const child = nodes[childId] as any
        if (child.parentId !== id) {
          result.errors.push(
            `Child "${childId}" (${child.type}) has parentId="${child.parentId}" but should be "${id}"`
          )
        }
      }
    }
    // Check parent exists (if not root)
    if (n.parentId !== null && !nodes[n.parentId]) {
      result.errors.push(`Node "${id}" (${n.type}) references missing parent "${n.parentId}"`)
    }
  }

  // Check 4: Root nodes are valid
  for (const rootId of rootNodeIds) {
    if (!nodes[rootId]) {
      result.errors.push(`rootNodeIds references missing node "${rootId}"`)
    } else {
      const root = nodes[rootId] as any
      if (root.parentId !== null) {
        result.errors.push(
          `Root node "${rootId}" (${root.type}) has non-null parentId: "${root.parentId}"`
        )
      }
    }
  }

  // Check 5: No orphan nodes
  const reachable = new Set<string>()
  function walk(nodeId: string) {
    if (reachable.has(nodeId)) return
    reachable.add(nodeId)
    const node = nodes[nodeId] as any
    if (node?.children) {
      for (const childId of node.children) {
        if (nodes[childId]) walk(childId)
      }
    }
  }
  for (const rootId of rootNodeIds) {
    walk(rootId)
  }
  for (const id of Object.keys(nodes)) {
    if (!reachable.has(id)) {
      const n = nodes[id] as any
      result.errors.push(`Orphan node "${id}" (${n.type}) not reachable from any root`)
    }
  }

  // Check 6: Section at root
  for (const rootId of rootNodeIds) {
    if (nodes[rootId]) {
      const root = nodes[rootId] as any
      if (root.type !== "section") {
        result.errors.push(
          `Root node "${rootId}" is type "${root.type}" — expected "section"`
        )
      }
    }
  }

  // Check 7: Duplicate root IDs
  const rootSet = new Set(rootNodeIds)
  if (rootSet.size !== rootNodeIds.length) {
    result.errors.push(`Duplicate entries in rootNodeIds`)
  }

  // Check 8: Valid animation props
  for (const [id, node] of Object.entries(nodes)) {
    const n = node as any
    const anim = n.props?.animation
    if (anim && !VALID_ANIMATIONS.has(anim)) {
      result.errors.push(
        `Node "${id}" (${n.type}) has invalid animation: "${anim}"`
      )
    }
  }

  if (result.errors.length > 0) {
    result.passed = false
  }

  return result
}

// ---- Main ----

console.log(`\nValidating ${COMPONENT_LIBRARY.length} components...\n`)
console.log("─".repeat(80))

const results: ValidationResult[] = []
let passCount = 0
let failCount = 0

for (const comp of COMPONENT_LIBRARY) {
  const result = validateComponent(comp)
  results.push(result)

  if (result.passed) {
    passCount++
    console.log(
      `  \x1b[32m✓\x1b[0m ${result.name.padEnd(35)} nodes: ${String(result.nodeCount).padStart(3)}  roots: ${result.rootCount}  [${result.category}]`
    )
  } else {
    failCount++
    console.log(
      `  \x1b[31m✗\x1b[0m ${result.name.padEnd(35)} \x1b[31mFAILED\x1b[0m  [${result.category}]`
    )
    for (const err of result.errors) {
      console.log(`      \x1b[31m→ ${err}\x1b[0m`)
    }
  }
}

console.log("─".repeat(80))
console.log(
  `\nResults: \x1b[32m${passCount} passed\x1b[0m, \x1b[${failCount > 0 ? "31" : "32"}m${failCount} failed\x1b[0m out of ${COMPONENT_LIBRARY.length} total\n`
)

// Summary by category
const byCat = new Map<string, { total: number; passed: number }>()
for (const r of results) {
  const entry = byCat.get(r.category) || { total: 0, passed: 0 }
  entry.total++
  if (r.passed) entry.passed++
  byCat.set(r.category, entry)
}

console.log("By category:")
for (const [cat, stats] of [...byCat.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const icon = stats.passed === stats.total ? "\x1b[32m✓\x1b[0m" : "\x1b[31m✗\x1b[0m"
  console.log(`  ${icon} ${cat.padEnd(20)} ${stats.passed}/${stats.total}`)
}

console.log()
process.exit(failCount > 0 ? 1 : 0)
