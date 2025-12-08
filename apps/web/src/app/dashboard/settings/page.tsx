import { getProfile } from './actions'
import SettingsForm from './settings-form'
import { ThemeToggle } from "@/components/theme-toggle"

export default async function SettingsPage() {
  const profile = await getProfile()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account settings and preferences.</p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="text-sm text-muted-foreground">
              Customize the look and feel of the application.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <SettingsForm profile={profile} />
      </div>
    </div>
  )
}
