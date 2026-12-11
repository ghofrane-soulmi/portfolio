<script setup lang="ts">
import type { IconName } from '~/utils/icons'

const { data: profile } = await useProfile()

const TECH = ['Laravel', 'Vue.js 3', 'TypeScript', 'MySQL', 'REST APIs', 'WebSockets']

// 3D globe: capable desktops only, started once the page is idle (see useHero3d).
// Everyone else keeps the static CSS globe, which the 3D one is drawn over.
const show3d = useHero3d()
const sceneReady = ref(false)
const globeAnchor = ref<HTMLElement | null>(null)

const socials = computed(() => {
  const links = profile.value?.links
  if (!links) return []
  return [
    { key: 'github', icon: 'github' as IconName, href: filled(links.github), label: 'GitHub' },
    {
      key: 'linkedin',
      icon: 'linkedin' as IconName,
      href: filled(links.linkedin),
      label: 'LinkedIn',
    },
    { key: 'email', icon: 'mail' as IconName, href: `mailto:${links.email}`, label: 'Email' },
  ].filter((s) => s.href)
})
</script>

<template>
  <!-- Always-dark "night sky" hero, in both themes. -->
  <section
    v-if="profile"
    aria-labelledby="hero-title"
    class="hero-night relative isolate overflow-hidden"
  >
    <!-- Decorative background: stars, soft glows, then the 3D canvas on top of them. -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
      <div class="hero-stars absolute inset-0" />
      <div class="glow glow-rose absolute -top-64 -left-64 size-[52rem]" />
      <div class="glow glow-lavender absolute top-0 -right-40 size-[56rem]" />
      <div
        v-if="show3d"
        class="absolute inset-0 transition-opacity duration-1000"
        :class="sceneReady ? 'opacity-100' : 'opacity-0'"
      >
        <LazyHeroScene :anchor="globeAnchor" @ready="sceneReady = true" />
      </div>
    </div>

    <!-- Small screens: the static globe sits behind the text, faded. -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -top-16 -right-40 -z-10 w-[26rem] opacity-40 sm:-right-24 sm:w-[32rem] lg:hidden"
    >
      <div class="css-globe" />
    </div>

    <div
      class="mx-auto grid min-h-[min(calc(100dvh-4rem),54rem)] max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8"
    >
      <div class="flex flex-col items-center text-center lg:items-start lg:text-left">
        <p
          class="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-sm font-medium"
        >
          <span class="inline-flex items-center gap-1.5 text-accent">
            <AppIcon name="map-pin" :size="15" />
            {{ profile.location }}
          </span>
          <span aria-hidden="true" class="h-4 w-px bg-border" />
          <span class="inline-flex items-center gap-2 text-muted">
            <span class="relative flex size-2" aria-hidden="true">
              <span
                class="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60"
              />
              <span class="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {{ $t('hero.available') }}
          </span>
        </p>

        <h1
          id="hero-title"
          class="font-display mt-8 text-5xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-7xl xl:text-[5.25rem]"
        >
          <span class="text-text">{{ $t('hero.iam') }}</span>
          {{ ' ' }}
          <span class="text-gradient-hero">{{ profile.name }}</span>
        </h1>

        <p class="font-display mt-6 text-xl font-semibold text-accent sm:text-3xl">
          {{ $t('hero.tagline') }}
        </p>

        <p class="mt-6 max-w-xl text-base leading-relaxed text-muted text-pretty sm:text-lg">
          {{ $t('hero.intro') }}
        </p>

        <div class="mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
          <AppButton to="/#projects" icon="arrow-right">{{ $t('hero.viewProjects') }}</AppButton>
          <AppButton to="/#contact" variant="secondary">{{ $t('hero.contactMe') }}</AppButton>
          <AppButton :href="profile.cvUrl" download variant="ghost" icon="download">
            {{ $t('hero.downloadCv') }}
          </AppButton>
        </div>

        <ul
          class="mt-10 flex flex-wrap justify-center gap-2 lg:justify-start"
          :aria-label="$t('skills.title')"
        >
          <li
            v-for="tech in TECH"
            :key="tech"
            class="rounded-full border border-border bg-surface/80 px-3.5 py-1.5 text-xs font-semibold text-text"
          >
            {{ tech }}
          </li>
        </ul>

        <ul
          v-if="socials.length"
          class="mt-8 flex justify-center gap-3 lg:justify-start"
          :aria-label="$t('hero.social')"
        >
          <li v-for="s in socials" :key="s.key">
            <a
              :href="s.href"
              :target="s.key === 'email' ? undefined : '_blank'"
              :rel="s.key === 'email' ? undefined : 'noopener noreferrer'"
              :aria-label="s.label"
              :title="s.label"
              class="inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface text-muted transition-[color,border-color,transform] hover:-translate-y-0.5 hover:border-accent hover:text-accent"
            >
              <AppIcon :name="s.icon" :size="20" />
            </a>
          </li>
        </ul>
      </div>

      <!-- Large screens: the static globe; the 3D globe is drawn exactly over it. -->
      <div aria-hidden="true" class="relative hidden lg:block">
        <div ref="globeAnchor" class="relative mx-auto w-full max-w-[30rem]">
          <div
            class="css-globe transition-opacity duration-700"
            :class="{ 'opacity-0': sceneReady }"
          />
        </div>
      </div>
    </div>

    <NuxtLink
      to="/#about"
      class="absolute bottom-6 left-1/2 z-10 inline-flex -translate-x-1/2 flex-col items-center gap-1 text-xs text-muted hover:text-accent"
      :aria-label="$t('hero.scroll')"
    >
      <span
        class="bounce-down inline-flex size-9 items-center justify-center rounded-full border border-border"
      >
        <AppIcon name="arrow-right" :size="16" class="rotate-90" />
      </span>
    </NuxtLink>
  </section>
