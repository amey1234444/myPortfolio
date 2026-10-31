import Image from 'next/image'
import { FormEvent, useState } from 'react'

import { profile } from '../../data/portfolio'
import { Arrow } from '../Portfolio/Elements'
import ContactField from './ContactField'

export default function ContactCard() {
  const [scene, setScene] = useState('mountains')
  const [status, setStatus] = useState('')
  const compose = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const message = String(data.get('message')).trim()
    if (!name || !message) {
      setStatus('Please add your name and a message.')
      return
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
    const body = encodeURIComponent(
      `${message}\n\nFrom: ${name}\nReply to: ${email}`
    )
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
    setStatus(
      'Your email app will open with this draft. Send it there to reach me, or use the email link below.'
    )
  }
  return (
    <section className="contact-postcard" aria-labelledby="postcard-heading">
      <div className="contact-landscape" aria-hidden="true">
        <Image
          key={scene}
          src={`/scenes/${scene}.webp`}
          alt=""
          fill
          sizes="(max-width: 700px) 100vw, 1300px"
          quality={85}
        />
      </div>
      <div className="postcard-copy">
        <p className="postcard-label">A NOTE FROM YOU → A NEW POSSIBILITY</p>
        <h2 id="postcard-heading">
          Good things
          <br />
          start with
          <br />
          <span className="serif">a hello.</span>
        </h2>
        <p>
          A project, an opportunity, or something interesting you&apos;re
          building. I&apos;d love to hear about it.
        </p>
        <a href={`mailto:${profile.email}`} className="postcard-email">
          {profile.email} <Arrow diagonal />
        </a>
        <div className="postcard-social">
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
        </div>
        <div
          className="contact-scenes"
          role="group"
          aria-label="Contact background"
        >
          {['mountains', 'lakeside', 'forest'].map((name) => (
            <button
              type="button"
              key={name}
              aria-label={`Use ${name} background`}
              aria-pressed={scene === name}
              onClick={() => setScene(name)}
            >
              <span
                aria-hidden="true"
                className={`scene-swatch scene-${name}`}
              />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="postcard-form-side">
        <p className="contact-form-heading">Let’s start a conversation.</p>
        <form onSubmit={compose}>
          <ContactField
            name="name"
            label="01 / YOUR NAME"
            prompt="What should I call you?"
            autoComplete="name"
            maxLength={100}
          />
          <ContactField
            name="email"
            label="02 / YOUR EMAIL"
            prompt="you@example.com"
            type="email"
            autoComplete="email"
            maxLength={254}
          />
          <ContactField
            name="message"
            label="03 / WHAT’S ON YOUR MIND?"
            prompt="Tell me a little about it…"
            maxLength={3000}
            multiline
          />
          <div className="postcard-form-bottom">
            <span>
              Opens your email app.
              <br />
              Every field is required.
            </span>
            <button type="submit">
              Let&apos;s talk <Arrow diagonal />
            </button>
          </div>
          <p className="compose-status" role="status">
            {status}
          </p>
        </form>
      </div>
    </section>
  )
}
