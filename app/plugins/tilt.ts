import type { Directive } from 'vue'

/**
 * v-tilt: the element tilts in 3D towards the mouse (up to MAX_DEG), with a soft light
 * glare following the cursor. Mouse only (no touch), never with reduced motion.
 * The element only rotates, it never moves, so links inside stay under the pointer;
 * keyboard focus resets it. Styles: `.tilt`, `.tilting`, `.tilt-glare` in main.css.
 */
const MAX_DEG = 6

interface TiltState {
  frame: number
  cleanup: () => void
}
const states = new WeakMap<HTMLElement, TiltState>()

const tilt: Directive<HTMLElement> = {
  mounted(el) {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canHover || reduced) return

    el.classList.add('tilt')
    const glare = document.createElement('span')
    glare.className = 'tilt-glare'
    glare.setAttribute('aria-hidden', 'true')
    el.appendChild(glare)

    const state: TiltState = { frame: 0, cleanup: () => {} }
    let px = 0.5
    let py = 0.5

    const apply = () => {
      state.frame = 0
      const rx = (0.5 - py) * 2 * MAX_DEG
      const ry = (px - 0.5) * 2 * MAX_DEG
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      el.classList.add('tilting')
      if (!state.frame) state.frame = requestAnimationFrame(apply)
    }
    const reset = () => {
      if (state.frame) cancelAnimationFrame(state.frame)
      state.frame = 0
      el.classList.remove('tilting')
      el.style.transform = ''
    }
    const onFocus = () => {
      if (el.matches(':focus-visible, :has(:focus-visible)')) reset()
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', reset)
    el.addEventListener('focusin', onFocus)
    state.cleanup = () => {
      reset()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', reset)
      el.removeEventListener('focusin', onFocus)
      glare.remove()
    }
    states.set(el, state)
  },
  unmounted(el) {
    states.get(el)?.cleanup()
    states.delete(el)
  },
  getSSRProps() {
    return {}
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('tilt', tilt)
})

declare module 'vue' {
  interface GlobalDirectives {
    vTilt: Directive<HTMLElement>
  }
}
