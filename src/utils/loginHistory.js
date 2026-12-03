const key = (email) => `loginHistory:${email}`

// Определяем «браузер · система» по строке User-Agent
function describeDevice() {
  const ua = navigator.userAgent
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Браузер'
  const os = /Windows/.test(ua) ? 'Windows'
    : /Android/.test(ua) ? 'Android'
    : /iPhone|iPad/.test(ua) ? 'iOS'
    : /Mac OS/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux'
    : 'неизвестная система'
  return `${browser} · ${os}`
}

export function getLoginHistory(email) {
  try {
    return JSON.parse(localStorage.getItem(key(email))) || []
  } catch {
    return []
  }
}

// Добавляет запись о входе, храним последние 20
export function addLogin(email) {
  const list = getLoginHistory(email)
  list.unshift({ time: new Date().toISOString(), device: describeDevice() })
  localStorage.setItem(key(email), JSON.stringify(list.slice(0, 20)))
}