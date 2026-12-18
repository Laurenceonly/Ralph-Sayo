<script setup lang="ts">
import { techIconUrl } from './techIcons'
import {
  computed,
  nextTick,
  onMounted,
  ref,
} from 'vue'

/* ========================================
  PAGE / THEME
======================================== */

const PortfolioDetails = defineLazyHydrationComponent('visible', () => import('./components/PortfolioDetails.vue'))

const siteRoot = ref<HTMLElement | null>(null)
const colorMode = useColorMode()
const themeReady = ref(false)
let themeTransitioning = false

const currentYear = new Date().getFullYear()

/* ========================================
  SEO / FONTS / PRECONNECTS
======================================== */

useHead({
  htmlAttrs: {
    lang: 'en',
  },
  title: 'Ralph Laurence Sayo - Full-Stack Web & Mobile Developer',
  meta: [
    {
      name: 'description',
      content:
        'Portfolio of Ralph Laurence Sayo, a full-stack and mobile developer showcasing GraphiScan, an AI-assisted dysgraphia-screening capstone.',
    },
    { name: 'theme-color', content: '#0e1012' },

    // Open Graph — controls the preview card when this link is
    // shared on LinkedIn, Facebook, Slack, Discord, etc.
    { property: 'og:type', content: 'website' },
    {
      property: 'og:title',
      content: 'Ralph Laurence Sayo - Full-Stack Web & Mobile Developer',
    },
    {
      property: 'og:description',
      content:
        'Full-stack and mobile developer showcasing GraphiScan, an AI-assisted dysgraphia-screening capstone.',
    },
    {
      property: 'og:url',
      content: 'https://ralph-portfolio-tau.vercel.app',
    },

    { name: 'twitter:card', content: 'summary' },
    {
      name: 'twitter:title',
      content: 'Ralph Laurence Sayo - Full-Stack Web & Mobile Developer',
    },
    {
      name: 'twitter:description',
      content:
        'Full-stack and mobile developer showcasing the GraphiScan capstone project.',
    },
  ],
  noscript: [{ innerHTML: '<style>.theme-toggle { display:none }</style>' }],
  link: [
    { rel: 'icon', href: 'data:,' },
    { rel: 'preconnect', href: 'https://cdn.jsdelivr.net' },
    {
      rel: 'preload',
      href: '/fonts/space-grotesk-latin-variable.woff2',
      as: 'font',
      type: 'font/woff2',
      crossorigin: '',
    },
    {
      rel: 'canonical',
      href: 'https://ralph-portfolio-tau.vercel.app',
    },
  ],
})

// Use the system theme before hydration, then honor any saved preference.
const portraitMedia = computed(() => {
  if (!themeReady.value) return '(prefers-color-scheme: dark)'
  return colorMode.value === 'dark' ? 'all' : 'not all'
})
const portraitSizes = '(max-width: 400px) 62vw, (max-width: 720px) min(56vw, 300px), (max-width: 1000px) 32vw, min(34vw, 440px)'

const themeLabel = computed(() => {
  if (!themeReady.value) return 'Toggle color theme'

  return colorMode.value === 'dark'
    ? 'Switch to light theme'
    : 'Switch to dark theme'
})

async function toggleTheme() {
  if (themeTransitioning) return
  const nextTheme = colorMode.value === 'dark' ? 'light' : 'dark'
  const applyTheme = async () => {
    colorMode.preference = nextTheme
    await nextTick()
  }

  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await applyTheme()
    return
  }

  themeTransitioning = true
  try {
    const transition = document.startViewTransition(applyTheme)
    void transition.ready.catch(() => {})
    await transition.finished
  } finally {
    themeTransitioning = false
  }
}

/* ========================================
  PROJECT DATA
======================================== */

const project = {
  id: 'graphiscan',
  title: 'GraphiScan',
  metadata: 'Capstone project',
  subtitle: 'Screening dysgraphia through handwriting analysis.',
  description:
    'Lead programmer for a three-person capstone team developing CNN-based handwriting screening, student records, and evaluator access across web and mobile interfaces.',
  note:
    'Presented as a screening research project, not a clinical diagnosis tool.',
  stack: ['Python', 'Flask', 'Vue', 'Capacitor', 'TensorFlow', 'Keras', 'MySQL'],
  repository: 'https://github.com/Laurenceonly/Graphiscan',
  image: '/images/gscan1.webp',
  imageAlt: 'GraphiScan application screenshot',
}

