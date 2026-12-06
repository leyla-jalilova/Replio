// Достаёт сохранённые разборы разговоров (их кладёт страница Review), свежие первыми.
// Номер разговора растёт со временем, поэтому по нему и сортируем.
export function getSavedResults(limit = 5) {
  const items = []

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    const match = key && key.match(/^result-(\d+)$/)
    if (!match) continue

    try {
      const result = JSON.parse(localStorage.getItem(key))
      if (result && typeof result === 'object') {
        items.push({ ...result, id: Number(match[1]) })
      }
    } catch {
      // повреждённая запись, пропускаем
    }
  }

  return items.sort((a, b) => b.id - a.id).slice(0, limit)
}