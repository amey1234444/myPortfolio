import { getStaticPaths, getStaticProps } from '../pages/projects/[id]'
import { architectures } from './architecture'
import { featuredProjects, projects } from './projects'

describe('Project case studies', () => {
  it('keeps existing URLs and adds the three featured repositories', async () => {
    const result = await getStaticPaths({})
    expect(result.paths).toHaveLength(9)
    expect(new Set(projects.map((project) => project.id)).size).toBe(9)
    expect(featuredProjects.map((project) => project.title)).toEqual([
      'GRID-X',
      'IMG Creator',
      'News Platform',
    ])
    const oldProject = await getStaticProps({ params: { id: '0' } })
    expect(oldProject).toEqual({
      props: { project: expect.objectContaining({ title: 'ArtistHub' }) },
    })
    expect(await getStaticProps({ params: { id: 'unknown' } })).toEqual({
      notFound: true,
    })
  })
})

describe('Project architecture coverage', () => {
  it('provides an explorable diagram with connected walkthroughs for every project', () => {
    projects.forEach((project) => {
      const architecture = architectures[project.id]
      expect(architecture).toBeDefined()
      const ids = architecture.nodes.map((node) => node.id)
      expect(new Set(ids).size).toBe(ids.length)
      architecture.edges.forEach((edge) => {
        expect(ids).toContain(edge.from)
        expect(ids).toContain(edge.to)
      })
      architecture.flows.forEach((flow) => {
        expect(flow.path.length).toBeGreaterThan(1)
        flow.path.forEach((id) => expect(ids).toContain(id))
        flow.path.slice(1).forEach((id, i) => {
          expect(
            architecture.edges.some(
              (edge) =>
                (edge.from === flow.path[i] && edge.to === id) ||
                (edge.to === flow.path[i] && edge.from === id)
            )
          ).toBe(true)
        })
      })
    })
  })
})
