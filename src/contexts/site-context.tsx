"use client"

import { createContext, useContext } from "react"

interface SiteContextValue {
  siteId: string
}

export const SiteContext = createContext<SiteContextValue>({ siteId: "" })

export function useSiteContext() {
  return useContext(SiteContext)
}
