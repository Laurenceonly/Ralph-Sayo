const calendarUrl = 'https://github.com/users/Laurenceonly/contributions?from=2026-01-01&to=2026-12-31'

function attr(tag: string, name: string) {
  return tag.match(new RegExp('(?:^|\\s)' + name + '="([^"]*)"'))?.[1]
}

export default defineCachedEventHandler(async () => {
  let response: Response
  try {
    response = await fetch(calendarUrl, {
      headers: { accept: 'text/html', 'accept-language': 'en-US' },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Contribution calendar unavailable' })
  }
  if (!response.ok) throw createError({ statusCode: 503, statusMessage: 'Contribution calendar unavailable' })
  const html = await response.text()
  if (html.length > 1_000_000) throw createError({ statusCode: 502, statusMessage: 'Invalid contribution calendar' })

  const counts = new Map<string, number>()
  for (const entry of html.matchAll(/<tool-tip\b([^>]*)>\s*(No|[\d,]+) contributions? on [^<]+<\/tool-tip>/gi)) {
    const id = attr(entry[1]!, 'for')
    const count = entry[2]!.toLowerCase() === 'no' ? 0 : Number(entry[2]!.replaceAll(',', ''))
    if (id && Number.isSafeInteger(count)) counts.set(id, count)
  }
  const days: { date: string; count: number; level: number }[] = []
  for (const entry of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const tag = entry[0]
    const date = attr(tag, 'data-date')
    const id = attr(tag, 'id')
    const level = Number(attr(tag, 'data-level'))
    const count = id ? counts.get(id) : undefined
    if (date && count !== undefined && Number.isInteger(level) && level >= 0 && level <= 4) days.push({ date, count, level })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  if (days.length !== 365 || days[0]?.date !== '2026-01-01' || days.at(-1)?.date !== '2026-12-31' || new Set(days.map(day => day.date)).size !== days.length) {
    throw createError({ statusCode: 502, statusMessage: 'Invalid contribution calendar' })
  }
  return { days, updatedAt: new Date().toISOString() }
}, { name: 'github-contributions-2026', maxAge: 600, swr: true })
