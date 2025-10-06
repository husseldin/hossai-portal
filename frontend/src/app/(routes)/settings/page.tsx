'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Save, 
  RefreshCw,
  Moon,
  Sun,
  Globe,
  Bell,
  Shield,
  Database,
  Key
} from 'lucide-react'
import { useTheme } from 'next-themes'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [settings, setSettings] = useState({
    // Theme settings
    theme: theme || 'system',
    language: 'en',
    rtl: false,
    
    // Live updates
    liveUpdates: true,
    updateInterval: 5000,
    
    // Notifications
    emailNotifications: true,
    pushNotifications: false,
    alertThresholds: {
      cpu: 80,
      memory: 85,
      disk: 90,
    },
    
    // API settings
    apiTimeout: 10000,
    retryAttempts: 3,
    
    // Security
    sessionTimeout: 3600,
    requireAuth: true,
  })

  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsSaving(false)
  }

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme)
    setSettings(prev => ({ ...prev, theme: newTheme }))
  }

  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Customize your OnePortal experience</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sun className="h-5 w-5 mr-2" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={settings.theme} onValueChange={handleThemeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center">
                      <Sun className="h-4 w-4 mr-2" />
                      Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center">
                      <Moon className="h-4 w-4 mr-2" />
                      Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center">
                      <Settings className="h-4 w-4 mr-2" />
                      System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={settings.language} onValueChange={(value) => setSettings(prev => ({ ...prev, language: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      <div className="flex items-center">
                        <span className="mr-2">{lang.flag}</span>
                        {lang.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="rtl">Right-to-Left Layout</Label>
              <Switch
                id="rtl"
                checked={settings.rtl}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, rtl: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Live Updates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <RefreshCw className="h-5 w-5 mr-2" />
              Live Updates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="live-updates">Enable Live Updates</Label>
              <Switch
                id="live-updates"
                checked={settings.liveUpdates}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, liveUpdates: checked }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="update-interval">Update Interval (ms)</Label>
              <Input
                id="update-interval"
                type="number"
                value={settings.updateInterval}
                onChange={(e) => setSettings(prev => ({ ...prev, updateInterval: parseInt(e.target.value) }))}
                disabled={!settings.liveUpdates}
              />
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Live updates refresh data automatically. Higher values reduce server load but may show outdated information.</p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notifications">Email Notifications</Label>
              <Switch
                id="email-notifications"
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="push-notifications">Push Notifications</Label>
              <Switch
                id="push-notifications"
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, pushNotifications: checked }))}
              />
            </div>

            <div className="space-y-3">
              <Label>Alert Thresholds</Label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label htmlFor="cpu-threshold" className="text-xs">CPU %</Label>
                  <Input
                    id="cpu-threshold"
                    type="number"
                    value={settings.alertThresholds.cpu}
                    onChange={(e) => setSettings(prev => ({ 
                      ...prev, 
                      alertThresholds: { ...prev.alertThresholds, cpu: parseInt(e.target.value) }
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="memory-threshold" className="text-xs">Memory %</Label>
                  <Input
                    id="memory-threshold"
                    type="number"
                    value={settings.alertThresholds.memory}
                    onChange={(e) => setSettings(prev => ({ 
                      ...prev, 
                      alertThresholds: { ...prev.alertThresholds, memory: parseInt(e.target.value) }
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="disk-threshold" className="text-xs">Disk %</Label>
                  <Input
                    id="disk-threshold"
                    type="number"
                    value={settings.alertThresholds.disk}
                    onChange={(e) => setSettings(prev => ({ 
                      ...prev, 
                      alertThresholds: { ...prev.alertThresholds, disk: parseInt(e.target.value) }
                    }))}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              API Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-timeout">API Timeout (ms)</Label>
              <Input
                id="api-timeout"
                type="number"
                value={settings.apiTimeout}
                onChange={(e) => setSettings(prev => ({ ...prev, apiTimeout: parseInt(e.target.value) }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="retry-attempts">Retry Attempts</Label>
              <Input
                id="retry-attempts"
                type="number"
                value={settings.retryAttempts}
                onChange={(e) => setSettings(prev => ({ ...prev, retryAttempts: parseInt(e.target.value) }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <div className="flex space-x-2">
                <Input
                  id="api-key"
                  type="password"
                  placeholder="Enter your API key"
                  className="flex-1"
                />
                <Button variant="outline" size="sm">
                  <Key className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="require-auth">Require Authentication</Label>
              <Switch
                id="require-auth"
                checked={settings.requireAuth}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, requireAuth: checked }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="session-timeout">Session Timeout (seconds)</Label>
              <Input
                id="session-timeout"
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => setSettings(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
              />
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Security settings help protect your OnePortal instance from unauthorized access.</p>
            </div>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Version</span>
                <Badge variant="outline">v1.0.0</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Build</span>
                <span className="text-sm font-mono">2024.01.15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Environment</span>
                <Badge variant="outline">Development</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Uptime</span>
                <span className="text-sm">2 days, 14 hours</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
