'use client'

import NextImage from 'next/image'
import { cn } from './../../../lib/utils'
import useEditor, { type CatalogCategory } from './../../../store/use-editor'
import { ActionButton } from './action-button'
import { useI18n } from '../../../i18n'

export type FurnishToolConfig = {
  id: 'item'
  iconSrc: string
  labelKey: 'furniture' | 'appliance' | 'kitchen' | 'bathroom' | 'outdoor'
  catalogCategory: CatalogCategory
}

const furnishToolsEn: FurnishToolConfig[] = [
  {
    id: 'item',
    iconSrc: '/icons/couch.png',
    labelKey: 'furniture',
    catalogCategory: 'furniture',
  },
  {
    id: 'item',
    iconSrc: '/icons/appliance.png',
    labelKey: 'appliance',
    catalogCategory: 'appliance',
  },
  {
    id: 'item',
    iconSrc: '/icons/kitchen.png',
    labelKey: 'kitchen',
    catalogCategory: 'kitchen',
  },
  {
    id: 'item',
    iconSrc: '/icons/bathroom.png',
    labelKey: 'bathroom',
    catalogCategory: 'bathroom',
  },
  {
    id: 'item',
    iconSrc: '/icons/tree.png',
    labelKey: 'outdoor',
    catalogCategory: 'outdoor',
  },
]

export { furnishToolsEn as furnishTools }

const furnishToolsZh: FurnishToolConfig[] = [
  {
    id: 'item',
    iconSrc: '/icons/couch.png',
    labelKey: 'furniture',
    catalogCategory: 'furniture',
  },
  {
    id: 'item',
    iconSrc: '/icons/appliance.png',
    labelKey: 'appliance',
    catalogCategory: 'appliance',
  },
  {
    id: 'item',
    iconSrc: '/icons/kitchen.png',
    labelKey: 'kitchen',
    catalogCategory: 'kitchen',
  },
  {
    id: 'item',
    iconSrc: '/icons/bathroom.png',
    labelKey: 'bathroom',
    catalogCategory: 'bathroom',
  },
  {
    id: 'item',
    iconSrc: '/icons/tree.png',
    labelKey: 'outdoor',
    catalogCategory: 'outdoor',
  },
]

const toolLabelsZh: Record<string, string> = {
  furniture: '家具',
  appliance: '电器',
  kitchen: '厨房',
  bathroom: '卫浴',
  outdoor: '户外',
}

export function FurnishTools() {
  const { locale } = useI18n()
  const isZh = locale === 'zh'
  const mode = useEditor((state) => state.mode)
  const activeTool = useEditor((state) => state.tool)
  const setActiveTool = useEditor((state) => state.setTool)
  const setMode = useEditor((state) => state.setMode)
  const catalogCategory = useEditor((state) => state.catalogCategory)
  const setCatalogCategory = useEditor((state) => state.setCatalogCategory)

  const furnishTools = isZh ? furnishToolsZh : furnishToolsEn

  const hasActiveTool = furnishTools.some(
    (tool) => mode === 'build' && activeTool === 'item' && catalogCategory === tool.catalogCategory,
  )

  const getToolLabel = (labelKey: string): string => {
    return isZh ? toolLabelsZh[labelKey] || labelKey : labelKey.charAt(0).toUpperCase() + labelKey.slice(1)
  }

  return (
    <div className="flex items-center gap-1.5 px-1">
      {furnishTools.map((tool, index) => {
        const isActive =
          mode === 'build' && activeTool === 'item' && catalogCategory === tool.catalogCategory
        const label = getToolLabel(tool.labelKey)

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
                setCatalogCategory(tool.catalogCategory)
                setActiveTool('item')
                if (mode !== 'build') {
                  setMode('build')
                }
              }
            }}
            size="icon"
            variant="ghost"
          >
            <NextImage
              alt={label}
              className="size-full object-contain"
              height={28}
              src={tool.iconSrc}
              width={28}
            />
          </ActionButton>
        )
      })}
    </div>
  )
}
