'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { updateProfileAction } from './actions'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function SettingsForm({ profile }: { profile: any }) {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    setMessage(null)
    try {
      const result = await updateProfileAction(formData)
      if (result.error) {
        setMessage(`Error: ${result.error}`)
      } else {
        setMessage('Profile updated successfully!')
      }
    } catch (error) {
      setMessage('An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2)
    : profile?.email?.substring(0, 2).toUpperCase();

  return (
    <form action={handleSubmit}>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile?.avatar_url} alt={profile?.full_name} />
              <AvatarFallback className="text-lg bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details and profile.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <div className={`p-3 rounded-md text-sm ${message.includes('Error') ? 'bg-destructive/10 text-destructive' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
              {message}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={profile?.email} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input id="full_name" name="full_name" defaultValue={profile?.full_name || ''} placeholder="Your Name" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="avatar_url">Logo URL</Label>
              <Input id="avatar_url" name="avatar_url" defaultValue={profile?.avatar_url || ''} placeholder="https://..." />
              <p className="text-xs text-muted-foreground">URL to your company logo image.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand_color">Brand Color</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="brand_color"
                  name="brand_color"
                  type="color"
                  defaultValue={profile?.brand_color || '#4f46e5'}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <span className="text-sm text-muted-foreground">Pick a color for your emails.</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan">Current Plan</Label>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                {profile?.plan || 'Free'}
              </span>
              {profile?.plan === 'free' && (
                <span className="text-xs text-muted-foreground">- Upgrade to Pro for unlimited invoices.</span>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
