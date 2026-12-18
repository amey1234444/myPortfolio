import { useMantineColorScheme } from '@mantine/core'
import { openSpotlight } from '@mantine/spotlight'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

import { IHeaderProps } from '../../interfaces/Header.interface'
import { usePortfolioMotion } from '../Motion/MotionContext'

export function Wordmark() {
  return (
    <svg className="driver-name" viewBox="0 0 1440 114" aria-hidden="true" focusable="false">
      <text x="2" y="99" textLength="1436" lengthAdjust="spacingAndGlyphs">
        AMEY BHAGWATKAR
      </text>
    </svg>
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