</template>

<style scoped>
/*
 * Night-sky palette for the hero only: the dark theme's tokens, so every child
 * (badges, buttons, text) adapts automatically, whatever the site theme is.
 */
.hero-night {
  --c-bg: #140b1a;
  --c-surface: #23162b;
  --c-surface-2: #2d1d37;
  --c-border: #46294f;
  --c-text: #fbeaf3;
  --c-muted: #c9aebf;
  --c-accent: #f472b6;
  --c-accent-strong: #f9a8d4;
  --c-accent-soft: #3d1730;
  --c-on-accent: #2a0a1c;
  --c-accent-2: #c4b5fd;
  --c-grad-end: #c4b5fd;
  color-scheme: dark;
  color: var(--c-text);
  background: var(--c-bg);
}
/* Soft fade into the page background below the hero. */
.hero-night::after {
  content: '';
  position: absolute;
  inset: auto 0 0 0;
  height: 4rem;
  background: linear-gradient(to bottom, transparent, var(--page-bg));
  pointer-events: none;
  z-index: -1;
}

.glow {
  border-radius: 9999px;
}
.glow-rose {
  background: radial-gradient(closest-side, rgb(236 72 153 / 0.16), transparent);
}
.glow-lavender {
  background: radial-gradient(closest-side, rgb(167 139 250 / 0.2), transparent);
}

/* Static star field: a few repeated dot layers, no image. */
.hero-stars {
  background-image:
    radial-gradient(1px 1px at 12% 18%, rgb(251 234 243 / 0.7), transparent),
    radial-gradient(1px 1px at 28% 72%, rgb(196 181 253 / 0.6), transparent),
    radial-gradient(1.5px 1.5px at 46% 34%, rgb(244 114 182 / 0.6), transparent),
    radial-gradient(1px 1px at 64% 82%, rgb(251 234 243 / 0.5), transparent),
    radial-gradient(1.5px 1.5px at 78% 12%, rgb(196 181 253 / 0.7), transparent),
    radial-gradient(1px 1px at 92% 58%, rgb(244 114 182 / 0.5), transparent),
    radial-gradient(1px 1px at 6% 88%, rgb(196 181 253 / 0.5), transparent),
    radial-gradient(1px 1px at 56% 6%, rgb(251 234 243 / 0.6), transparent);
  background-size: 420px 380px;
  opacity: 0.8;
}

/*
 * Static globe (server-rendered fallback): a dark sphere with a dotted surface,
 * a lavender rim light, a halo and a tilted dotted orbit ring.
 */
.css-globe {
  position: relative;
  aspect-ratio: 1;
  width: 100%;
  border-radius: 9999px;
  background:
    radial-gradient(circle at 32% 28%, rgb(196 181 253 / 0.22), transparent 45%),
    radial-gradient(circle at 50% 50%, #241433 0%, #140a1c 70%);
  box-shadow:
    inset 0 0 0 1px rgb(216 180 254 / 0.35),
    inset -24px -32px 70px rgb(0 0 0 / 0.55),
    inset 14px 10px 50px rgb(196 181 253 / 0.25),
    0 0 50px 6px rgb(167 139 250 / 0.35),
    0 0 140px 30px rgb(236 72 153 / 0.12);
}
.css-globe::before {
  /* dotted surface */
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image: radial-gradient(rgb(216 180 254 / 0.55) 1px, transparent 1.6px);
  background-size: 11px 11px;
  mask-image: radial-gradient(circle at 45% 40%, black 30%, transparent 72%);
}
.css-globe::after {
  /* tilted orbit ring */
  content: '';
  position: absolute;
  inset: -16%;
  border-radius: 9999px;
  border: 2px dotted rgb(196 181 253 / 0.5);
  transform: rotate(-18deg) scaleY(0.32);
}

.text-gradient-hero {
  background-image: linear-gradient(
    100deg,
    var(--c-accent) 0%,
    #ec4899 40%,
    var(--c-grad-end) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@keyframes bounce-down {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 6px;
  }
}
.bounce-down {
  animation: bounce-down 2s ease-in-out infinite;
}
</style>
