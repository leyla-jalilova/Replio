import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Pencil, Globe, Moon, Bell, Gauge, Lock, ShieldCheck, History,
  Headset, Info, ChevronRight, ChevronDown, LogOut, Check, X,
} from 'lucide-react'
import { getMe, getSavedEmail, logout } from '../api/auth'
import { getDisplayName, setDisplayName, nameFromEmail } from '../utils/user'
import { getTheme, setTheme } from '../utils/theme'
import { LANGUAGES, getLanguage, setLanguage } from '../utils/language'
import { AVATARS, getAvatarId, setAvatar } from '../utils/avatar'
import { getLoginHistory } from '../utils/loginHistory'
import Avatar from '../components/Avatar'

// Что сохраняем в браузере и значения по умолчанию
const DEFAULTS = { notifications: true, autosave: true }

function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('settings')) }
  } catch {
    return DEFAULTS
  }
}

// Пометка для того, что ещё не готово
function Soon() {
  return (
    <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 whitespace-nowrap">
      Скоро
    </span>
  )
}

// Переключатель-«тумблер»
function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-14 h-7 rounded-full transition shrink-0 ${
        checked ? 'bg-[#b5aed6]' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-7' : ''
        }`}
      />
    </button>
  )
}

// Одна строка настроек: иконка, название, подсказка и что-то справа
function Row({ icon: Icon, title, hint, children }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <Icon className="w-6 h-6 text-[#1a1a1a] shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-[#1a1a1a]">{title}</p>
        <p className="text-xs text-gray-500">{hint}</p>
      </div>
      {children}
    </div>
  )
}

// Всплывающее окно поверх страницы
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-3xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-[#1a1a1a]">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <X className="w-6 h-6" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(getSavedEmail())
  const [settings, setSettings] = useState(loadSettings)
  const [theme, setThemeState] = useState(getTheme)

  // Имя
  const [name, setName] = useState(() => getDisplayName(getSavedEmail()))
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  // Окна
  const [pickerOpen, setPickerOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  useEffect(() => {
    getMe()
      .then((user) => {
        if (user?.email) {
          setEmail(user.email)
          setName(getDisplayName(user.email))
        }
      })
      .catch(() => {})
  }, [])

  // Меняем одну настройку и сразу сохраняем все в браузере
  const update = (key, value) => {
    const next = { ...settings, [key]: value }
    setSettings(next)
    localStorage.setItem('settings', JSON.stringify(next))
  }

  const chooseTheme = (t) => {
    setTheme(t)
    setThemeState(t)
  }

  const startEdit = () => {
    setDraft(name)
    setEditing(true)
  }

  const saveName = () => {
    setDisplayName(email, draft)
    setName(getDisplayName(email))
    setEditing(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const history = historyOpen ? getLoginHistory(email) : []
  const currentAvatar = getAvatarId(email)

  return (
    <div className="p-6 md:p-8">

      {/* Заголовок + выход */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1a1a]">Настройки</h1>
          <p className="text-gray-500">Персональные настройки вашего аккаунта</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#cbc6dc] text-[#1a1a1a] font-medium hover:bg-[#bdb7d3] transition"
        >
          <LogOut className="w-5 h-5" />
          Выйти из аккаунта
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">

        {/* Левая колонка */}
        <div className="lg:col-span-3 space-y-5">

          {/* Профиль */}
          <div className="bg-white rounded-3xl p-5 flex items-center gap-5">
            <button
              onClick={() => setPickerOpen(true)}
              className="relative shrink-0"
              title="Выбрать аватарку"
            >
              <Avatar
                email={email}
                className="w-20 h-20 bg-[#1a1a1a]"
                iconClass="w-10 h-10 text-white"
              />
              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#cbc6dc] flex items-center justify-center">
                <Pencil className="w-3.5 h-3.5 text-purple-900" />
              </span>
            </button>

            <div className="flex-1 min-w-0">
              {editing ? (
                <input
                  autoFocus
                  maxLength={30}
                  value={draft}
                  placeholder={nameFromEmail(email)}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveName()
                    if (e.key === 'Escape') setEditing(false)
                  }}
                  className="w-full text-xl font-bold text-[#1a1a1a] bg-transparent border-b-2 border-purple-300 outline-none"
                />
              ) : (
                <h2 className="text-xl font-bold text-[#1a1a1a] truncate">{name}</h2>
              )}
              <p className="text-sm text-gray-600">Руководитель</p>
              <p className="text-sm text-gray-500 truncate">{email}</p>
            </div>

            {editing ? (
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={saveName}
                  title="Сохранить"
                  className="w-9 h-9 rounded-lg bg-[#cbc6dc] flex items-center justify-center hover:bg-[#bdb7d3] transition"
                >
                  <Check className="w-5 h-5 text-purple-900" />
                </button>
                <button
                  onClick={() => setEditing(false)}
                  title="Отмена"
                  className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            ) : (
              <button
                onClick={startEdit}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#cbc6dc] text-sm text-purple-900 hover:bg-[#bdb7d3] transition shrink-0"
              >
                <Pencil className="w-4 h-4" />
                Изменить
              </button>
            )}
          </div>

          {/* Общие настройки */}
          <h2 className="text-xl font-bold text-[#1a1a1a] pt-1">Общие настройки</h2>
          <div className="bg-white rounded-3xl px-5 py-2 divide-y divide-gray-100">

            <Row icon={Globe} title="Язык интерфейса" hint="Автоперевод через Google Translate, возможны неточности">
              <div className="relative">
                <select
                  translate="no"
                  value={getLanguage()}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="appearance-none bg-[#cbc6dc] rounded-lg pl-4 pr-9 py-2 text-sm text-purple-900 cursor-pointer"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-900 pointer-events-none" />
              </div>
            </Row>

            <Row icon={Moon} title="Тема оформления" hint="Светлая или тёмная тема">
              <div className="flex rounded-lg bg-gray-100 text-sm overflow-hidden">
                {[
                  ['light', 'Светлая'],
                  ['dark', 'Тёмная'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => chooseTheme(key)}
                    className={`px-4 py-2 transition ${
                      theme === key
                        ? 'bg-[#cbc6dc] text-purple-900 font-medium'
                        : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Row>

            <Row icon={Bell} title="Уведомления" hint="Получать уведомления о важных событиях">
              <Toggle
                checked={settings.notifications}
                onChange={(v) => update('notifications', v)}
              />
            </Row>

            <Row icon={Gauge} title="Автосохранение" hint="Сохранять изменения автоматически">
              <Toggle
                checked={settings.autosave}
                onChange={(v) => update('autosave', v)}
              />
            </Row>
          </div>

          {/* Безопасность */}
          <h2 className="text-xl font-bold text-[#1a1a1a] pt-1">Безопасность</h2>
          <div className="bg-white rounded-3xl px-5 py-2 divide-y divide-gray-100">

            <Row icon={Lock} title="Изменить пароль" hint="Обновите пароль для вашего аккаунта">
              <Soon />
            </Row>

            <Row
              icon={ShieldCheck}
              title="Двухфакторная аутентификация"
              hint="Добавьте дополнительный уровень защиты"
            >
              <Soon />
            </Row>

            <Row icon={History} title="История входов" hint="Входы с этого устройства">
              <button
                onClick={() => setHistoryOpen(true)}
                title="Открыть"
                className="w-9 h-9 rounded-full bg-[#cbc6dc] flex items-center justify-center hover:bg-[#bdb7d3] transition"
              >
                <ChevronRight className="w-5 h-5 text-purple-900" />
              </button>
            </Row>
          </div>
        </div>

        {/* Правая колонка: поддержка */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5">
          <h2 className="text-2xl font-bold text-[#1a1a1a] mb-3">Поддержка</h2>

          <Row icon={Headset} title="Связаться с поддержкой" hint="Мы всегда рядом, чтобы помочь">
            <Soon />
          </Row>

          <div className="mt-3 flex items-start gap-3 rounded-xl bg-[#d9d4ea] p-4 text-sm text-[#3b3366]">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <p>Нужна помощь? База знаний появится здесь совсем скоро.</p>
          </div>
        </div>
      </div>

      {/* Окно выбора аватарки */}
      {pickerOpen && (
        <Modal title="Выберите аватарку" onClose={() => setPickerOpen(false)}>
          {AVATARS.length === 0 ? (
            <p className="text-sm text-gray-500">
              Картинки не найдены. Положите profile1 … profile5 в папку src/assets.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setAvatar(email, a.id)
                    setPickerOpen(false)
                  }}
                  className={`aspect-square rounded-full overflow-hidden ring-offset-2 transition ${
                    currentAvatar === a.id ? 'ring-4 ring-purple-400' : 'hover:ring-2 ring-purple-200'
                  }`}
                >
                  <img src={a.src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => {
              setAvatar(email, null)
              setPickerOpen(false)
            }}
            className="mt-5 text-sm text-gray-500 hover:text-gray-800"
          >
            Убрать аватарку
          </button>
        </Modal>
      )}

      {/* Окно истории входов */}
      {historyOpen && (
        <Modal title="История входов" onClose={() => setHistoryOpen(false)}>
          <p className="text-xs text-gray-500 mb-4">
            Показаны входы только с этого устройства и браузера.
          </p>
          {history.length === 0 ? (
            <p className="text-sm text-gray-500">
              Записей пока нет. Они появятся при следующем входе в аккаунт.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {history.map((h, i) => (
                <li key={i} className="py-3">
                  <p className="text-sm font-medium text-[#1a1a1a]">
                    {new Date(h.time).toLocaleString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="text-xs text-gray-500">{h.device}</p>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </div>
  )
}