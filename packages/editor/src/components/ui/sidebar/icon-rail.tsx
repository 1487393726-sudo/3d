'use client'

import { useViewer } from '@pascal-app/viewer'
import { Moon, Ruler, Sparkles, Sun } from 'lucide-react'
import { motion } from 'motion/react'
import { type ReactNode, useEffect, useState } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from './../../../components/ui/primitives/tooltip'
import { cn } from './../../../lib/utils'
import useEditor from '../../../store/use-editor'
import { useI18n } from '../../../i18n'

export type PanelId = 'site' | 'settings'

interface IconRailProps {
  activePanel: PanelId
  onPanelChange: (panel: PanelId) => void
  appMenuButton?: ReactNode
  className?: string
}

export function IconRail({ activePanel, onPanelChange, appMenuButton, className }: IconRailProps) {
  const { t } = useI18n()
  const theme = useViewer((state) => state.theme)
  const setTheme = useViewer((state) => state.setTheme)
  const unit = useViewer((state) => state.unit)
  const setUnit = useViewer((state) => state.setUnit)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const panels = [
    { id: 'site' as PanelId, iconSrc: '/icons/level.png', label: t.panels.site },
    { id: 'settings' as PanelId, iconSrc: '/icons/settings.png', label: t.sidebar.settings },
  ]

  return (
    <div
      className={cn(
        'flex h-full w-11 flex-col items-center gap-1 border-border/50 border-r py-2',
        className,
      )}
    >
      {appMenuButton}

      <div className="mb-1 h-px w-8 bg-border/50" />

      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-all hover:bg-accent"
            onClick={() => {
              useEditor.getState().setPhase('structure')
              useEditor.getState().setMode('build')
              useEditor.getState().setTool('ai-build')
            }}
            type="button"
          >
            <Sparkles className="h-5 w-5 text-purple-500" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">AI建模</TooltipContent>
      </Tooltip>

      {panels.map((panel) => {
        const isActive = activePanel === panel.id
        return (
          <Tooltip key={panel.id}>
            <TooltipTrigger asChild>
              <button
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-all',
                  isActive ? 'bg-accent' : 'hover:bg-accent',
                )}
                onClick={() => onPanelChange(panel.id)}
                type="button"
              >
                <img
                  alt={panel.label}
                  className={cn(
                    'h-6 w-6 object-contain transition-all',
                    !isActive && 'opacity-50 saturate-0',
                  )}
                  src={panel.iconSrc}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">{panel.label}</TooltipContent>
          </Tooltip>
        )
      })}

      <div className="flex-1" />

      {mounted && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="mb-1 flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 bg-accent/40 text-foreground transition-all hover:bg-accent"
              onClick={() => setUnit(unit === 'metric' ? 'imperial' : 'metric')}
              type="button"
            >
              <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 font-medium text-[10px] leading-none">
                {unit === 'metric' ? 'm' : 'ft'}
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{t.settings.toggleUnits}</TooltipContent>
        </Tooltip>
      )}

      {mounted && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 bg-accent/40 text-foreground transition-all hover:bg-accent"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              type="button"
            >
              <motion.div
                animate={{ rotate: 0, opacity: 1 }}
                initial={{ rotate: -90, opacity: 0 }}
                key={theme}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.div>
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">{t.settings.toggleTheme}</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}


