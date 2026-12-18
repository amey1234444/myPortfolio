import { ReactNode } from 'react'

export function SectionHeading({
  number,
  label,
  title,
  children,
}: {
  number: string
  label: string
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="section-heading reveal">
      <div>
        <p className="eyebrow">
          <span>{number} /</span> {label}
        </p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  )
}

export function PageIntro({
  label,
  title,
  description,
}: {
  label: string
  title: ReactNode
  description: string
}) {
  return (
    <div className="page-intro reveal">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <p className="intro-description">{description}</p>
    </div>
  )
}
