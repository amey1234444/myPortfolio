import { useMantineColorScheme } from '@mantine/core'
import { openSpotlight } from '@mantine/spotlight'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

import { IHeaderProps } from '../../interfaces/Header.interface'
import { usePortfolioMotion } from '../Motion/MotionContext'

// Visible bounds of Manrope ExtraBold at 130 units, with optical spacing.
// Individual viewports keep each letter's rotation axis on its ink centre.
const letters = [
  ['A', 2.6, 83.6, 10], ['M', 9.1, 93.6, 13], ['E', 9.1, 61.1, 6],
  ['Y', 0, 81.9, 38], ['B', 9.1, 69.8, 10], ['H', 9.1, 77.2, 10],
  ['A', 2.6, 83.6, -1], ['G', 3.9, 88.5, -1], ['W', 1.3, 126, -12],
  ['A', 2.6, 83.6, -10], ['T', 1.3, 76.7, 8], ['K', 9.1, 77.3, 6],
  ['A', 2.6, 83.6, 10], ['R', 9.1, 72.8, 0],
] as const
const totalWidth = letters.reduce((sum, [, , width, gap]) => sum + width + gap, 0)

export function Wordmark() {
  const word = useRef<HTMLSpanElement>(null)
  const { paused, reduced } = usePortfolioMotion()

  useEffect(() => {
    const node = word.current
    const link = node?.parentElement
    if (!node || !link || paused || reduced || !node.animate) return undefined
    const glyphs = Array.from(node.querySelectorAll('svg'))
    let turns: Animation[] = []
    const roll = () => {
      if (turns.some((turn) => turn.playState === 'running')) return
      turns = glyphs.map((glyph, index) =>
        glyph.animate(
          [
            { transform: 'perspective(550px) rotateX(0deg)' },
            { transform: 'perspective(550px) rotateX(-90deg)', opacity: 0, offset: 0.48 },
            { transform: 'perspective(550px) rotateX(90deg)', opacity: 0, offset: 0.52 },
            { transform: 'perspective(550px) rotateX(0deg)' },
          ],
          { duration: 540, delay: 32 * index, easing: 'cubic-bezier(.42,0,.23,1)' }
        )
      )
    }
    const enter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') roll()
    }
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) roll()
        }, { threshold: 0.45 })
      : null
    observer?.observe(node)
    link.addEventListener('pointerenter', enter)
    link.addEventListener('focus', roll)
    return () => {
      observer?.disconnect()
      link.removeEventListener('pointerenter', enter)
      link.removeEventListener('focus', roll)
      turns.forEach((turn) => turn.cancel())
    }
  }, [paused, reduced])

  return (
    <span className="driver-name" ref={word} aria-hidden="true">
      {letters.map(([letter, left, width, gap], index) => (
        <svg
          key={index}
          viewBox={`${left} 0 ${width} 114`}
          preserveAspectRatio="none"
          focusable="false"
          style={{
            width: `${(width / totalWidth) * 100}%`,
            marginRight: `${(gap / totalWidth) * 100}%`,
          }}
        >
          <text x="0" y="99">{letter}</text>
        </svg>
      ))}
    </span>
  )
}

const Header = ({ links }: IHeaderProps) => {
  const router = useRouter()
  const { paused, reduced } = usePortfolioMotion()
  const home = router.pathname === '/'
  const masthead = useRef<HTMLElement>(null)
  const [opened, setOpened] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const { colorScheme, toggleColorScheme } = useMantineColorScheme()

  useEffect(() => {
    const bar = masthead.current
    if (!home || !bar) return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const progress = paused || reduced
        ? Number(window.scrollY > 20)
        : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.6)))
      const inset = parseFloat(getComputedStyle(bar).paddingLeft) || 0
      const expanded = Math.max(1, bar.clientWidth - 2 * inset)
      bar.style.setProperty('--name-top', inset + (28 - inset) * progress + 'px')
      const scale = Math.min(1, Math.min(202, bar.clientWidth * 0.45) / expanded)
      bar.style.setProperty('--name-scale', String(1 - (1 - scale) * progress))
      bar.style.setProperty('--menu-drop', Math.max(0, expanded * 0.079 - 4) * (1 - progress) + 'px')
      bar.dataset.compact = String(progress >= 0.99)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      delete bar.dataset.compact
      for (const key of ['--name-top', '--name-scale', '--menu-drop']) {
        bar.style.removeProperty(key)
      }
    }
  }, [home, paused, reduced])

  useEffect(() => {
    setOpened(false)
  }, [router.asPath])

  useEffect(() => {
    if (!opened) return undefined
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpened(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [opened])

  return (
    <header ref={masthead} className="site-header" data-open={opened}>
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Amey Bhagwatkar home">
          <Wordmark />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              href={link.link}
              key={link.link}
              aria-current={router.pathname === link.link ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button search-trigger"
            onClick={() => openSpotlight()}
            aria-label="Search pages"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="10.5"
                cy="10.5"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <kbd>⌕</kbd>
          </button>
          <button
            type="button"
            className="icon-button theme-trigger"
            onClick={() => toggleColorScheme()}
            aria-label={`Switch to ${
              colorScheme === 'dark' ? 'light' : 'dark'
            } theme`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="8"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
              <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
            </svg>
          </button>
          <a className="header-contact" href="#contact">
            Let&apos;s talk
          </a>
          <button
            ref={menuButton}
            type="button"
            className={`icon-button menu-toggle ${opened ? 'is-open' : ''}`}
            aria-label={opened ? 'Close navigation' : 'Open navigation'}
            aria-expanded={opened}
            aria-controls="mobile-navigation"
            onClick={() => setOpened(!opened)}
          >
            {opened ? 'Close' : 'Menu'}
          </button>
        </div>
        <nav
          id="mobile-navigation"
          className="mobile-nav"
          aria-label="Mobile navigation"
          hidden={!opened}
        >
          {links.map((link, i) => (
            <Link
              href={link.link}
              key={link.link}
              aria-current={router.pathname === link.link ? 'page' : undefined}
              onClick={() => setOpened(false)}
            >
              <span>0{i + 1}</span>
              {link.label}
            </Link>
          ))}
          <button type="button" onClick={() => { setOpened(false); openSpotlight() }}>
            Search pages
          </button>
        </nav>
      </div>
    </header>
  )
}
export default Header
