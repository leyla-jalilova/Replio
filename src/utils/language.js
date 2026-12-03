export const LANGUAGES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'zh-CN', label: '中文' },
]

// Выбранный язык хранится в cookie, которую читает Google Translate
export function getLanguage() {
  const m = document.cookie.match(/googtrans=\/ru\/([^;]+)/)
  return m ? decodeURIComponent(m[1]) : 'ru'
}

const PAST = 'expires=Thu, 01 Jan 1970 00:00:00 GMT'

export function setLanguage(code) {
  if (code === 'ru') {
    document.cookie = `googtrans=; path=/; ${PAST}`
    document.cookie = `googtrans=; path=/; domain=${location.hostname}; ${PAST}`
  } else {
    document.cookie = `googtrans=/ru/${code}; path=/`
    document.cookie = `googtrans=/ru/${code}; path=/; domain=${location.hostname}`
  }
  window.location.reload() // после перезагрузки страница переведётся
}

// Подключаем Google Translate, только если выбран не русский
export function initTranslate() {
  if (getLanguage() === 'ru') return

  const holder = document.createElement('div')
  holder.id = 'google_translate_element'
  holder.style.display = 'none'
  document.body.appendChild(holder)

  window.googleTranslateInit = () => {
    new window.google.translate.TranslateElement(
      { pageLanguage: 'ru', autoDisplay: false },
      'google_translate_element'
    )
  }
  const script = document.createElement('script')
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateInit'
  document.body.appendChild(script)
}