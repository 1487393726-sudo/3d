'use client'

import { Moon, Sun } from 'lucide-react'
import { useViewer } from '@pascal-app/viewer'
import { Button } from '../../../../../components/ui/primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../../../components/ui/primitives/dialog'
import { useI18n } from '../../../../../i18n'

export function ThemeSwitcher() {
  const { t } = useI18n()
  const theme = useViewer((state) => state.theme)
  const setTheme = useViewer((state) => state.setTheme)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full justify-start gap-2" variant="outline">
          {theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4" />}
          {t.sidebar.themes}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[300px]">
        <DialogHeader>
          <DialogTitle>{t.sidebar.appearance}</DialogTitle>
          <DialogDescription>{t.settings.toggleTheme}</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2 py-4">
          <Button
            className="flex-1 gap-2"
            onClick={() => setTheme('light')}
            variant={theme === 'light' ? 'default' : 'outline'}
          >
            <Sun className="size-4" />
            {t.settings.light || 'Light'}
          </Button>
          <Button
            className="flex-1 gap-2"
            onClick={() => setTheme('dark')}
            variant={theme === 'dark' ? 'default' : 'outline'}
          >
            <Moon className="size-4" />
            {t.settings.dark || 'Dark'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
