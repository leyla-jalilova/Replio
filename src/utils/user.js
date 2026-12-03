// Имя из почты: часть до @
export function nameFromEmail(email) {
  if (!email) return 'Пользователь'
  return email.split('@')[0]
}

// Ключ, под которым имя лежит в браузере (своё для каждой почты)
const key = (email) => `displayName:${email}`

// Имя для показа: своё, если задано, иначе из почты
export function getDisplayName(email) {
  if (!email) return 'Пользователь'
  return localStorage.getItem(key(email)) || nameFromEmail(email)
}

// Сохраняет своё имя. Пустое имя удаляет его, и снова берётся имя из почты.
export function setDisplayName(email, name) {
  const clean = name.trim()
  if (clean) localStorage.setItem(key(email), clean)
  else localStorage.removeItem(key(email))

  // Сообщаем остальным частям страницы (например, сайдбару), что имя изменилось
  window.dispatchEvent(new Event('displayname-change'))
}