<script setup lang="ts">
import { techIconUrl, techInitials } from '../techIcons'
import { onMounted, reactive, ref } from 'vue'

const skillGroups = [
  {
    title: 'Web development',
    description: 'Interfaces, application logic, and databases.',
    skills: [
      'HTML',
      'CSS',
      'JavaScript',
      'TypeScript',
      'Bootstrap',
      'Tailwind CSS',
      'Three.js',
      'GSAP',
      'Vite',
      'Vue',
      'Nuxt',
      'React',
      'Next.js',
      'PHP',
      'Laravel',
      'Node.js',
      'MySQL',
      'PostgreSQL',
      'MongoDB',
      'Supabase',
    ],
  },
  {
    title: 'Mobile & AI',
    description: 'Mobile experiences and image-analysis experiments.',
    skills: [
      'Flutter',
      'React Native',
      'Capacitor',
      'Dart',
      'Firebase',
      'Python',
      'Flask',
      'PyTorch',
      'Keras',
      'OpenCV',
      'TensorFlow',
    ],
  },
  {
    title: 'Foundations & tools',
    description: 'The tools behind the development process.',
    skills: [
      'Java',
      'Git',
      'GitHub',
      'VS Code',
      'Docker',
      'Postman',
      'Figma',
      'Vercel',
      'Cisco Networking',
    ],
  },
]

const selectedSkill = ref(0)
const skillRail = ref<HTMLElement | null>(null)

function syncSkillRail() {
  const rail = skillRail.value
  if (!rail) return
  const travel = rail.scrollWidth - rail.clientWidth
  if (travel > 0) {
    const ratio = Math.max(0, Math.min(1, rail.scrollLeft / travel))
    selectedSkill.value = Math.round(ratio * (skillGroups.length - 1))
  }
}

function goToSkill(index: number) {
  const rail = skillRail.value
  if (!rail) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.scrollTo({
    left: (rail.scrollWidth - rail.clientWidth) * index / Math.max(1, skillGroups.length - 1),
    behavior: reducedMotion ? 'instant' : 'smooth',
  })
}

const experienceTitles = ['Technical Staff', 'BS Information Technology'] as const
const experienceRail = ref<HTMLElement | null>(null)
const selectedExperience = ref(0)

function syncExperienceRail() {
  const rail = experienceRail.value
  if (!rail) return
  const travel = rail.scrollWidth - rail.clientWidth
  if (travel > 0) selectedExperience.value = rail.scrollLeft >= travel / 2 ? 1 : 0
}

function goToExperience(index: number) {
  const rail = experienceRail.value
  if (!rail) return
  rail.scrollTo({
    left: index === 0 ? 0 : rail.scrollWidth - rail.clientWidth,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}

const certifications = [
  {
    title: 'CCNA: Introduction to Networks',
    issuer: 'Davao del Norte State College · Cisco Networking Academy',
    date: 'May 2025',
  },
  {
    title: 'CCNA: Switching, Routing, and Wireless Essentials',
    issuer: 'Davao del Norte State College · Cisco Networking Academy',
    date: 'Dec 2025',
  },
]

/* ========================================
  TECH STACK ICONS
======================================== */

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xnpqwgor'

const contactForm = reactive({
  name: '',
  email: '',
  message: '',
})

type FormStatus = 'idle' | 'sending' | 'success' | 'error'

const formStatus = ref<FormStatus>('idle')
const formErrorMessage = ref('')

function growContactMessage(event: Event) {
  const field = event.currentTarget
  if (!(field instanceof HTMLTextAreaElement)) return
  if (field.scrollHeight <= field.clientHeight) return

  const borderHeight = field.offsetHeight - field.clientHeight
  field.style.height = `${field.scrollHeight + borderHeight}px`
}

async function submitContactForm() {
  if (formStatus.value === 'sending') return

  formStatus.value = 'sending'
  formErrorMessage.value = ''

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: contactForm.name,
        email: contactForm.email,
        message: contactForm.message,
      }),
    })

    if (response.ok) {
      formStatus.value = 'success'
      contactForm.name = ''
      contactForm.email = ''
      contactForm.message = ''
      return
    }

    const data = await response.json().catch(() => null)

    formErrorMessage.value =
      data?.errors?.[0]?.message ??
      'Something went wrong sending that — try again, or email me directly.'
    formStatus.value = 'error'
  } catch (error) {
    console.warn('Contact form submission failed.', error)
    formErrorMessage.value =
      'Could not reach the server — check your connection and try again.'
    formStatus.value = 'error'
  }
}


onMounted(() => {
})

</script>

