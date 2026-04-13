"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams } from "next/navigation"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Eye, TrendingUp } from "lucide-react"

interface AnalyticsData {
  totalViews: number
  todayViews: number
  viewsByDay: Array<{ date: string; views: number }>
  topPages: Array<{ slug: string; views: number }>
  topReferrers: Array<{ referrer: string; views: number }>
  deviceBreakdown: { desktop: number; tablet: number; mobile: number }
}

const DEVICE_COLORS = {
  desktop: "#3b82f6",
  tablet: "#8b5cf6",
  mobile: "#f97316",
}

type Period = "7d" | "30d" | "90d"

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "7d", label: "7j" },
  { value: "30d", label: "30j" },
  { value: "90d", label: "90j" },
]

export default function AnalyticsPage() {
  const params = useParams()
  const siteId = params.siteId as string

  const [period, setPeriod] = useState<Period>("7d")
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/analytics?siteId=${siteId}&period=${period}`)
      if (!res.ok) {
        throw new Error("Error loading data")
      }
      const json = await res.json()
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inconnue")
    } finally {
      setLoading(false)
    }
  }, [siteId, period])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const devicePieData = data
    ? [
        { name: "Bureau", value: data.deviceBreakdown.desktop, color: DEVICE_COLORS.desktop },
        { name: "Tablette", value: data.deviceBreakdown.tablet, color: DEVICE_COLORS.tablet },
        { name: "Mobile", value: data.deviceBreakdown.mobile, color: DEVICE_COLORS.mobile },
      ].filter((d) => d.value > 0)
    : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <div className="flex gap-1 rounded-lg border border-border p-1">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                period === opt.value
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive text-sm">
          {error}
        </div>
      )}

      {loading && !data && (
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Chargement...</div>
        </div>
      )}

      {data && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Vues totales
                </CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{data.totalViews.toLocaleString("fr-FR")}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Vues aujourd&apos;hui
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{data.todayViews.toLocaleString("fr-FR")}</div>
              </CardContent>
            </Card>
          </div>

          {/* Line chart: views per day */}
          <Card>
            <CardHeader>
              <CardTitle>Vues par jour</CardTitle>
            </CardHeader>
            <CardContent>
              {data.viewsByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.viewsByDay}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value: string) => {
                        const d = new Date(value)
                        return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
                      }}
                    />
                    <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip
                      labelFormatter={(value) => {
                        const d = new Date(String(value))
                        return d.toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      }}
                      formatter={(value) => [Number(value), "Vues"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="views"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-10">
                  No data for this period
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar chart: top pages */}
            <Card>
              <CardHeader>
                <CardTitle>Top 10 pages</CardTitle>
              </CardHeader>
              <CardContent>
                {data.topPages.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={data.topPages}
                      layout="vertical"
                      margin={{ left: 80 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="slug"
                        tick={{ fontSize: 12 }}
                        width={75}
                        tickFormatter={(value: string) =>
                          value.length > 12 ? value.slice(0, 12) + "..." : value
                        }
                      />
                      <Tooltip formatter={(value) => [Number(value), "Vues"]} />
                      <Bar dataKey="views" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No data
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Pie chart: device breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Repartition des appareils</CardTitle>
              </CardHeader>
              <CardContent>
                {devicePieData.length > 0 ? (
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={devicePieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {devicePieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [Number(value), "Vues"]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex gap-4 mt-2">
                      {devicePieData.map((entry) => (
                        <div key={entry.name} className="flex items-center gap-2 text-sm">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span>{entry.name}</span>
                          <span className="text-muted-foreground">({entry.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-10">
                    No data
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Table: top referrers */}
          <Card>
            <CardHeader>
              <CardTitle>Top referrers</CardTitle>
            </CardHeader>
            <CardContent>
              {data.topReferrers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                          Referrer
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                          Vues
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topReferrers.map((ref, i) => (
                        <tr key={i} className="border-b border-border/50 last:border-0">
                          <td className="py-3 px-4 truncate max-w-[400px]">
                            {ref.referrer}
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            {ref.views.toLocaleString("fr-FR")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-10">
                  No referrer pour cette periode
                </p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
