'use client'

import { useState } from 'react'
import { useTheme } from 'next-themes'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Cpu, Database, Server, Activity, Save, Bell, Shield, Palette } from 'lucide-react'
import { toast } from 'sonner'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = useState('general')

  const tabs = [
    { id: 'general', name: 'General', icon: Cpu },
    { id: 'services', name: 'Services', icon: Server },
    { id: 'monitoring', name: 'Monitoring', icon: Activity },
    { id: 'database', name: 'Database', icon: Database },
  ]

  const [settings, setSettings] = useState({
    theme: theme || 'dark',
    density: 'comfortable',
    language: 'en',
    rtl: false,
    liveInterval: 5,
    refreshRate: 5000,
    notifications: true,
    autoSave: true,
    darkMode: theme === 'dark'
  })

  const handleSaveAndApply = () => {
    // Apply settings immediately
    if (settings.theme !== theme) {
      setTheme(settings.theme)
    }
    
    // Save settings logic here
    console.log('Settings saved and applied:', settings)
    
    // Show success toast
    toast.success("Settings saved and applied successfully", {
      description: "All changes have been applied to your control panel",
      duration: 3000,
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Configure your application preferences</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleSaveAndApply} className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-white shadow-lg hover:shadow-xl transition-all duration-200">
            <Save className="h-4 w-4" />
            <span>Save & Apply</span>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card className="card-hossai">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>General Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Theme Settings */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Theme</Label>
                <div className="grid grid-cols-3 gap-4">
                  {['light', 'dark', 'system'].map((themeOption) => (
                    <Button
                      key={themeOption}
                      variant={settings.theme === themeOption ? 'default' : 'outline'}
                      onClick={() => setSettings({...settings, theme: themeOption})}
                      className={`p-4 h-auto flex flex-col items-center space-y-2 ${
                        settings.theme === themeOption 
                          ? 'bg-gradient-to-r from-primary to-accent text-white' 
                          : ''
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${
                        themeOption === 'light' ? 'bg-yellow-400' : 
                        themeOption === 'dark' ? 'bg-gray-800' : 'bg-gradient-to-r from-yellow-400 to-gray-800'
                      }`} />
                      <span className="capitalize">{themeOption}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* UI Density */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">UI Density</Label>
                <div className="grid grid-cols-3 gap-4">
                  {['compact', 'comfortable', 'spacious'].map((density) => (
                    <Button
                      key={density}
                      variant={settings.density === density ? 'default' : 'outline'}
                      onClick={() => setSettings({...settings, density})}
                      className={`p-4 h-auto ${
                        settings.density === density 
                          ? 'bg-gradient-to-r from-primary to-accent text-white' 
                          : ''
                      }`}
                    >
                      <span className="capitalize">{density}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Language and RTL */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={settings.language} onValueChange={(value) => setSettings({...settings, language: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="rtl"
                    checked={settings.rtl}
                    onCheckedChange={(checked) => setSettings({...settings, rtl: checked})}
                  />
                  <Label htmlFor="rtl">RTL Support</Label>
                </div>
              </div>

              {/* Live Update Interval */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Live Update Interval: {settings.liveInterval}s</Label>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={settings.liveInterval}
                  onChange={(e) => setSettings({...settings, liveInterval: parseInt(e.target.value)})}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1s</span>
                  <span>60s</span>
                </div>
              </div>

              {/* Notifications */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base font-semibold">Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive system alerts and updates</p>
                </div>
                <Switch
                  id="notifications"
                  checked={settings.notifications}
                  onCheckedChange={(checked) => setSettings({...settings, notifications: checked})}
                />
              </div>

              {/* Auto Save */}
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-base font-semibold">Auto Save</Label>
                  <p className="text-sm text-muted-foreground">Automatically save changes</p>
                </div>
                <Switch
                  id="autoSave"
                  checked={settings.autoSave}
                  onCheckedChange={(checked) => setSettings({...settings, autoSave: checked})}
                />
              </div>

              {/* Application Settings */}
              <div className="space-y-4 pt-4 border-t border-border">
                <div className="space-y-2">
                  <Label htmlFor="appName">Application Name</Label>
                  <Input
                    id="appName"
                    value="OnePortal Control Panel"
                    className="input-hossai"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apiUrl">API Base URL</Label>
                  <Input
                    id="apiUrl"
                    value="http://localhost:9000"
                    className="input-hossai"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <Card className="card-hossai">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Server className="h-5 w-5" />
                <span>Service Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gatewayEndpoint">Gateway Service Endpoint</Label>
                <Input
                  id="gatewayEndpoint"
                  value="http://localhost:9000/api"
                  className="input-hossai"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <Card className="card-hossai">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Monitoring Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="prometheusEndpoint">Prometheus Endpoint</Label>
                <Input
                  id="prometheusEndpoint"
                  value="http://localhost:9090"
                  className="input-hossai"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-6">
          <Card className="card-hossai">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Database Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="dbConnection">PostgreSQL Connection String</Label>
                <Input
                  id="dbConnection"
                  value="postgresql://user:password@host:port/database"
                  className="input-hossai"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}