<template>
<!-- ==================================
          SKILLS & CERTIFICATIONS
      =================================== -->

      <section
        id="skills"
        class="skills-section page-width"
        aria-labelledby="skills-title"
      >
        <div class="section-heading">
          <p class="eyebrow">02 / Skills &amp; certifications</p>
          <div class="skill-explorer">
            <div class="skill-column skill-column-left">
              <h2 id="skills-title">What I bring<br /><span class="muted">to the table.</span></h2>
              <div class="skill-menu">
                <p class="eyebrow muted">
                  MY TOOLKIT
                </p>

                <button
                  v-for="(group, index) in skillGroups"
                  :key="group.title"
                  type="button"
                  class="skill-option"
                  :class="{ 'is-active': selectedSkill === index }"
                  :aria-pressed="selectedSkill === index"
                  aria-controls="skill-panel"
                  @click="selectedSkill = index"
                >
                  <span class="mono">
                    {{ String(index + 1).padStart(2, '0') }}
                  </span>

                  <span>
                    {{ group.title }}
                  </span>
                </button>
              </div>
            </div>
            <div class="skill-column skill-column-right">
              <p class="skill-intro">Core toolkit across web, mobile, and AI — backed by certifications along the way.</p>
              <div
                id="skill-panel"
                ref="skillRail"
                class="skill-panel"
                @scroll.passive="syncSkillRail"
                role="region"
                aria-live="polite"
                :aria-label="skillGroups[selectedSkill]?.title"
              >
                  <div
                    v-for="(group, groupIndex) in skillGroups"
                    :key="group.title"
                    class="skill-panel-content"
                    :class="{ 'is-active': selectedSkill === groupIndex }"
                    :aria-hidden="selectedSkill !== groupIndex"
                    :inert="selectedSkill !== groupIndex"
                  >
                    <span
                      class="skill-watermark"
                      aria-hidden="true"
                    >
                      {{ String(groupIndex + 1).padStart(2, '0') }}
                    </span>

                    <p class="eyebrow">Capabilities / Toolkit</p>

                    <h3>
                      {{ group.title }}
                    </h3>

                    <p class="skill-description">
                      {{ group.description }}
                    </p>

                    <ul
                      class="skill-tokens"
                      :aria-label="group.title"
                    >
                      <li
                        v-for="(skill, index) in group.skills"
                        :key="skill"
                        :style="{ '--token-index': index }"
                      >
                        <img v-if="techIconUrl(skill)" class="token-icon" :src="techIconUrl(skill)!" alt="" loading="lazy" decoding="async" />
                        <span v-else class="token-icon token-icon-initial" aria-hidden="true">
                          {{ techInitials(skill) }}
                        </span>

                        {{ skill }}
                      </li>
                    </ul>
                  </div>
              </div>
              <div class="project-switcher skill-switcher" role="group" aria-label="Switch toolkit category">
                <button
                  v-for="(group, index) in skillGroups"
                  :key="group.title"
                  type="button"
                  aria-controls="skill-panel"
                  :aria-label="'Show ' + group.title"
                  :aria-current="selectedSkill === index ? 'true' : undefined"
                  @click="goToSkill(index)"
                >
                  <span aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Certifications -->

        <div class="credentials">
          <p class="eyebrow muted">
            CERTIFICATIONS
          </p>

          <ul class="credential-list">
            <li
              v-for="cert in certifications"
              :key="cert.title"
              class="credential-item"
            >
              <img class="token-icon credential-icon" :src="techIconUrl('Cisco Networking')!" alt="" loading="lazy" decoding="async" />

              <div class="credential-text">
                <p class="credential-title">
                  {{ cert.title }}
                </p>

                <p class="credential-meta mono muted">
                  {{ cert.issuer }} · {{ cert.date }}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <!-- Experience & education -->

      <section
        id="experience"
        class="experience-section page-width"
        aria-labelledby="experience-title"
      >
        <div class="section-heading">
          <p class="eyebrow">03 / Background</p>
          <div class="section-heading-bottom">
            <h2 id="experience-title">
              Experience<br /><span class="muted">&amp; education.</span>
            </h2>
            <p>Technical operations experience alongside my Information Technology degree.</p>
          </div>
        </div>

        <div
          id="experience-rail"
          ref="experienceRail"
          class="experience-rail"
          @scroll.passive="syncExperienceRail"
        >
          <article class="background-row" aria-labelledby="role-title">
            <div class="background-meta mono muted">
              <p>September 2026–Present</p>
              <p>Remote</p>
            </div>
            <div class="background-content">
              <h3 id="role-title">Technical Staff</h3>
              <p class="background-subtitle">Cruisechef International Academy</p>
              <div class="background-description">
                <p>Support the academy's admin dashboard, reservations, automated email workflows, and account troubleshooting for staff and trainees, with 200+ reservations on record.</p>
                <p>Maintain social media channels and the content calendar, and contribute to planning an in-house trainee account management application.</p>
              </div>
            </div>
          </article>

          <article class="background-row" aria-labelledby="education-title">
            <div class="background-meta mono muted">
              <p>Expected June 2027</p>
              <p>Fourth year</p>
            </div>
            <div class="background-content">
              <h3 id="education-title">BS Information Technology</h3>
              <p class="background-subtitle">Davao del Norte State College</p>
              <p class="background-description">Panabo City, Philippines</p>
            </div>
          </article>
        </div>
        <div class="project-switcher" role="group" aria-label="Switch experience or education entry">
          <button
            v-for="(title, index) in experienceTitles"
            :key="title"
            type="button"
            aria-controls="experience-rail"
            :aria-label="'Show ' + title"
            :aria-current="selectedExperience === index ? 'true' : undefined"
            @click="goToExperience(index)"
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </section>

      <!-- ==================================
          CONTACT
      =================================== -->

      <section class="github-section page-width" aria-labelledby="github-title">
        <p class="eyebrow">04 / Contributions</p>
        <div class="github-panel">
          <div class="section-heading-bottom">
            <h2 id="github-title">
              GitHub <span class="muted">activity.</span>
            </h2>
          </div>
          <ContributionCalendar />
          <a class="text-link" href="https://github.com/Laurenceonly" target="_blank" rel="noopener noreferrer">View GitHub profile</a>
        </div>
      </section>

      <section
        id="contact"
        class="contact-section page-width"
        aria-labelledby="contact-title"
      >
        <div>
          <p class="eyebrow">05 / Contact</p>
          <h2 id="contact-title">
            Let's <span class="muted">connect.</span>
          </h2>

          <div class="contact-columns">
            <form
              class="contact-form"
              :action="FORMSPREE_ENDPOINT"
              method="post"
              @submit.prevent="submitContactForm"
            >
              <p class="mono muted contact-form-label">
                Tell me what you have in mind.
              </p>

              <div class="form-field">
                <label class="form-label mono" for="contact-name">
                  Name
                </label>

                <input
                  id="contact-name"
                  v-model="contactForm.name"
                  class="form-input"
                  type="text"
                  name="name"
                  autocomplete="name"
                  required
                />
              </div>

              <div class="form-field">
                <label class="form-label mono" for="contact-email">
                  Email
                </label>

                <input
                  id="contact-email"
                  v-model="contactForm.email"
                  class="form-input"
                  type="email"
                  name="email"
                  autocomplete="email"
                  required
                />
              </div>

              <div class="form-field">
                <label class="form-label mono" for="contact-message">
                  Message
                </label>

                <textarea
                  id="contact-message"
                  v-model="contactForm.message"
                  class="form-input form-textarea"
                  name="message"
                  rows="1"
                  @input="growContactMessage"
                  required
                ></textarea>
              </div>

              <div class="form-actions">
                <button
                  type="submit"
                  class="form-submit"
                  :disabled="formStatus === 'sending'"
                >
                  {{ formStatus === 'sending' ? 'Sending…' : 'Send message' }}
                </button>

                <p
                  v-if="formStatus === 'success'"
                  class="form-status is-success"
                  role="status"
                >
                  Message sent — I'll get back to you soon.
                </p>

                <p
                  v-else-if="formStatus === 'error'"
                  class="form-status is-error"
                  role="alert"
                >
                  {{ formErrorMessage }}
                </p>
              </div>
            </form>

            <div class="contact-bottom">
              <div class="social-links-group">
                <div class="social-links-row">
                  <a aria-label="GitHub" href="https://github.com/Laurenceonly" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.2.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.2 1.2a11 11 0 0 1 6 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.7.2 2.9.1 3.2.7.8 1.2 1.8 1.2 3.1 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.2c0 .4.2.7.8.6A11.7 11.7 0 0 0 12 .6Z"/>
                    </svg>
                  </a>
                  <a aria-label="Facebook" href="https://www.facebook.com/ralphsayo26/" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M24 12a12 12 0 1 0-13.9 11.85v-8.4H7V12h3.1V9.36c0-3 1.8-4.66 4.54-4.66 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.94.92-1.94 1.87V12h3.3l-.53 3.45h-2.77v8.4A12 12 0 0 0 24 12Z"/>
                    </svg>
                  </a>
                  <a aria-label="Instagram" href="https://www.instagram.com/saintlaurenz26/" target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="6"/>
                      <circle cx="12" cy="12" r="4.6"/>
                      <circle cx="18" cy="6" r="1.3" fill="currentColor" stroke="none"/>
                    </svg>
                  </a>
                </div>
              </div>

              <p>
                For development projects, collaborations, or a conversation
                about building something together, feel free to reach out.
              </p>
            </div>
          </div>
        </div>
      </section>
</template>
