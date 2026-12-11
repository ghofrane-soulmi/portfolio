<script setup lang="ts">
/*
 * Custom cursor: a rose dot that follows the mouse closely and a lavender ring that
 * trails behind it in slow motion. Over links and buttons the ring grows and glows.
 * Mouse only (no touch), never with reduced motion. Text fields keep the text cursor.
 */
const enabled = ref(false)
const dot = ref<HTMLElement | null>(null)
const ring = ref<HTMLElement | null>(null)

const INTERACTIVE = 'a, button, [role="button"], summary, label, select, input[type="checkbox"]'

let frame = 0
const target = { x: -100, y: -100 }
const dotPos = { x: -100, y: -100 }
const ringPos = { x: -100, y: -100 }

function loop() {
  // Dot: quick follow. Ring: slow, smooth follow (the "slow motion" trail).
  dotPos.x += (target.x - dotPos.x) * 0.45
  dotPos.y += (target.y - dotPos.y) * 0.45
  ringPos.x += (target.x - ringPos.x) * 0.12
  ringPos.y += (target.y - ringPos.y) * 0.12
  if (dot.value) dot.value.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`
  if (ring.value) ring.value.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`
  const settled =
    Math.abs(target.x - ringPos.x) < 0.1 &&
    Math.abs(target.y - ringPos.y) < 0.1 &&
    Math.abs(target.x - dotPos.x) < 0.1
  frame = settled ? 0 : requestAnimationFrame(loop)
}

function onMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return
  target.x = e.clientX
  target.y = e.clientY
  document.documentElement.classList.add('cursor-visible')
  const el = e.target instanceof Element ? e.target : null
  document.documentElement.classList.toggle('cursor-hover', Boolean(el?.closest(INTERACTIVE)))
  if (!frame) frame = requestAnimationFrame(loop)
}
function onLeave() {
  document.documentElement.classList.remove('cursor-visible', 'cursor-hover')
}
function onDown() {
  document.documentElement.classList.add('cursor-press')
}
function onUp() {
  document.documentElement.classList.remove('cursor-press')
}

onMounted(() => {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!fine || reduced) return
  enabled.value = true
  document.documentElement.classList.add('has-custom-cursor')
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onDown)
  window.removeEventListener('pointerup', onUp)
  document.documentElement.removeEventListener('pointerleave', onLeave)
  document.documentElement.classList.remove(
    'has-custom-cursor',
    'cursor-visible',
    'cursor-hover',
    'cursor-press',
  )
})
</script>

<template>
  <div v-if="enabled" aria-hidden="true">
    <div ref="ring" class="cursor-ring" />
    <div ref="dot" class="cursor-dot" />
  </div>
</template>

<style>
/* Global: driven by classes on <html>. */
html.has-custom-cursor,
html.has-custom-cursor * {
  cursor: none;
}
html.has-custom-cursor input:not([type='checkbox']):not([type='radio']),
html.has-custom-cursor textarea,
html.has-custom-cursor [contenteditable='true'] {
  cursor: text;
}

.cursor-dot,
.cursor-ring {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 200;
  pointer-events: none;
  border-radius: 9999px;
  opacity: 0;
  transition: opacity 0.3s ease;
}
html.cursor-visible .cursor-dot,
html.cursor-visible .cursor-ring {
  opacity: 1;
}

.cursor-dot {
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  background: var(--c-accent);
  box-shadow: 0 0 10px color-mix(in srgb, var(--c-accent) 70%, transparent);
}
.cursor-ring {
  width: 36px;
  height: 36px;
  margin: -18px 0 0 -18px;
  border: 1.5px solid color-mix(in srgb, var(--c-accent-2) 80%, transparent);
  box-shadow: 0 0 18px -4px color-mix(in srgb, var(--c-accent-2) 70%, transparent);
  transition:
    opacity 0.3s ease,
    width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    height 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    margin 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
    background-color 0.35s ease,
    border-color 0.35s ease;
}
/* Over links and buttons: the ring grows and fills with a soft glow. */
html.cursor-hover .cursor-ring {
  width: 60px;
  height: 60px;
  margin: -30px 0 0 -30px;
  border-color: color-mix(in srgb, var(--c-accent) 70%, transparent);
  background-color: color-mix(in srgb, var(--c-accent) 14%, transparent);
}
html.cursor-hover .cursor-dot {
  opacity: 0;
}
html.cursor-press .cursor-ring {
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
}
</style>