const additionalProjects = [
  {
    id: 'odyssey',
    title: 'Odyssey',
    preview: {
      src: '/images/odyssey.webp',
      srcset: '/images/odyssey-640.webp 640w, /images/odyssey-960.webp 960w, /images/odyssey.webp 1672w',
      alt: 'Odyssey space exploration game showing its main menu and solar system',
      width: 1672,
      height: 842,
    },
    metadata: 'Space exploration game',
    subtitle: 'A solar system to explore.',
    description: 'A playable browser-based space exploration game with guided discovery and interactive field guides.',
    stack: ['JavaScript', 'Three.js', 'Vite'],
    repository: 'https://github.com/Laurenceonly/Odyssey-Space-Exploration-Game',
    liveUrl: 'https://odyssey-explorer-psi.vercel.app/',
  },
]

const projects = [
  {
    ...project,
    liveUrl: 'https://graphiscan.vercel.app/',
    preview: {
      src: project.image,
      srcset: '/images/gscan1-640.webp 640w, /images/gscan1-960.webp 960w, /images/gscan1.webp 1672w',
      alt: project.imageAlt,
      width: 1672,
      height: 940,
    },
  },
  ...additionalProjects.map(item => ({ ...item, note: undefined })),
]

let pointerQuery: MediaQueryList | undefined

function movePreview(event: PointerEvent) {
  if (!pointerQuery?.matches || event.pointerType === 'touch') return

  const element = event.currentTarget as HTMLElement
  const rect = element.getBoundingClientRect()

  if (!rect.width || !rect.height) return

  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height

  element.style.setProperty('--pointer-x', `${x * 100}%`)
  element.style.setProperty('--pointer-y', `${y * 100}%`)
  element.style.setProperty('--rotate-x', `${(0.5 - y) * 5}deg`)
  element.style.setProperty('--rotate-y', `${(x - 0.5) * 7}deg`)
}

function resetPreview(event: PointerEvent) {
  const element = event.currentTarget as HTMLElement

  element.style.setProperty('--pointer-x', '50%')
  element.style.setProperty('--pointer-y', '50%')
  element.style.setProperty('--rotate-x', '0deg')
  element.style.setProperty('--rotate-y', '0deg')
}

/* ========================================
  IMAGE FALLBACKS
======================================== */

const failedImages = ref<Record<string, boolean>>({})

function imageFailed(src: string) {
  failedImages.value[src] = true
}

onMounted(() => {
  themeReady.value = true
  pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  // An SSR image can fail before hydration attaches its error listener.
  for (const item of projects) {
    if (!item.preview) continue
    const image = siteRoot.value?.querySelector<HTMLImageElement>(`#${item.id} .project-image`)
    if (image?.complete && image.naturalWidth === 0) imageFailed(item.preview.src)
  }
})
</script>

