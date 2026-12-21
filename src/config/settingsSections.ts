import type { IconType } from 'react-icons'
import { Clock, Export, Info, Keyboard, Palette, Quote, Sparkles, Widgets } from '@/components/common/icons'

export type SettingsTab = 'general' | 'appearance' | 'clock' | 'quotes' | 'widgets' | 'chords' | 'backup' | 'about'

export interface SettingsSection {
  id: SettingsTab
  label: string
  title: string
  Icon: IconType
  keywords: string
}

/** Shared by the settings dialog and the command palette. */
export const SETTINGS_SECTIONS: SettingsSection[] = [
  { id: 'general', label: 'General', title: 'General & metadata', Icon: Info, keywords: 'name greeting tab title icon logo browser' },
  { id: 'appearance', label: 'Appearance', title: 'Appearance & layout', Icon: Palette, keywords: 'theme dark light font accent text size background layout' },
  { id: 'clock', label: 'Clock', title: 'Clock', Icon: Clock, keywords: 'time format seconds weight style world analog flip' },
  { id: 'quotes', label: 'Quotes', title: 'Quotes', Icon: Quote, keywords: 'quote daily lines custom' },
  { id: 'widgets', label: 'Widgets', title: 'Widgets', Icon: Widgets, keywords: 'widgets weather news github spotify timer pomodoro search ai' },
  { id: 'chords', label: 'Chords', title: 'Chords & shortcuts', Icon: Keyboard, keywords: 'chords keyboard shortcuts trigger keys' },
  { id: 'backup', label: 'Backup & reset', title: 'Backup & reset', Icon: Export, keywords: 'export import backup restore reset json' },
  { id: 'about', label: 'About & help', title: 'About & help', Icon: Sparkles, keywords: 'about help version docs privacy github feedback whats new welcome shortcuts' },
]
