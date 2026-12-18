import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { usePortfolioMotion } from './MotionContext'

export const heroScenes = [
  {
    title: "Hi, I'm Amey",
    cta: 'Meet the developer',
    href: '/about',
  },
  {
    title: 'Ideas into images',
    cta: 'Explore IMG Creator',
    href: '/projects/6',
  },
  {
    title: 'Make it connect',
    cta: 'Explore GRID-X',
    href: '/projects/8',
  },
  {
    title: 'Find the signal',
    cta: 'Explore News Platform',
    href: '/projects/7',
  },
]

export default function ColourHero() {
  const [index, setIndex] = useState(0)
  const [hovering, setHovering] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [inView, setInView] = useState(true)
  const [visible, setVisible] = useState(true)
  const [announcement, setAnnouncement] = useState('')
  const root = useRef<HTMLElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const { paused, reduced, toggleMotion } = usePortfolioMotion()
  const running =
    !paused && !reduced && !hovering && !interacting && inView && visible
  const scene = heroScenes[index]

  useEffect(() => {
    const onVisibility = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    if (!('IntersectionObserver' in window)) {
      return () =>
        document.removeEventListener('visibilitychange', onVisibility)
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 }
    )
    if (root.current) observer.observe(root.current)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!running) return undefined
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % heroScenes.length),
      7500
    )
    return () => window.clearTimeout(timer)
  }, [index, running])

  const choose = (next: number) => {
    const target = (next + heroScenes.length) % heroScenes.length
    setIndex(target)
    setInteracting(true)
    setAnnouncement(
      `${heroScenes[target].title}, slide ${target + 1} of ${heroScenes.length}`
    )
  }

  return (
    <section
      ref={root}
      className="colour-hero"
      aria-label="Introduction and selected projects"
      aria-roledescription="carousel"
      onFocusCapture={(event) => {
        if (!(event.target as HTMLElement).closest('.hero-motion')) {
          setInteracting(true)
        }
      }}
      onTouchStart={(event) => {
        touch.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        }
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return
        const dx = event.changedTouches[0].clientX - touch.current.x
        const dy = event.changedTouches[0].clientY - touch.current.y
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          choose(index + (dx < 0 ? 1 : -1))
        }
        touch.current = null
      }}
    >
      <h1 className="sr-only">Amey Bhagwatkar, software engineer</h1>
      <div className="portrait-stage">
        <Image
          src="/amey-portrait-refined.webp"
          alt="Black-and-white portrait of Amey Bhagwatkar in a black suit and open-collar shirt"
          fill
          unoptimized
          priority
        />
      </div>
      <div className="portrait-caption">
        <p>Software engineer</p>
        <span>Pune, India</span>
      </div>
      <div
        className="portrait-index"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <div className="portrait-feature" key={scene.href}>
          <h2>{scene.title}</h2>
          <Link href={scene.href}>{scene.cta}</Link>
        </div>
        <div className="portrait-controls" role="group" aria-label="Choose introduction slide">
          {heroScenes.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Show ${item.title}`}
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              0{i + 1}
            </button>
          ))}
          {!reduced && (
            <button
              className="hero-motion"
              type="button"
              onClick={() => {
                if (paused || !interacting) toggleMotion()
                setInteracting(false)
              }}
              aria-label={paused || interacting ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused || interacting ? 'Play' : 'Pause'}
            </button>
          )}
        </div>
        <div
          className="hero-timer"
          key={`timer-${index}-${running}`}
          data-running={running}
          aria-hidden="true"
        >
          <span />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </section>
  )
}
