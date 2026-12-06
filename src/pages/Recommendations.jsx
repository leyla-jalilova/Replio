import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Target, TrendingUp, Star, Megaphone, ArrowRight, Lightbulb,
  Users, Frown, MessageCircle, UserMinus,
} from 'lucide-react'
import { getScenarios, startChat } from '../api/scenarios'
import { getProgressData } from '../api/progress'
import { getSavedResults } from '../utils/results'

const SBI_URL =
  'https://www.ccl.org/articles/leading-effectively-articles/closing-the-gap-between-intent-vs-impact-sbii/'

// Иконка по названию сценария
const ICONS = {
  'конфликт': Users,
  'демотивация': Frown,
  'обратная связь': MessageCircle,
  'увольнение': UserMinus,
}

// Плашки: цвет и подпись
const TAGS = {
  good: { text: 'Хороший показатель', style: 'bg-green-100 text-green-700' },
  growth: { text: 'Зона роста', style: 'bg-yellow-100 text-yellow-700' },
  new: { text: 'Новый сценарий', style: 'bg-green-100 text-green-700' },
  practice: { text: 'Практика', style: 'bg-gray-100 text-gray-600' },
}

const BUTTON =
  'flex items-center gap-4 px-5 py-2.5 rounded-xl bg-[#cbc6dc] text-[#1a1a1a] font-medium hover:bg-[#bdb7d3] transition disabled:opacity-50 disabled:cursor-not-allowed'

// Убирает пустое и повторы
const unique = (list) => [
  ...new Set(list.filter((t) => typeof t === 'string' && t.trim())),
]

function Tag({ type }) {
  return (
    <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full ${TAGS[type].style}`}>
      {TAGS[type].text}
    </span>
  )
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 className="flex items-center gap-3 text-xl font-bold text-[#1a1a1a] mb-3">
      <Icon className="w-6 h-6 text-purple-700" />
      {children}
    </h2>
  )
}

export default function Recommendations() {
  const navigate = useNavigate()

  const [scenarios, setScenarios] = useState([])
  const [progress, setProgress] = useState(null)
  const [results] = useState(() => getSavedResults())
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getScenarios(), getProgressData()])
      .then(([list, prog]) => {
        setScenarios(list || [])
        setProgress(prog)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Начать разговор по сценарию и перейти в диалог
  const start = async (scenarioId) => {
    try {
      setStarting(true)
      setError('')
      const session = await startChat(scenarioId)
      if (session) navigate(`/chat/${session.session_id}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setStarting(false)
    }
  }

  // ---------- Зоны роста: из сохранённых разборов ----------
  const growth = unique(results.flatMap((r) => r.improvements || []))
  const good = unique(results.flatMap((r) => r.strengths || []))

  const zoneCards = [
    ...(good[0] ? [{ type: 'good', text: good[0] }] : []),
    ...growth.slice(0, good[0] ? 2 : 3).map((text) => ({ type: 'growth', text })),
  ]

  // ---------- Рекомендуемые сценарии: та же схема, что на странице «Сценарии» ----------
  const weakTitles = progress?.weakScenarios || []
  const triedTitles = new Set((progress?.recentAttempts || []).map((a) => a.scenario))

  const weak = scenarios.filter((s) => weakTitles.includes(s.title))
  const untried = scenarios.filter((s) => !triedTitles.has(s.title) && !weakTitles.includes(s.title))

  let recommended = [
    ...weak.map((s) => ({ ...s, tag: 'growth' })),
    ...untried.map((s) => ({ ...s, tag: 'new' })),
  ].slice(0, 2)

  // Если проходить нечего (всё пройдено на хорошие баллы), предлагаем потренироваться
  if (recommended.length === 0) {
    recommended = scenarios.slice(0, 2).map((s) => ({ ...s, tag: 'practice' }))
  }

  if (loading) return <div className="p-8 text-gray-500">Загрузка...</div>

  return (
    <div className="p-6 md:p-8 max-w-5xl">

    {/* Фоновый узор справа: слабый фиолетовый градиент и размытые пятна */}
    <div className="pointer-events-none hidden md:block absolute top-24 -right-24 w-96 h-96 rounded-full bg-purple-300/40 blur-3xl" />

      <h1 className="text-3xl font-bold text-[#1a1a1a]">Персональные рекомендации</h1>
      <p className="text-gray-500 mb-6">На основе ваших последних разговоров</p>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {/* Фокус на эту неделю */}
      <div className="bg-white rounded-3xl p-6 mb-8">
        <SectionTitle icon={Target}>Фокус на эту неделю</SectionTitle>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-[#cbc6dc] flex items-center justify-center shrink-0">
            <Megaphone className="w-8 h-8 text-[#1a1a1a]" />
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-bold text-[#1a1a1a] mb-1">
              Используйте модель SBI: Situation-Behavior-Impact
            </h3>
            <p className="text-sm text-gray-600">
              Эта модель помогает давать конструктивную обратную связь, избегая
              обвинений и повышая вероятность изменений
            </p>
          </div>

          <a href={SBI_URL} target="_blank" rel="noopener noreferrer" className={`${BUTTON} self-start sm:self-center`}>
            Изучить
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </div>

      {/* Ваши зоны роста */}
      <div className="mb-8">
        <SectionTitle icon={TrendingUp}>Ваши зоны роста</SectionTitle>

        {zoneCards.length === 0 ? (
          <div className="bg-white rounded-3xl p-5 text-sm text-gray-500">
            Пройдите сценарий и завершите разговор: здесь появятся сильные стороны и
            зоны роста из вашего разбора.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {zoneCards.map((card, i) => (
              <div key={i} className="bg-white rounded-3xl p-5">
                <div className="mb-3">
                  <Tag type={card.type} />
                </div>
                <div className="flex gap-3 text-sm text-gray-600">
                  <Lightbulb className="w-5 h-5 shrink-0 text-purple-700 mt-0.5" />
                  <p>{card.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Рекомендуемые сценарии */}
      <div>
        <SectionTitle icon={Star}>Рекомендуемые сценарии</SectionTitle>
        <p className="text-gray-600 mb-4">
          Пройдите эти сценарии, чтобы отработать слабые места.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommended.map((s) => {
            const Icon = ICONS[s.title.trim().toLowerCase()] || MessageCircle
            return (
              <div key={s.id} className="bg-white rounded-3xl p-5 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-yellow-100 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#1a1a1a]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1a1a1a]">{s.title}</h3>
                </div>

                <p className="text-sm text-gray-600 mb-4 flex-1">{s.description}</p>

                <div className="flex items-end justify-between gap-3">
                  <Tag type={s.tag} />
                  <button onClick={() => start(s.id)} disabled={starting} className={BUTTON}>
                    {starting ? 'Запускаем...' : 'Начать'}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}