<template>
  <div ref="siteRoot" class="site-shell">

    <a class="skip-link" href="#main">
      Skip to content
    </a>

    <div class="reading-progress" aria-hidden="true"></div>
    <header class="site-header">
      <a
        class="wordmark"
        href="#home"
        aria-label="rl. — Ralph Laurence home"
      >
        rl<span>.</span>
      </a>

      <nav class="main-nav" aria-label="Main navigation">
        <a href="#work">Work</a>
        <a href="#skills">Skills</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
      </nav>

      <button
        class="theme-toggle"
        type="button"
        role="switch"
        :aria-checked="colorMode.value === 'dark'"
        :aria-label="themeLabel"
        :title="themeLabel"
        @click="toggleTheme"
      >
        <span class="theme-toggle-thumb">
          <svg
            class="sun-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />

            <path
              d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
            />
          </svg>

          <svg
            class="moon-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M20.9 13.1A9 9 0 0 1 10.9 3a9 9 0 1 0 10 10.1Z"
            />
          </svg>
        </span>
      </button>
    </header>

    <main id="main" tabindex="-1">
      <!-- ==================================
          HERO
      =================================== -->

      <section
        id="home"
        class="hero page-width"
        aria-labelledby="hero-title"
      >
        <div class="hero-orbit" aria-hidden="true"></div>

        <picture class="hero-portrait-wrap" aria-hidden="true">
          <source
            :media="portraitMedia"
            srcset="/images/ralph2-480.webp 480w, /images/ralph2-768.webp 768w, /images/ralph2.webp 1000w"
            :sizes="portraitSizes"
          />
          <img
            class="hero-portrait"
            src="/images/ralph1.webp"
            srcset="/images/ralph1-480.webp 480w, /images/ralph1-768.webp 768w, /images/ralph1.webp 1000w"
            :sizes="portraitSizes"
            alt=""
            width="1000"
            height="1167"
            fetchpriority="high"
            decoding="async"
          />
        </picture>

        <div class="hero-heading">
          <p class="eyebrow hero-eyebrow">
            <span class="status-dot" aria-hidden="true"></span>
            Full-Stack Web &amp; Mobile Developer
          </p>
          <h1 id="hero-title" class="hero-title" aria-label="Ralph Laurence Sayo">
            <span class="hero-line" aria-hidden="true">RALPH</span>
            <span class="hero-line second-line" aria-hidden="true">LAURENCE<span class="accent">.</span></span>
          </h1>
        </div>

        <div class="hero-bottom">
          <div class="hero-lede">
            <p class="hero-statement">
              Curious by nature.<br />
              <span>Building with purpose.</span>
            </p>
          </div>

          <div class="hero-intro">
            <p>I'm Ralph Laurence Sayo, a BS Information Technology student at Davao del Norte State College.</p>
            <div class="hero-actions">
              <a class="text-link" href="#work">
                Explore my work
              </a>
              <a class="text-link" href="#contact">
                Get in touch
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================================
          FEATURED PROJECT
      =================================== -->

      <section
        id="work"
        class="work-section page-width"
        aria-labelledby="work-title"
      >
        <div class="section-heading">
          <p class="eyebrow">01 / Selected work</p>
          <div class="section-heading-bottom">
            <h2 id="work-title">
              Selected<br /><span class="muted">projects.</span>
            </h2>

            <p>
              Work spanning handwriting screening and interactive 3D exploration.
            </p>
          </div>
        </div>

        <article
          v-for="(item, index) in projects" :id="item.id" :key="item.id"
          class="project-row" :class="{ 'additional-project': index > 0 }"
          :aria-labelledby="item.id + '-title'"
        >
          <div class="project-info">
            <p class="project-meta eyebrow">{{ item.metadata }}</p>
            <div class="project-heading">
              <h3 :id="item.id + '-title'">{{ item.title }}</h3>
              <p class="project-subtitle">{{ item.subtitle }}</p>
            </div>
            <div class="project-copy">
              <p class="project-description">{{ item.description }}</p>
              <ul class="tech-list skill-tokens" :aria-label="item.title + ' technologies'">
                <li v-for="tech in item.stack" :key="tech">
                  <img v-if="techIconUrl(tech)" class="token-icon" :src="techIconUrl(tech)!" alt="" loading="lazy" decoding="async" />
                  {{ tech }}
                </li>
              </ul>
              <p v-if="item.note" class="project-note">{{ item.note }}</p>
              <div class="hero-actions">
                <a class="text-link" :href="item.liveUrl" target="_blank" rel="noopener noreferrer">
                  {{ item.id === 'odyssey' ? 'Play Odyssey' : 'Visit site' }} <span aria-hidden="true">↗</span>
                </a>
                <a class="text-link" :href="item.repository" target="_blank" rel="noopener noreferrer">
                  View GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
          <div class="project-stage" @pointermove="movePreview" @pointerleave="resetPreview">
            <div class="stage-grid" aria-hidden="true"></div>
            <div class="stage-halo" aria-hidden="true"></div>
            <div class="project-image-wrap">
              <img v-if="!failedImages[item.preview.src]" class="project-image"
                :src="item.preview.src" :srcset="item.preview.srcset"
                sizes="(max-width: 900px) 86vw, 784px" :alt="item.preview.alt"
                :width="item.preview.width" :height="item.preview.height"
                loading="lazy" decoding="async" @error="imageFailed(item.preview.src)" />
              <p v-else class="image-placeholder">Screenshot unavailable</p>
            </div>
          </div>
        </article>
      </section>

      <PortfolioDetails :hydrate-on-visible="{ rootMargin: '200px' }" />
    </main>

    <!-- ==================================
        FOOTER
    =================================== -->

    <footer class="site-footer page-width">
      <span>
        © {{ currentYear }} Ralph Laurence Sayo
      </span>

      <div class="footer-links">
        <a href="#home">
          Back to top
          <span aria-hidden="true">&nbsp;↑</span>
        </a>
      </div>
    </footer>
  </div>
</template>
