import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export const useFadeIn = (options = {}) => {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        ...options,
      }
    )
  }, [])

  return ref
}

export const useStaggerChildren = (options = {}) => {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current.children,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.1,
        ease: 'power2.out',
        ...options,
      }
    )
  }, [])

  return ref
}

export const useSlideIn = (direction = 'up', options = {}) => {
  const ref = useRef(null)

  const fromProps = direction === 'up' ? { y: 30 } : direction === 'down' ? { y: -30 } : { x: -30 }

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current,
      { opacity: 0, ...fromProps },
      {
        opacity: 1,
        y: 0,
        x: 0,
        duration: 0.6,
        ease: 'power2.out',
        ...options,
      }
    )
  }, [])

  return ref
}
