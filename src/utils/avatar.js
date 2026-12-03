// Находим картинки profile1..profile9 в папке assets (любое расширение)
const files = import.meta.glob('../assets/profile*.*', { eager: true, import: 'default' })

export const AVATARS = Object.entries(files)
  .filter(([path]) => /profile[1-9]\.[a-z]+$/i.test(path))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => ({ id: path.match(/profile[1-9]/i)[0].toLowerCase(), src }))

const key = (email) => `avatar:${email}`

// Адрес выбранной картинки или null, если ничего не выбрано
export function getAvatarSrc(email) {
  const id = localStorage.getItem(key(email))
  return AVATARS.find((a) => a.id === id)?.src || null
}

export function getAvatarId(email) {
  return localStorage.getItem(key(email))
}

// id = null сбрасывает на значок по умолчанию
export function setAvatar(email, id) {
  if (id) localStorage.setItem(key(email), id)
  else localStorage.removeItem(key(email))
  window.dispatchEvent(new Event('avatar-change'))
}