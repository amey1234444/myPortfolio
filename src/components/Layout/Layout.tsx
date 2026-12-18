import { useMantineColorScheme } from '@mantine/core'
import { useRouter } from 'next/router'
import { FC, useEffect, useState } from 'react'

import { profile } from '../../data/portfolio'
import { ILayoutProps } from '../../interfaces/Layout.interface'
import { navigation } from '../../routes/navigation'
import Header, { Wordmark } from '../Header/Header'
import { MotionContext } from '../Motion/MotionContext'
import ContactCard from '../Studio/ContactCard'

const Layout: FC<ILayoutProps> = ({ children }) => {
  const { colorScheme } = useMantineColorScheme()
  const router = useRouter()
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)
  useEffect(() => {
    if (!window.matchMedia) return undefined
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [copyState, setCopyState] = useState('Copy email')

  useEffect(() => {
    try {
      setPaused(localStorage.getItem('portfolio-motion') === 'paused')
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08 }
    )
    document
      .querySelectorAll('.reveal')
      .forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [router.asPath])

  useEffect(() => {
    if (copyState === 'Copy email') return undefined
    const timer = window.setTimeout(() => setCopyState('Copy email'), 3500)
    return () => window.clearTimeout(timer)
  }, [copyState])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyState('Email copied')
    } catch {
      setCopyState('Please select the email to copy')
    }
  }
  const toggleMotion = () => {
    setPaused(!paused)
    try {
      localStorage.setItem('portfolio-motion', !paused ? 'paused' : 'running')
    } catch {
      /* Keep the in-memory preference. */
    }
  }

  return (
    <MotionContext.Provider value={{ paused, reduced, toggleMotion }}>
      <div
        className="portfolio"
        data-page={router.pathname === '/' ? 'home' : 'inner'}
        data-theme={colorScheme}
        data-motion={paused || reduced ? 'paused' : 'running'}
      >
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Header links={navigation} />
        <main id="main-content" className="site-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer" id="contact">
          <div className="container">
            <ContactCard />
            <div className="footer-copy-row">
              <span>Glad our paths crossed.</span>
              <button type="button" className="copy-button" onClick={copyEmail}>
                {copyState}
              </button>
              <span className="sr-only" role="status">
                {copyState !== 'Copy email' ? copyState : ''}
              </span>
            </div>
            <div className="footer-bottom">
              <span className="footer-name">
                © {new Date().getFullYear()} Amey Bhagwatkar
              </span>
              <span>From Pune, with curiosity.</span>
              <button
                type="button"
                onClick={toggleMotion}
                aria-pressed={paused}
              >
                {paused ? 'Play animations' : 'Pause animations'}
              </button>
              <a href="#main-content">Back to top</a>
            </div>
          </div>
          <a className="closing-name" href="#main-content" aria-label="Amey Bhagwatkar, back to top">
            <Wordmark />
          </a>
        </footer>
      </div>
    </MotionContext.Provider>
  )
}
export default Layout
