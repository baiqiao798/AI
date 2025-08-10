/**
 * LanguageSwitcher
 * -----------------------------------------
 * Compact language switcher. English-only.
 * Kept for UI consistency; shows EN only.
 */

import React from 'react'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from './ui/dropdown-menu'
import { Languages } from 'lucide-react'

/**
 * getInitialLang
 * Always 'en' since English-only project.
 */
function getInitialLang(): 'en' {
  return 'en'
}

/**
 * tryChangeI18nLanguage
 * Safe call to i18next.changeLanguage if available.
 */
async function tryChangeI18nLanguage(lang: 'en') {
  try {
    const mod = await import('i18next').catch(() => null as any)
    const i18n: any = (mod && mod.default) || (mod as any) || (globalThis as any).i18next
    if (i18n && typeof i18n.changeLanguage === 'function') {
      await i18n.changeLanguage(lang)
    }
  } catch {
    // ignore
  }
}

/**
 * LanguageSwitcher
 * Single-option (EN) dropdown.
 */
const LanguageSwitcher: React.FC = () => {
  const [lang, setLang] = React.useState<'en'>(getInitialLang())

  React.useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const handleChange = async (_next: 'en') => {
    setLang('en')
    document.documentElement.lang = 'en'
    try {
      localStorage.setItem('lang', 'en')
    } catch {
      // ignore
    }
    await tryChangeI18nLanguage('en')
    window.dispatchEvent(new CustomEvent('betx:language-changed', { detail: { lang: 'en' } }))
  }

  const currentLabel = 'EN'

  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="bg-transparent h-9 gap-2 border-white/15 text-white/90 hover:bg-white/10 hover:text-white"
            aria-label="Language Switcher"
            title="Language"
          >
            <Languages className="h-4 w-4" />
            <span className="hidden sm:inline">{currentLabel}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={8} className="min-w-[8rem]">
          <DropdownMenuRadioGroup value={lang} onValueChange={() => handleChange('en')}>
            <DropdownMenuRadioItem value="en">EN</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export default LanguageSwitcher
