import Link from 'next/link'

import Experience from '../components/Experience/Experience'
import Layout from '../components/Layout/Layout'
import ColourHero from '../components/Motion/ColourHero'
import SkillOrbit from '../components/Motion/SkillOrbit'
import { SectionHeading } from '../components/Portfolio/Elements'
import ProjectCard from '../components/Portfolio/ProjectCard'
import ActivitySection from '../components/Studio/ActivitySection'
import { AboutBento } from '../components/Studio/Studio'
import { featuredProjects } from '../data/projects'

export default function HomePage() {
  return (
    <Layout>
      <ColourHero />
      <section className="profile-statement reveal" aria-label="Introduction">
        <p>I build software for the factory floor, the newsroom and the image studio.</p>
        <Link href="/about" className="text-link">About me</Link>
      </section>
      <section className="container studio-section" id="work">
        <SectionHeading
          number="01"
          label="SELECTED WORK"
          title={
            <>
              Built around
              <br />
              real problems.
            </>
          }
        >
          <Link className="text-link" href="/projects">
            View all projects
          </Link>
        </SectionHeading>
        <div className="project-grid featured-projects">
          {featuredProjects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
      <section className="container studio-section" id="about">
        <SectionHeading
          number="02"
          label="THE PERSON BEHIND THE CODE"
          title={
            <>
              Hello again.
              <br />
              <span className="serif">A little more me.</span>
            </>
          }
        >
          <Link href="/about" className="text-link">
            The longer version
          </Link>
        </SectionHeading>
        <AboutBento />
      </section>
      <div className="container">
        <Experience />
      </div>
      <SkillOrbit />
      <ActivitySection />
    </Layout>
  )
}
