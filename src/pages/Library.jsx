import { useEffect, useState } from 'react'
import { Search, Star, ArrowRight, X, FileText, Play, ListChecks } from 'lucide-react'
import { ARTICLES, CATEGORIES, POPULAR, ALL } from '../data/articles'

// Плашка и иконка для каждого типа материала
const TYPES = {
  article: { label: 'Статья', icon: FileText },
  video: { label: 'Видео', icon: Play },
  checklist: { label: 'Чек-лист', icon: ListChecks },
}

// Обрезает текст превью до трёх строк
const CLAMP = {
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}

// Достаёт id ролика из ссылки YouTube (длинной или короткой)
function youtubeId(url) {
  const m = url?.match(/[?&]v=([\w-]{11})/) || url?.match(/youtu\.be\/([\w-]{11})/)
  return m ? m[1] : null
}

// Что показать на карточке под названием: описание (видео) или начало статьи
const preview = (a) => a.description || a.text?.[0] || ''

function ArticleCard({ article, onOpen }) {
  const type = TYPES[article.type] || TYPES.article
  const Icon = type.icon

  return (
    <button
      onClick={() => onOpen(article)}
      className="bg-white rounded-3xl p-4 text-left flex flex-col hover:shadow-md transition"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs px-2.5 py-0.5 rounded-md bg-[#d9d4ea] text-purple-800">
          {type.label}
        </span>
        <div className="w-10 h-10 rounded-xl bg-[#d9d4ea] flex items-center justify-center">
          <Icon className="w-5 h-5 text-purple-700" />
        </div>
      </div>

      <h3 className="font-semibold text-[#1a1a1a] mb-2">{article.title}</h3>
      <p className="text-xs text-gray-600 mb-3" style={CLAMP}>{preview(article)}</p>

      <div className="flex justify-end mt-auto">
        <ArrowRight className="w-5 h-5 text-[#1a1a1a]" />
      </div>
    </button>
  )
}

export default function Library() {
  const [category, setCategory] = useState(ALL)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null) // открытый материал или null

  // Закрытие окна по клавише Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Фильтр по категории и поиск по названию, описанию и тексту
  const q = query.trim().toLowerCase()
  const filtered = ARTICLES.filter(
    (a) =>
      (category === ALL || a.category === category) &&
      (!q ||
        a.title.toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        (a.text || []).join(' ').toLowerCase().includes(q))
  )

  // Популярное показываем только на общей странице, без поиска и фильтра
  const showPopular = category === ALL && !q
  const popular = POPULAR.map((i) => ARTICLES[i]).filter(Boolean)

  const videoId = open ? youtubeId(open.video) : null

  return (
    <div className="relative min-h-full overflow-hidden">

      {/* Фоновый узор справа: слабый фиолетовый градиент и размытые пятна */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-purple-200/50 to-transparent" />
      <div className="pointer-events-none hidden md:block absolute top-24 -right-24 w-96 h-96 rounded-full bg-purple-300/40 blur-3xl" />
      <div className="pointer-events-none hidden md:block absolute bottom-10 right-10 w-72 h-72 rounded-full bg-purple-200/50 blur-3xl" />

      {/* Основное содержимое страницы */}
      <div className="relative z-10 p-6 md:p-8 max-w-6xl">

        <h1 className="text-3xl font-bold text-[#1a1a1a]">База знаний</h1>
        <p className="text-gray-600 mb-5">
          Полезные материалы для развития навыков сложных разговоров
        </p>

        {/* Поиск */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-700" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по базе знаний..."
            className="w-full bg-white rounded-2xl pl-12 pr-4 py-4 outline-none text-[#1a1a1a] placeholder:text-purple-400 focus:ring-2 focus:ring-purple-300 transition"
          />
        </div>

        {/* Категории */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-1.5 rounded-lg text-sm transition ${
                category === c
                  ? 'bg-[#cbc6dc] text-purple-900 font-medium ring-2 ring-purple-300'
                  : 'bg-[#d9d4ea] text-purple-700 hover:bg-[#cbc6dc]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Список материалов */}
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-sm">Ничего не найдено. Попробуйте другой запрос.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((a) => (
              <ArticleCard key={a.title} article={a} onOpen={setOpen} />
            ))}
          </div>
        )}

        {/* Популярное на этой неделе */}
        {showPopular && popular.length > 0 && (
          <div className="mt-8">
            <h2 className="flex items-center gap-3 text-xl font-bold text-[#1a1a1a] mb-4">
              <Star className="w-6 h-6 text-purple-700" />
              Популярное на этой неделе
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {popular.map((a) => (
                <ArticleCard key={a.title} article={a} onOpen={setOpen} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Окно с материалом: клик за его пределами закрывает его.
          Стоит вне блока с z-10, чтобы перекрывать и верхнюю полосу на телефоне. */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(null)} />

          <div className="relative bg-white rounded-3xl p-6 md:p-8 w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setOpen(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              title="Закрыть"
            >
              <X className="w-6 h-6" />
            </button>

            <span className="inline-block text-xs px-2.5 py-0.5 rounded-md bg-[#d9d4ea] text-purple-800 mb-3">
              {open.category}
            </span>
            <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4 pr-8">{open.title}</h2>

            {/* Видео */}
            {open.video && (
              <div className="mb-5">
                {open.description && (
                  <p className="text-sm text-gray-600 mb-4">{open.description}</p>
                )}
                {videoId && (
                  <div className="aspect-video rounded-2xl overflow-hidden bg-black mb-3">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title={open.title}
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                <a
                  href={open.video}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-purple-700 hover:underline"
                >
                  Открыть на YouTube →
                </a>
              </div>
            )}

            {/* Текст статьи */}
            {open.text?.map((p, i) => (
              <p key={i} className="text-gray-700 leading-relaxed mb-4 last:mb-0">
                {p}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}