import { createClient } from '@/utils/supabase/server'
import { getDashboardStats, getRevenueData, getUpcomingPaymentPredictions } from './actions'
import { getOnboardingStatus } from './onboarding-actions'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { RevenueChart } from '@/components/dashboard/revenue-chart'
import { OnboardingChecklist } from '@/components/dashboard/onboarding-checklist'
import { CashflowPredictions } from '@/components/dashboard/cashflow-predictions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch all data in parallel for performance
  const [stats, revenueData, onboardingStatus, predictions] = await Promise.all([
    getDashboardStats(),
    getRevenueData(),
    getOnboardingStatus(),
    getUpcomingPaymentPredictions()
  ])

  const statItems = [
    { name: 'Outstanding Invoices', value: stats.outstanding, unit: stats.currency, highlight: false },
    { name: 'Overdue Invoices', value: stats.overdueCount.toString(), unit: 'Count', highlight: true },
    { name: 'Paid this month', value: stats.paidThisMonth, unit: stats.currency, highlight: false },
  ]

  return (
    <div className="space-y-6">
      {onboardingStatus && <OnboardingChecklist status={onboardingStatus} />}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Welcome back, {user?.email}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/invoices">
            <Button size="sm">New Invoice</Button>
          </Link>
          <Link href="/dashboard/clients">
            <Button variant="outline" size="sm">Add Client</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {statItems.map((item) => (
          <div key={item.name} className="bg-card text-card-foreground overflow-hidden shadow rounded-lg px-4 py-5 sm:p-6 border border-border">
            <dt className="text-sm font-medium text-muted-foreground truncate">{item.name}</dt>
            <dd className={`mt-1 text-3xl font-semibold ${item.highlight && parseInt(String(item.value)) > 0 ? 'text-destructive' : 'text-foreground'}`}>
              {item.unit !== 'Count' ? '$' : ''}{item.value}
            </dd>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={revenueData} />
        <CashflowPredictions predictions={predictions} />
      </div>
    </div>
  )
}
