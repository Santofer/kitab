"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Film } from "lucide-react"
import type { EditorNode } from "@/types/editor-nodes"

const Lottie = dynamic(() => import("lottie-react"), { ssr: false })

interface Props {
  node: EditorNode
  isEditor?: boolean
}

export function ElementLottie({ node, isEditor }: Props) {
  const { lottieUrl, lottieLoop = true, lottieAutoplay = true, lottieSpeed = 1 } = node.props
  const [animationData, setAnimationData] = useState<unknown>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!lottieUrl) return
    setError(false)
    setAnimationData(null)
    fetch(lottieUrl as string)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch")
        return res.json()
      })
      .then((data) => setAnimationData(data))
      .catch(() => setError(true))
  }, [lottieUrl])

  if (!lottieUrl) {
    return (
      <div
        data-node-id={node.id}
        className="flex flex-col items-center justify-center gap-2 text-muted-foreground"
        style={{ width: "100%", height: "100%", minHeight: 120 }}
      >
        <Film className="h-8 w-8 opacity-40" />
        <span className="text-xs">Lottie Animation</span>
        {isEditor && <span className="text-[10px] opacity-60">Set a Lottie JSON URL in props</span>}
      </div>
    )
  }

  if (error) {
    return (
      <div
        data-node-id={node.id}
        className="flex flex-col items-center justify-center gap-2 text-destructive"
        style={{ width: "100%", height: "100%", minHeight: 120 }}
      >
        <Film className="h-8 w-8 opacity-40" />
        <span className="text-xs">Failed to load Lottie</span>
      </div>
    )
  }

  if (!animationData) {
    return (
      <div
        data-node-id={node.id}
        className="flex items-center justify-center"
        style={{ width: "100%", height: "100%", minHeight: 120 }}
      >
        <div className="h-6 w-6 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div data-node-id={node.id} style={{ width: "100%", height: "100%" }}>
      <Lottie
        animationData={animationData}
        loop={lottieLoop as boolean}
        autoplay={lottieAutoplay as boolean}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  )
}
