<script setup lang="ts">
import { techIconUrl } from './techIcons'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'

/* ========================================
  PAGE / THEME
======================================== */

const LazyPortfolioDetails = defineLazyHydrationComponent('visible', () => import('./components/PortfolioDetails.vue'))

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
      rel: 'canonical',
      href: 'https://ralph-portfolio-tau.vercel.app',
    },
  ],
})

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
    'I led development on a three-person capstone team building a mobile app for handwriting screening and a web dashboard for managing student records and evaluator access.',
  stack: ['React Native', 'Expo', 'Vue.js', 'Flask', 'Supabase', 'TensorFlow'],
  repository: 'https://github.com/Laurenceonly/Graphiscan',
  image: '/images/graphiscan-workflow.png',
  imageAlt: 'GraphiScan handwriting-screening dashboard and mobile app, alongside the submit, review, and follow-up steps',
}

const additionalProjects = [
  {
    id: 'odyssey',
    title: 'Odyssey',
    preview: {
      src: '/images/odyssey.webp?v=2',
      srcset: '/images/odyssey-640.webp?v=2 640w, /images/odyssey-960.webp?v=2 960w, /images/odyssey.webp?v=2 1899w',
      alt: 'Odyssey main menu beside a view of Earth from space',
      width: 1899,
      height: 987,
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
      srcset: undefined,
      alt: project.imageAlt,
      width: 1898,
      height: 959,
    },
  },
  ...additionalProjects,
]

const projectRail = ref<HTMLElement | null>(null)
const activeProjectIndex = ref(0)

function projectScrollTarget(rail: HTMLElement, card: HTMLElement) {
  const inset = (rail.clientWidth - card.offsetWidth) / 2
  const offset = card.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft - inset
  return Math.min(Math.max(offset, 0), rail.scrollWidth - rail.clientWidth)
}

function syncProjectRail() {
  const rail = projectRail.value
  if (!rail) return
  const travel = rail.scrollWidth - rail.clientWidth
  activeProjectIndex.value = travel > 0
    ? Math.round(Math.min(1, Math.max(0, rail.scrollLeft / travel)) * (projects.length - 1))
    : 0
}

function goToProject(index: number) {
  const rail = projectRail.value
  const card = rail?.querySelectorAll<HTMLElement>('.project-entry')[index]
  if (!rail || !card) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.scrollTo({ left: projectScrollTarget(rail, card), behavior: reducedMotion ? 'instant' : 'smooth' })
}

const previewDialog = ref<HTMLDialogElement | null>(null)
const selectedProject = ref<(typeof projects)[number] | null>(null)

async function openProject(item: (typeof projects)[number]) {
  selectedProject.value = item
  await nextTick()
  previewDialog.value?.showModal()
}

/* ========================================
  IMAGE FALLBACKS
======================================== */

const failedImages = ref<Record<string, boolean>>({})

function imageFailed(src: string) {
  failedImages.value[src] = true
}

let revealObserver: IntersectionObserver | undefined

function observeScrollReveals() {
  if (!siteRoot.value || !('IntersectionObserver' in window)) return
  const targets = siteRoot.value.querySelectorAll([
    '#work .section-heading', '.project-grid',
    '#skills > .section-heading > .eyebrow', '#skills-title', '.skill-menu', '.skill-panel', '.credential-item',
    '#experience .section-heading', '.background-row',
    '.github-section > .eyebrow', '.github-panel',
    '#contact .eyebrow', '#contact-title', '.contact-form', '.social-links-row',
  ].join(','))

  // Prepare the fade while the element is still offscreen. A little
  // overscan also starts the reveal before the first visible frame.
  revealObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.toggleAttribute('data-scroll-reveal-pending', !isIntersecting)
      if (isIntersecting) revealObserver?.unobserve(target)
    }
  }, { rootMargin: '24px 0px' })

  for (const target of targets) {
    target.setAttribute('data-scroll-reveal', '')
    revealObserver.observe(target)
  }
}

onBeforeUnmount(() => revealObserver?.disconnect())

onMounted(() => {
  themeReady.value = true
  observeScrollReveals()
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

        <div class="hero-portrait-wrap" aria-hidden="true"></div>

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
        <header class="section-heading">
          <p class="eyebrow">01 / Selected work</p>
          <h2 id="work-title">Featured <span class="muted">projects.</span></h2>
        </header>

        <div id="project-rail" ref="projectRail" class="project-grid" @scroll.passive="syncProjectRail">
          <article
            v-for="item in projects"
            :id="item.id"
            :key="item.id"
            class="project-entry"
            :aria-labelledby="item.id + '-title'"
          >
            <p class="project-meta mono muted">{{ item.metadata }}</p>
            <button
              class="project-preview"
              type="button"
              aria-haspopup="dialog"
              :aria-label="'View ' + item.title + ' details'"
              @click="openProject(item)"
            >
              <img
                v-if="!failedImages[item.preview.src]"
                class="project-image"
                :src="item.preview.src"
                :srcset="item.preview.srcset"
                sizes="(max-width: 720px) min(520px, calc(100vw - 60px)), min(46vw, 620px)"
                :alt="item.preview.alt"
                :width="item.preview.width"
                :height="item.preview.height"
                loading="lazy"
                decoding="async"
                @error="imageFailed(item.preview.src)"
              />
              <span v-else>View project details</span>
            </button>
            <div class="project-heading">
              <h3 :id="item.id + '-title'">{{ item.title }}</h3>
            </div>
            <p class="project-description">{{ item.subtitle }}</p>
            <ul class="tech-list" :aria-label="item.title + ' technologies'">
              <li v-for="tech in item.stack" :key="tech">
                <img v-if="techIconUrl(tech)" class="token-icon" :src="techIconUrl(tech)!" alt="" loading="lazy" decoding="async" />
                {{ tech }}
              </li>
            </ul>
            <div class="project-actions">
              <a class="text-link" :href="item.liveUrl" target="_blank" rel="noopener noreferrer">
                {{ item.id === 'odyssey' ? 'Play Odyssey' : 'Visit site' }}
              </a>
              <a class="text-link" :href="item.repository" target="_blank" rel="noopener noreferrer">
                View GitHub
              </a>
            </div>
          </article>
        </div>

        <div class="project-switcher" role="group" aria-label="Switch featured project">
          <button
            v-for="(item, index) in projects"
            :key="item.id"
            type="button"
            aria-controls="project-rail"
            :aria-label="'Show ' + item.title"
            :aria-current="activeProjectIndex === index ? 'true' : undefined"
            @click="goToProject(index)"
          >
            <span aria-hidden="true" />
          </button>
        </div>

        <dialog
          ref="previewDialog"
          class="project-dialog"
          aria-labelledby="preview-title"
          @click.self="previewDialog?.close()"
          @close="selectedProject = null"
        >
          <div v-if="selectedProject" class="project-detail">
            <header>
              <h3 id="preview-title">{{ selectedProject.title }}</h3>
              <button type="button" autofocus @click="previewDialog?.close()">Close</button>
            </header>
            <img
              v-if="!failedImages[selectedProject.preview.src]"
              :src="selectedProject.preview.src"
              :alt="selectedProject.preview.alt"
              :width="selectedProject.preview.width"
              :height="selectedProject.preview.height"
            />
            <p class="project-description">{{ selectedProject.description }}</p>
          </div>
        </dialog>
      </section>

      <LazyPortfolioDetails :hydrate-on-visible="{ rootMargin: '200px' }" />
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
        </a>
      </div>
    </footer>
  </div>
</template>
