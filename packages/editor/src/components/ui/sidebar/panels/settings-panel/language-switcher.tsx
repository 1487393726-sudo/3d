import { Languages } from 'lucide-react'
import { Button } from './../../../../../components/ui/primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './../../../../../components/ui/primitives/dialog'
import { useI18n, type Locale } from '../../../../../i18n'

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n()

  const languages: { code: Locale; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'zh', label: '中文' },
  ]

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full justify-start gap-2" variant="outline">
          <Languages className="size-4" />
          {locale === 'zh' ? '中文' : 'English'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[300px]">
        <DialogHeader>
          <DialogTitle>{t.languageSwitcher.language}</DialogTitle>
          <DialogDescription>
            {t.languageSwitcher.chooseLanguage}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          {languages.map((lang) => (
            <button
              key={lang.code}
              className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent ${
                locale === lang.code ? 'bg-accent font-medium' : ''
              }`}
              onClick={() => setLocale(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
