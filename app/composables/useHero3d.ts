/**
 * Decides whether this device should get the 3D hero, and when to start it.
 *
 * Returns a ref that turns true only on capable desktops with a real GPU, after the page
 * has loaded and the browser is idle. Everyone else keeps the static, server-rendered hero.
 *
 * `?3d=force` skips the device checks (for testing on machines without a GPU);
 * reduced motion is always respected.
 */
export function useHero3d() {
  const enabled = ref(false)

  onMounted(() => {
    if (!supports3d()) return
    const start = () => {
      const go = () => (enabled.value = true)
      if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 3000 })
      else setTimeout(go, 1500)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
  })

  return enabled
}

interface DeviceHints {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

// Software rasterizers (no GPU): rendering would freeze the page.
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|basic render|software|mesa offscreen/i

/**
 * The URL the visitor actually opened. During hydration Nuxt briefly shows the
 * prerendered URL (without the query string), so read the navigation entry instead.
 */
function openedUrl(): URL {
  const entry = performance.getEntriesByType('navigation')[0]
  return new URL(entry?.name || window.location.href)
}

function supports3d(): boolean {
  const matches = (query: string) => window.matchMedia(query).matches
  if (matches('(prefers-reduced-motion: reduce)')) return false

  if (openedUrl().searchParams.get('3d') === 'force') return true

  // Below 1280px the headline fills the width, so there is no room beside it for shapes.
  if (!matches('(min-width: 1280px)')) return false

  const nav = navigator as Navigator & DeviceHints
  if (nav.connection?.saveData) return false
  if ((nav.hardwareConcurrency ?? 8) < 4) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false

  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(
      info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    )
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    if (SOFTWARE_RENDERER.test(renderer)) return false
  } catch {
    return false
  }
  return true
}
