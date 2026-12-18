import process from 'node:process'

const restorePortfolioScroll = `(() => {
  const root = document.documentElement
  const key = 'portfolio-scroll:' + location.pathname + location.search
  const nav = performance.getEntriesByType('navigation')[0]
  let saved = NaN
  try {
    const value = sessionStorage.getItem(key)
    if (value !== null) saved = Number(value)
  } catch {}
  const hash = location.hash
  const anchoredBelowHero = hash && hash !== '#home' && hash !== '#main'
  const shouldRestore = Number.isFinite(saved) ? saved >= innerHeight : anchoredBelowHero
  let pending = false
  const remember = () => {
    pending = false
    try { sessionStorage.setItem(key, String(scrollY)) } catch {}
  }
  addEventListener('scroll', () => {
    if (!pending) {
      pending = true
      requestAnimationFrame(remember)
    }
  }, { passive: true })
  addEventListener('pagehide', remember)

  if (nav?.type !== 'reload' || !shouldRestore) return
  root.setAttribute('data-portfolio-resumed', '')
  root.setAttribute('data-portfolio-restoring', '')
  const finish = () => root.removeAttribute('data-portfolio-restoring')
  const settle = () => {
    const hero = document.getElementById('home')
    if (!hero || hero.getBoundingClientRect().bottom > 0) {
      if (Number.isFinite(saved) && saved >= innerHeight) {
        scrollTo({ top: saved, behavior: 'instant' })
      } else if (anchoredBelowHero) {
        try { document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }) } catch {}
      }
    }
    requestAnimationFrame(finish)
  }
  const afterLayout = () => {
    requestAnimationFrame(() => requestAnimationFrame(settle))
    setTimeout(finish, 900)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', afterLayout, { once: true })
  else afterLayout()
})()`

export default defineNuxtConfig({
  app: {
    head: {
      style: [{ innerHTML: 'html[data-portfolio-restoring] { scroll-behavior: auto !important } html[data-portfolio-restoring] #home { visibility: hidden }' }],
      script: [{ innerHTML: restorePortfolioScroll, tagPosition: 'head' }],
    },
  },
  compatibilityDate: '2026-09-17',
  devtools: {
    enabled: true,
  },

  modules: ['@nuxtjs/color-mode', ...(process.env.VERCEL ? ['@vercel/analytics'] : [])],

  css: ['~/assets/css/main.css'],
  vite: {
    server: {
      fs: {
        deny: [
          '**/.env', '**/.env.*', '**/.envrc', '**/*.{crt,pem,key,p12,pfx}',
          '**/.git/**', '**/.private/**', '**/.aws/**', '**/.ssh/**', '**/.vercel/**',
          '**/output/**', '**/.playwright-cli/**',
        ],
      },
    },
  },

  nitro: {
    compressPublicAssets: true,
  },

  routeRules: {
    '/': { prerender: true },
    '/images/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
  },

  colorMode: {
    preference: 'system',
    fallback: 'dark',
    classSuffix: '',
    storageKey: 'ralph-portfolio-theme',
  },
})
