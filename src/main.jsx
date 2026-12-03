import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import { initTranslate } from './utils/language'

// Заплатка: Google Translate оборачивает текст в свои теги, из-за чего
// React мог бы падать при обновлении страницы. Эти две обёртки это предотвращают.
const originalRemoveChild = Node.prototype.removeChild
Node.prototype.removeChild = function (child) {
  if (child.parentNode !== this) return child
  return originalRemoveChild.apply(this, arguments)
}
const originalInsertBefore = Node.prototype.insertBefore
Node.prototype.insertBefore = function (newNode, referenceNode) {
  if (referenceNode && referenceNode.parentNode !== this) return newNode
  return originalInsertBefore.apply(this, arguments)
}

initTranslate()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)