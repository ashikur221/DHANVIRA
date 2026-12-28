import { useState } from 'react'
import { Palette, Globe, RotateCcw, Save, Eye, Download } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { Card, CardHeader } from '../../components/common/Card'
import { FormField, TextInput, SelectInput } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Badge } from '../../components/common/Badge'
import { useStore } from '../../context/AppContext'
import { formatCurrency } from '../../utils/format'
import { cn } from '../../utils/cn'

export function SettingsPage() {
  const { settings, updateSettings, resetDemo, toast } = useStore()
  const [profile, setProfile] = useState({ profileName: settings.profileName, email: settings.email })
  const [confirmReset, setConfirmReset] = useState(false)

  const saveProfile = () => {
    updateSettings(profile)
    toast('Profile saved')
  }

  const exportData = () => {
    const raw = localStorage.getItem('dhanvira-db-v2')
    const blob = new Blob([raw || '{}'], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'dhanvira-demo-data.json'
    a.click()
    URL.revokeObjectURL(a.href)
    toast('Demo data exported', 'info')
  }

  return (
    <div className="space-y-5 fade-up max-w-3xl">
      <PageHeader eyebrow="Settings" title="Settings" subtitle="Appearance, regional preferences and demo controls." />

      {/* profile */}
      <Card>
        <CardHeader title="Profile" subtitle="How you appear across the demo" />
        <div className="px-5 pb-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-heritage)] text-[#f0ead8] flex items-center justify-center font-display text-xl font-bold">
              {profile.profileName.split(' ').map((w) => w[0]).slice(0, 2).join('') || 'DV'}
            </div>
            <div>
              <p className="font-semibold">{profile.profileName || 'Your Name'}</p>
              <p className="text-xs text-[var(--text-faint)]">{profile.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Display name"><TextInput value={profile.profileName} onChange={(e) => setProfile({ ...profile, profileName: e.target.value })} /></FormField>
            <FormField label="Email"><TextInput type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></FormField>
          </div>
          <button className="btn btn-primary btn-sm" onClick={saveProfile}><Save size={14} /> Save profile</button>
        </div>
      </Card>

      {/* appearance */}
      <Card>
        <CardHeader title="Appearance" subtitle="Theme and display language" />
        <div className="px-5 pb-5 space-y-5">
          <FormField label="Theme">
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'light', label: 'Light', desc: 'Warm ivory surfaces', icon: Eye },
                { key: 'dark', label: 'Dark', desc: 'Deep emerald night', icon: Palette },
              ].map(({ key, label, desc, icon: Icon }) => (
                <button key={key} onClick={() => updateSettings({ theme: key })}
                  className={cn('p-4 rounded-xl border text-left transition-all',
                    settings.theme === key ? 'border-[var(--color-gold)] bg-[var(--surface-2)]' : 'border-[var(--border)] hover:border-[var(--color-gold)]')}>
                  <Icon size={18} className="mb-2 text-[var(--color-heritage)] dark:text-[#9fd8c4]" />
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-[0.7rem] text-[var(--text-faint)]">{desc}</p>
                </button>
              ))}
            </div>
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Display language">
              <SelectInput value={settings.language} onChange={(e) => updateSettings({ language: e.target.value })}>
                <option value="en">English</option>
                <option value="bn">বাংলা (Bangla)</option>
              </SelectInput>
            </FormField>
            <FormField label="Date format">
              <SelectInput value={settings.dateFormat} onChange={(e) => updateSettings({ dateFormat: e.target.value })}>
                <option value="dd MMM yyyy">28 Dec 2026</option>
                <option value="dd/MM/yyyy">28/12/2026</option>
                <option value="MMM dd, yyyy">Dec 28, 2026</option>
              </SelectInput>
            </FormField>
          </div>
        </div>
      </Card>

      {/* regional */}
      <Card>
        <CardHeader title="Regional & Currency" subtitle="Demo formatting preferences" />
        <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Currency">
            <SelectInput value={settings.currency} onChange={(e) => updateSettings({ currency: e.target.value })}>
              <option value="BDT">BDT — ৳ Bangladeshi Taka</option>
              <option value="INR">INR — ₹ Indian Rupee</option>
              <option value="USD">USD — $ US Dollar</option>
              <option value="EUR">EUR — € Euro</option>
              <option value="GBP">GBP — £ Pound</option>
            </SelectInput>
          </FormField>
          <FormField label="Number style">
            <SelectInput defaultValue="en-IN" onChange={() => toast('Number style applies app-wide in the demo', 'info')}>
              <option value="en-IN">Indian (1,00,000)</option>
              <option value="en-US">International (100,000)</option>
            </SelectInput>
          </FormField>
          <div className="sm:col-span-2 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--text-soft)]">
            Sample: {formatCurrency(1234567, settings.currency)} renders in {settings.currency}.
          </div>
        </div>
      </Card>

      {/* demo data */}
      <Card>
        <CardHeader title="Demo Data Controls" subtitle="This is a frontend-only demo" />
        <div className="px-5 pb-5 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="btn btn-outline" onClick={exportData}><Download size={15} /> Export demo data (JSON)</button>
            <button className="btn btn-burgundy" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reset demo data</button>
          </div>
          <p className="text-[0.72rem] text-[var(--text-faint)] leading-relaxed">
            All records live in your browser's localStorage. Resetting restores the original DHANVIRA demo dataset.
            No data is synced to any server.
          </p>
          <Badge tone="gold"><Globe size={11} className="mr-1" /> Frontend demo — no backend connected</Badge>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => { resetDemo(); toast('Demo data reset', 'info') }}
        title="Reset demo data?"
        message="All local changes — new transactions, goals, members — will be replaced with the original demo dataset."
        confirmLabel="Reset everything"
        danger
      />
    </div>
  )
}
