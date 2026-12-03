import { useEffect, useState } from 'react'
import { User } from 'lucide-react'
import { getAvatarSrc } from '../utils/avatar'

// Круглая аватарка: выбранная картинка или значок человечка
export default function Avatar({ email, className = '', iconClass = 'w-5 h-5' }) {
  const [src, setSrc] = useState(() => getAvatarSrc(email))

  useEffect(() => {
    const refresh = () => setSrc(getAvatarSrc(email))
    refresh()
    window.addEventListener('avatar-change', refresh)
    return () => window.removeEventListener('avatar-change', refresh)
  }, [email])

  return (
    <div className={`rounded-full overflow-hidden flex items-center justify-center shrink-0 ${className}`}>
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        <User className={iconClass} />
      )}
    </div>
  )
}