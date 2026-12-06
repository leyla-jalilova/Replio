import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Clock, ArrowRight, Send, Info, X } from 'lucide-react'
import { getChat, sendMessage, finishChat } from '../api/chat'
import { getScenarios } from '../api/scenarios'

function formatTimer(total) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

function nowTime() {
  return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export default function Dialoque() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [error, setError] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [panelOpen, setPanelOpen] = useState(false) // выезжающая панель на узких экранах
  const bottomRef = useRef(null)
  const latest = useRef({})
  latest.current = { messages, finishing }
  const leaving = useRef(false) // защита от двойного срабатывания

  // Загружаем разговор (если страницу обновили, переписка вернётся)
  useEffect(() => {
    if (localStorage.getItem(`result-${id}`)) {
      navigate('/scenarios', { replace: true })
      return
    }
    getChat(id)
      .then((chat) => {
        if (!chat) return
        setTitle(chat.scenario)
        setMessages(chat.messages)

        // Описание сценария берём из общего списка по названию
        getScenarios()
          .then((list) => {
            const found = list?.find((s) => s.title === chat.scenario)
            if (found) setDescription(found.description)
          })
          .catch(() => {})
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  // Таймер разговора
  useEffect(() => {
    if (finishing) return
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [finishing])

  // Прокрутка вниз при новых сообщениях
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    if (localStorage.getItem(`result-${id}`)) return

    // Запись-копия в истории: «назад» оставит нас на этой странице, и мы решим, что делать
    if (!window.history.state?.dialogGuard) {
      window.history.pushState(
        { ...window.history.state, dialogGuard: true },
        '',
        window.location.href
      )
    }

    const onPopState = async () => {
      const { messages, finishing } = latest.current
      if (finishing || leaving.current) return
      leaving.current = true

      // Ничего не написали: выходим без оценки
      if (!messages.some((m) => m.role === 'user')) {
        navigate('/scenarios', { replace: true })
        return
      }

      // Писали: завершаем разговор и показываем разбор
      try {
        setFinishing(true)
        setError('')
        const result = await finishChat(id)
        if (result) navigate(`/chat/${id}/review`, { replace: true, state: { result } })
      } catch (e) {
        // Не вышло: остаёмся в диалоге и возвращаем защиту
        setError(e.message)
        setFinishing(false)
        leaving.current = false
        window.history.pushState(
          { ...window.history.state, dialogGuard: true },
          '',
          window.location.href
        )
      }
    }

    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [id])

  const handleSend = async () => {
    const content = text.trim()
    if (!content || sending || finishing) return

    setText('')
    setError('')
    setSending(true)
    // Сразу показываем сообщение пользователя, не дожидаясь ответа ИИ
    setMessages((prev) => [...prev, { role: 'user', content, time: nowTime() }])

    try {
      const res = await sendMessage(id, content)
      if (res) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: res.answer, time: nowTime() },
        ])
      }
    } catch (e) {
      // Сервер сообщение не сохранил: убираем его и возвращаем текст в поле
      setMessages((prev) => prev.slice(0, -1))
      setText(content)
      setError(e.message)
    } finally {
      setSending(false)
    }
  }

  const handleFinish = async () => {
    // Оценить можно, только если вы написали хотя бы одно сообщение
    if (!messages.some((m) => m.role === 'user')) {
      setError('Сначала ответьте сотруднику')
      setPanelOpen(false)
      return
    }
    try {
      setFinishing(true)
      setError('')
      const result = await finishChat(id)
      if (result) navigate(`/chat/${id}/review`, { replace: true, state: { result } })
    } catch (e) {
      setError(e.message)
      setFinishing(false)
      setPanelOpen(false)
    }
  }

  if (loading) return <div className="p-8 text-gray-500">Загрузка...</div>

  // Содержимое панели: одно и то же для компьютера и для выезжающего меню
  const panel = (
    <>
      <button
        onClick={handleFinish}
        disabled={finishing || sending}
        className="w-full flex items-center justify-between px-5 py-3.5 rounded-xl bg-[#cbc6dc] text-[#1a1a1a] font-medium hover:bg-[#bdb7d3] transition mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{finishing ? 'Оцениваем...' : 'Завершить разговор'}</span>
        <ArrowRight className="w-5 h-5" />
      </button>

      <p className="text-lg text-[#1a1a1a]">Сценарий</p>
      <h2 className="text-2xl font-bold text-[#1a1a1a] mb-2">{title}</h2>
      <p className="text-sm text-gray-500">{description}</p>
    </>
  )

  return (
    <div className="h-full flex gap-5 p-5">

      {/* Левая часть: чат */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Шапка */}
        <div className="bg-white rounded-3xl px-6 py-4 flex items-center justify-between mb-4">

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-6 h-6 text-[#1a1a1a]" />
              <div className="text-right leading-tight">
                <p className="text-xl font-semibold text-[#1a1a1a]">{formatTimer(seconds)}</p>
                <p className="text-xs text-gray-500">время разговора</p>
              </div>
            </div>

            {/* Кнопка открытия панели (только на узких экранах) */}
            <button
              onClick={() => setPanelOpen(true)}
              className="lg:hidden h-10 px-3 rounded-xl bg-[#cbc6dc] flex items-center gap-2 hover:bg-[#bdb7d3] transition text-sm font-medium text-purple-900"
            >
              <Info className="w-5 h-5" />
              Завершить
            </button>
          </div>
        </div>

        {/* Сообщения */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.length === 0 && (
            <p className="text-center text-sm text-gray-400 mt-10">
              Начните разговор: напишите первое сообщение сотруднику
            </p>
          )}

          {messages.map((m, i) => {
            const mine = m.role === 'user'
            return (
              <div key={i} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-5 py-3 text-[#1a1a1a] ${
                    mine ? 'bg-[#c1bdd3]' : 'bg-white'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.time && (
                    <p className="text-xs text-gray-600 text-right mt-1">{m.time}</p>
                  )}
                </div>
              </div>
            )
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl px-5 py-3 text-gray-400 text-sm">
                Сотрудник печатает...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Ошибка */}
        {error && <p className="text-red-500 text-sm mt-2 px-2">{error}</p>}

        {/* Ввод */}
        <div className="bg-white rounded-3xl p-3 pl-6 mt-4 flex items-center gap-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={finishing}
            placeholder="Напишите сообщение..."
            className="flex-1 min-w-0 outline-none text-[#1a1a1a] placeholder:text-purple-400 bg-transparent"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending || finishing}
            className="w-12 h-12 shrink-0 rounded-xl bg-[#cbc6dc] flex items-center justify-center hover:bg-[#bdb7d3] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5 text-purple-800" />
          </button>
        </div>
      </div>

      {/* Правая панель на широких экранах */}
      <aside className="w-80 bg-white rounded-3xl p-5 hidden lg:block overflow-y-auto">
        {panel}
      </aside>

      {/* Выезжающая панель на узких экранах */}
      {panelOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          {/* Затемнение: клик закрывает панель */}
          <div className="absolute inset-0 bg-black/40" onClick={() => setPanelOpen(false)} />

          <aside className="relative w-80 max-w-[85%] h-full bg-white p-5 overflow-y-auto">
            <button
              onClick={() => setPanelOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              title="Закрыть"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="mt-8">{panel}</div>
          </aside>
        </div>
      )}
  {finishing && (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded-2xl px-6 py-4 text-[#1a1a1a] font-medium">
        Оцениваем разговор...
      </div>
    </div>
  )}
    </div>
  )
}