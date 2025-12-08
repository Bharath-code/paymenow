'use client'

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Explicit colors that work in both light and dark modes
const COLORS = {
  paid: {
    main: '#10b981', // emerald-500
    light: '#34d399', // emerald-400
  },
  pending: {
    main: '#f59e0b', // amber-500
    light: '#fbbf24', // amber-400
  }
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; dataKey: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
      <p className="text-sm font-medium text-foreground mb-2">{label}</p>
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.dataKey === 'revenue' ? COLORS.paid.main : COLORS.pending.main }}
              />
              <span className="text-sm text-muted-foreground">
                {entry.dataKey === 'revenue' ? 'Paid' : 'Pending'}
              </span>
            </div>
            <span className="text-sm font-semibold text-foreground">
              ${entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RevenueChart({ data }: { data: any[] }) {
  const totalPaid = data.reduce((sum, item) => sum + (item.revenue || 0), 0);
  const totalPending = data.reduce((sum, item) => sum + (item.pending || 0), 0);

  return (
    <Card className="col-span-4">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Revenue Overview</CardTitle>
            <CardDescription>Monthly revenue vs pending payments</CardDescription>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.paid.main }} />
              <span className="text-muted-foreground">Paid</span>
              <span className="font-semibold text-foreground">${totalPaid.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.pending.main }} />
              <span className="text-muted-foreground">Pending</span>
              <span className="font-semibold text-foreground">${totalPending.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            barCategoryGap="25%"
            barGap={4}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="hsl(var(--border))"
              strokeOpacity={0.5}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
              dx={-4}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={false}
            />
            <Bar
              dataKey="revenue"
              name="Paid"
              fill={COLORS.paid.main}
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
            <Bar
              dataKey="pending"
              name="Pending"
              fill={COLORS.pending.main}
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
