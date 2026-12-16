import {onMounted, onUnmounted} from 'vue'

/**
 * Revela elementos con [data-reveal] cuando entran en el viewport.
 * Añade la clase .is-visible una sola vez por elemento.
 * Escanea también nodos añadidos dinámicamente (p. ej. tras cargar productos).
 * Respeta prefers-reduced-motion mostrando todo de inmediato.
 */
export function useReveal(root) {
  let observer = null
  let mutation = null

  onMounted(() => {
    if (!root.value) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.value.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'))
      return
    }

    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })

    const scan = () => {
      root.value?.querySelectorAll('[data-reveal]:not(.is-visible)').forEach(el => {
        if (!el.dataset.revealObserved) {
          el.dataset.revealObserved = '1'
          observer.observe(el)
        }
      })
    }

    scan()
    mutation = new MutationObserver(scan)
    mutation.observe(root.value, { childList: true, subtree: true })
  })

  onUnmounted(() => {
    observer?.disconnect()
    mutation?.disconnect()
  })
}