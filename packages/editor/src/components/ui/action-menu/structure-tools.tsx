'use client'

import NextImage from 'next/image'
import { Sparkles } from 'lucide-react'
import { useContextualTools } from '../../../hooks/use-contextual-tools'

import { cn } from '../../../lib/utils'
import useEditor, {
  type CatalogCategory,
  type StructureTool,
  type Tool,
} from '../../../store/use-editor'
import { ActionButton } from './action-button'
import { useI18n, en } from '../../../i18n'

export type ToolConfig = {
  id: StructureTool
  iconSrc?: string
  labelKey: keyof typeof en.tools
  catalogCategory?: CatalogCategory
  renderIcon?: 'wall' | 'ai'
}

export const tools: ToolConfig[] = [
  { id: 'wall', iconSrc: '/icons/wall.png', labelKey: 'wall' },
  { id: 'slab', iconSrc: '/icons/floor.png', labelKey: 'slab' },
  { id: 'ceiling', iconSrc: '/icons/ceiling.png', labelKey: 'ceiling' },
  { id: 'roof', iconSrc: '/icons/roof.png', labelKey: 'roof' },
  { id: 'door', iconSrc: '/icons/door.png', labelKey: 'door' },
  { id: 'window', iconSrc: '/icons/window.png', labelKey: 'window' },
  { id: 'zone', iconSrc: '/icons/zone.png', labelKey: 'zone' },
]

export function StructureTools() {
  const { t } = useI18n()
  const activeTool = useEditor((state) => state.tool)
  const catalogCategory = useEditor((state) => state.catalogCategory)
  const structureLayer = useEditor((state) => state.structureLayer)
  const setTool = useEditor((state) => state.setTool)
  const setCatalogCategory = useEditor((state) => state.setCatalogCategory)

  const contextualTools = useContextualTools()

  const visibleTools =
    structureLayer === 'zones'
      ? tools.filter((tool) => tool.id === 'zone')
      : tools.filter((tool) => tool.id !== 'zone')

  const hasActiveTool = visibleTools.some(
    (tool) =>
      activeTool === tool.id && (tool.catalogCategory ? catalogCategory === tool.catalogCategory : true),
  )

  return (
    <div className="flex items-center gap-1.5 px-1">
      {visibleTools.map((tool, index) => {
        const isActive =
          activeTool === tool.id &&
          (tool.catalogCategory ? catalogCategory === tool.catalogCategory : true)

        const isContextual = contextualTools.includes(tool.id)
        const label = t.tools[tool.labelKey]

        return (
          <ActionButton
            className={cn(
              'rounded-lg duration-300',
              isActive
                ? 'z-10 scale-110 bg-black/40 hover:bg-black/40'
                : 'scale-95 bg-transparent opacity-60 grayscale hover:bg-black/20 hover:opacity-100 hover:grayscale-0',
            )}
            key={`${tool.id}-${tool.catalogCategory ?? index}`}
            label={label}
            onClick={() => {
              if (!isActive) {
                setTool(tool.id)
                setCatalogCategory(tool.catalogCategory ?? null)

                if (useEditor.getState().mode !== 'build') {
                  useEditor.getState().setMode('build')
                }
              }
            }}
            size="icon"
            variant="ghost"
          >
            {tool.renderIcon === 'ai' ? (
              <Sparkles className="size-6 text-purple-400" />
            ) : tool.iconSrc ? (
              <NextImage
                alt={label}
                className="size-full object-contain"
                height={28}
                src={tool.iconSrc}
                width={28}
              />
            ) : null}
          </ActionButton>
        )
      })}
    </div>
  )
}
