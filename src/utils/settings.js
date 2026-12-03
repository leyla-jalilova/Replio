// Единые настройки для всего приложения
export function getSettings() {
  try {
    return { notifications: false, autosave: true, ...JSON.parse(localStorage.getItem('settings')) }
  } catch {
    return { notifications: false, autosave: true }
  }
}

export function updateSetting(key, value) {
  const settings = getSettings()
  settings[key] = value
  localStorage.setItem('settings', JSON.stringify(settings))
  window.dispatchEvent(new Event('settings-change'))
}

// Запрос разрешения на системные уведомления
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const permission = await Notification.requestPermission()
  return permission === 'granted'
}

// Показать уведомление
export function showNotification(title, body) {
  const settings = getSettings()
  if (!settings.notifications) return
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  try {
    new Notification(title, { body })
  } catch (e) {
    console.warn('Не удалось показать уведомление', e)
  }
}