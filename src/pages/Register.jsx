import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import logo from '../assets/logo.png'
import authBg from '../assets/auth-bg.png'
import { validateRegisterForm } from '../utils/validation'
import { registerUser } from '../api/auth'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Валидация "на лету" — только для уже тронутых полей
  const revalidate = (nextEmail, nextPassword) => {
    const all = validateRegisterForm({ email: nextEmail, password: nextPassword })
    const filtered = {}
    if (touched.email && all.email) filtered.email = all.email
    if (touched.password && all.password) filtered.password = all.password
    setErrors(filtered)
  }

  const handleEmailChange = (e) => {
    const value = e.target.value
    setEmail(value)
    revalidate(value, password)
  }

  const handlePasswordChange = (e) => {
    const value = e.target.value
    setPassword(value)
    revalidate(email, value)
  }

  // Помечаем поле "тронутым" при уходе с него
  const handleBlur = (field) => {
    const nextTouched = { ...touched, [field]: true }
    setTouched(nextTouched)
    const all = validateRegisterForm({ email, password })
    const filtered = {}
    if (nextTouched.email && all.email) filtered.email = all.email
    if (nextTouched.password && all.password) filtered.password = all.password
    setErrors(filtered)
  }

  const handleSubmit = async () => {
    // Прогоняем финальную валидацию
    const validationErrors = validateRegisterForm({ email, password })
    setTouched({ email: true, password: true })
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) return

    // Отправляем на сервер
    try {
      setLoading(true)
      await registerUser({ email, password })
      window.location.href = '/home'
    } catch (err) {
      setErrors({ email: err.message || 'Что-то пошло не так' })
    } finally {
      setLoading(false)
    }
  }

  const isValid =
    Object.keys(validateRegisterForm({ email, password })).length === 0

  return (
    <div className="min-h-screen w-full flex bg-[#0d0d0d]">
      {/* Левая часть — фон */}
      <div className="hidden md:block w-1/2 relative">
        <img
          src={authBg}
          alt="background"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Правая часть — форма */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Логотип */}
          <div className="flex items-center gap-3 mb-12">
            <img src={logo} alt="Replio" className="h-16 w-auto" />
          </div>

          <h1 className="text-3xl font-bold text-[#1a1a1a] mb-8">
            Create an account
          </h1>

          {/* Email */}
          <div className="mb-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur('email')}
                placeholder="Your email"
                className={`w-full pl-12 pr-4 py-3.5 rounded-full bg-[#e8e4f0] border-none outline-none text-[#1a1a1a] placeholder:text-gray-500 focus:ring-2 transition ${
                  errors.email
                    ? 'ring-2 ring-red-400'
                    : 'focus:ring-purple-300'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-sm mt-1 pl-4">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="mb-6">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                placeholder="Create a password"
                className={`w-full pl-12 pr-12 py-3.5 rounded-full bg-[#e8e4f0] border-none outline-none text-[#1a1a1a] placeholder:text-gray-500 focus:ring-2 transition ${
                  errors.password
                    ? 'ring-2 ring-red-400'
                    : 'focus:ring-purple-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1 pl-4">
                {errors.password}
              </p>
            )}
          </div>

          {/* Кнопка */}
          <button
            onClick={handleSubmit}
            disabled={loading || !isValid}
            className="w-full py-3.5 rounded-full bg-[#1a1a1a] text-white font-semibold text-lg hover:bg-[#333] transition mb-8 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create account'}
          </button>

          {/* Ссылка внизу */}
          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <a href="/login" className="text-[#1a1a1a] font-semibold hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}