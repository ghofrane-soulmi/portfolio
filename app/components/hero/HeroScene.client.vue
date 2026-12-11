<script setup lang="ts">
/*
 * Client-only wrapper for the decorative 3D globe (app/three/heroScene.ts).
 * three.js is imported on demand, so it lives in its own chunk.
 * `anchor` is the element the globe is drawn over (the static CSS globe).
 */
import type { HeroSceneHandle } from '~/three/heroScene'

const props = defineProps<{ anchor: HTMLElement | null }>()
const emit = defineEmits<{ ready: [] }>()

const canvas = ref<HTMLCanvasElement | null>(null)
let handle: HeroSceneHandle | null = null
let unmounted = false

onMounted(async () => {
  const { createHeroScene } = await import('~/three/heroScene')
  if (unmounted || !canvas.value || !props.anchor) return
  try {
    handle = createHeroScene(canvas.value, props.anchor, () => emit('ready'))
  } catch {
    // WebGL failed: the static globe stays as it is.
  }
})

onBeforeUnmount(() => {
  unmounted = true
  handle?.dispose()
  handle = null
})
</script>

<template>
  <canvas ref="canvas" class="block h-full w-full" aria-hidden="true" tabindex="-1" />
</template>
