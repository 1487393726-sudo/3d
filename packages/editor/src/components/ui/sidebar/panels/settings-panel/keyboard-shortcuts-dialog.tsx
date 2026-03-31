import { Keyboard } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './../../../../../components/ui/primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './../../../../../components/ui/primitives/dialog'
import { ShortcutToken } from './../../../../../components/ui/primitives/shortcut-token'
import { useI18n } from '../../../../../i18n'

type Shortcut = {
  keys: string[]
  action: string
  note?: string
}

type ShortcutCategory = {
  titleKey: keyof typeof import('../../../../../i18n/en').en.keyboardShortcuts.categories
  shortcuts: Shortcut[]
}

const KEY_DISPLAY_MAP: Record<string, string> = {
  'Arrow Up': '↑',
  'Arrow Down': '↓',
  Esc: '⎋',
  Shift: '⇧',
  Space: '␣',
}

const SHORTCUT_CATEGORIES: ShortcutCategory[] = [
  {
    titleKey: 'editorNavigation',
    shortcuts: [
      { keys: ['1'], action: 'switchToSitePhase' },
      { keys: ['2'], action: 'switchToStructurePhase' },
      { keys: ['3'], action: 'switchToFurnishPhase' },
      { keys: ['S'], action: 'switchToStructureLayer' },
      { keys: ['F'], action: 'switchToFurnishLayer' },
      { keys: ['Z'], action: 'switchToZonesLayer' },
      {
        keys: ['Cmd/Ctrl', 'Arrow Up'],
        action: 'selectNextLevel',
      },
      {
        keys: ['Cmd/Ctrl', 'Arrow Down'],
        action: 'selectPreviousLevel',
      },
      { keys: ['Cmd/Ctrl', 'B'], action: 'toggleSidebar' },
    ],
  },
  {
    titleKey: 'modesAndHistory',
    shortcuts: [
      { keys: ['V'], action: 'switchToSelectMode' },
      { keys: ['B'], action: 'switchToBuildMode' },
      {
        keys: ['Esc'],
        action: 'cancelTool',
      },
      { keys: ['Delete / Backspace'], action: 'deleteSelected' },
      { keys: ['Cmd/Ctrl', 'Z'], action: 'undo' },
      { keys: ['Cmd/Ctrl', 'Shift', 'Z'], action: 'redo' },
    ],
  },
  {
    titleKey: 'selection',
    shortcuts: [
      {
        keys: ['Cmd/Ctrl', 'Left click'],
        action: 'addToSelection',
        note: 'addToSelectionNote',
      },
    ],
  },
  {
    titleKey: 'drawingTools',
    shortcuts: [
      {
        keys: ['Shift'],
        action: 'disableAngleSnapping',
        note: 'disableAngleSnappingNote',
      },
    ],
  },
  {
    titleKey: 'itemPlacement',
    shortcuts: [
      { keys: ['R'], action: 'rotateClockwise' },
      { keys: ['T'], action: 'rotateCounterClockwise' },
      {
        keys: ['Shift'],
        action: 'bypassValidation',
        note: 'bypassValidationNote',
      },
    ],
  },
  {
    titleKey: 'camera',
    shortcuts: [
      {
        keys: ['Middle click'],
        action: 'panCamera',
        note: 'panCameraNote',
      },
      {
        keys: ['Right click'],
        action: 'orbitCamera',
        note: 'orbitCameraNote',
      },
    ],
  },
]

function getDisplayKey(key: string, isMac: boolean): string {
  if (key === 'Cmd/Ctrl') return isMac ? '⌘' : 'Ctrl'
  if (key === 'Delete / Backspace') return isMac ? '⌫' : 'Backspace'
  return KEY_DISPLAY_MAP[key] ?? key
}

function ShortcutKeys({ keys }: { keys: string[] }) {
  const [isMac, setIsMac] = useState(true)

  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0)
  }, [])

  return (
    <div className="flex flex-wrap items-center gap-1">
      {keys.map((key, index) => (
        <div className="flex items-center gap-1" key={`${key}-${index}`}>
          {index > 0 ? <span className="text-[10px] text-muted-foreground">+</span> : null}
          <ShortcutToken displayValue={getDisplayKey(key, isMac)} value={key} />
        </div>
      ))}
    </div>
  )
}

export function KeyboardShortcutsDialog() {
  const { t } = useI18n()

  const getActionText = (actionKey: string): { action: string; note?: string } => {
    const actions = t.keyboardShortcuts.actions as Record<string, string>
    return { action: actions[actionKey] || actionKey }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full justify-start gap-2" variant="outline">
          <Keyboard className="size-4" />
          {t.sidebar.keyboardShortcuts}
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 border-b px-6 py-4">
          <DialogTitle>{t.keyboardShortcuts.title}</DialogTitle>
          <DialogDescription>
            {t.keyboardShortcuts.description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-4">
          {SHORTCUT_CATEGORIES.map((category) => (
            <section className="space-y-2" key={category.titleKey}>
              <h3 className="font-medium text-sm">
                {t.keyboardShortcuts.categories[category.titleKey]}
              </h3>
              <div className="overflow-hidden rounded-md border border-border/80">
                {category.shortcuts.map((shortcut, index) => {
                  const { action, note } = getActionText(shortcut.action)
                  const noteText = shortcut.note ? getActionText(shortcut.note).action : undefined
                  return (
                    <div
                      className="grid grid-cols-[minmax(130px,220px)_1fr] gap-3 px-3 py-2"
                      key={`${category.titleKey}-${shortcut.action}`}
                    >
                      <ShortcutKeys keys={shortcut.keys} />
                      <div>
                        <p className="text-sm">{action}</p>
                        {noteText ? (
                          <p className="text-muted-foreground text-xs">{noteText}</p>
                        ) : null}
                      </div>
                      {index < category.shortcuts.length - 1 ? (
                        <div className="col-span-2 border-border/60 border-b" />
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
