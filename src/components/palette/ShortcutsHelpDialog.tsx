import { Keyboard } from '@/components/common/icons'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/common/dialog'
import { resolveChords, triggerLabel } from '@/utils/chords'
import { isMac } from '@/utils/platform'
import { useAppStore } from '@/store/useAppStore'
import { useOverlayPresence, useUiStore } from '@/store/uiStore'

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {keys.map((key) => (
        <kbd key={key} className="kbd">
          {key}
        </kbd>
      ))}
    </span>
  )
}

function Row({ label, keys }: { label: string; keys: string[] }) {
  return (
    <li className="flex items-center justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <Keys keys={keys} />
    </li>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-1">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</h3>
      <ul className="divide-y">{children}</ul>
    </section>
  )
}

/** Press `?` (or open from the command palette) for every shortcut in one place. */
export function ShortcutsHelpDialog() {
  const open = useUiStore((s) => s.shortcutsOpen)
  const setOpen = useUiStore((s) => s.setShortcutsOpen)
  useOverlayPresence('shortcuts-help', open)

  const chords = useAppStore((s) => s.chords)
  const shortcuts = useAppStore((s) => s.shortcuts)
  const trigger = useAppStore((s) => s.settings.chordTrigger)
  const resolved = resolveChords(chords, shortcuts)
  const mod = isMac() ? '⌘' : 'Ctrl'
  const alt = isMac() ? '⌥' : 'Alt'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent overlayClassName="bg-slate-950/55 backdrop-blur-sm" className="max-w-lg gap-0 overflow-hidden border-white/15 bg-card/90 p-0 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center gap-3 border-b px-6 py-4 pr-12">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary">
            <Keyboard className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <DialogTitle className="text-base font-semibold tracking-tight">Keyboard shortcuts</DialogTitle>
            <p className="text-xs text-muted-foreground">Everything on the new tab, one key away.</p>
          </div>
        </div>
        <DialogDescription className="sr-only">A reference of every keyboard shortcut in DeluluTab.</DialogDescription>

        <div className="grid max-h-[min(36rem,72vh)] gap-5 overflow-y-auto px-6 py-5">
          <Section title="Search and AI">
            <Row label="Focus the search bar" keys={['/']} />
            <Row label="Switch Search and Ask in the bar" keys={['Tab']} />
            <Row label="Switch Search and Ask from anywhere" keys={[alt, 'S']} />
            <Row label="Send the query" keys={['↵']} />
          </Section>

          <Section title={`Chords — press ${triggerLabel(trigger)} first`}>
            <Row label="Open a chord window" keys={[triggerLabel(trigger)]} />
            <Row label="Cancel a chord" keys={['Esc']} />
            {resolved.length > 0 ? (
              resolved.slice(0, 8).map((chord) => (
                <Row key={chord.id} label={`Open ${chord.title}`} keys={[triggerLabel(trigger), chord.sequence]} />
              ))
            ) : (
              <li className="py-1.5 text-xs text-muted-foreground">No chords yet. Add shortcuts in Settings → Chords.</li>
            )}
          </Section>

          <Section title="Navigation">
            <Row label="Open the command palette" keys={[mod, 'K']} />
            <Row label="Show this sheet" keys={['?']} />
            <Row label="Close a dialog, menu or chord" keys={['Esc']} />
          </Section>

          <Section title="Tools">
            <Row label="Focus the AI prompt box" keys={[alt, 'A']} />
            <Row label="Focus the AI prompt box (alternate)" keys={[mod, '⇧', 'K']} />
            <Row label="Pick an AI provider in the prompt box" keys={[alt, '1–5']} />
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
