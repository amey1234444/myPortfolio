import { useEffect, useRef, useState } from 'react'

import { ArchitectureNode, architectures } from '../../data/architecture'
import { usePortfolioMotion } from '../Motion/MotionContext'

function connection(a: ArchitectureNode, b: ArchitectureNode, paired = false) {
  const [ax, ay] = a.position
  const [bx, by] = b.position
  if (ay === by) {
    const direction = bx > ax ? 1 : -1
    if (Math.abs(bx - ax) > 400) {
      return `M ${ax} ${ay + 44} C ${ax} ${ay + 100}, ${bx} ${
        by + 100
      }, ${bx} ${by + 44}`
    }
    if (paired) {
      return `M ${ax + direction * 115} ${ay} Q ${(ax + bx) / 2} ${
        ay - direction * 38
      }, ${bx - direction * 115} ${by}`
    }
    return `M ${ax + direction * 115} ${ay} L ${bx - direction * 115} ${by}`
  }
  const direction = by > ay ? 1 : -1
  return `M ${ax} ${ay + direction * 44} C ${ax} ${(ay + by) / 2}, ${bx} ${
    (ay + by) / 2
  }, ${bx} ${by - direction * 44}`
}

export default function ArchitectureExplorer({
  projectId,
  title,
}: {
  projectId: number
  title: string
}) {
  const architecture = architectures[projectId]
  const [flow, setFlow] = useState(0)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [inspected, setInspected] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const root = useRef<HTMLElement>(null)
  const { paused, reduced } = usePortfolioMotion()
  const { path } = architecture.flows[flow]
  const activeId = inspected || path[step]
  const active = architecture.nodes.find((node) => node.id === activeId)
  const running = playing && visible && !paused && !reduced

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 }
    )
    if (root.current) observer.observe(root.current)
    const hide = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  useEffect(() => {
    if (!running) return undefined
    const timer = window.setTimeout(() => {
      if (step === path.length - 1) setPlaying(false)
      else setStep(step + 1)
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [running, step, path.length])

  const select = (index: number) => {
    setStep(index)
    setInspected(null)
    setPlaying(false)
  }
  const inspect = (id: string) => {
    setInspected(id)
    setPlaying(false)
  }

  return (
    <section
      ref={root}
      className="architecture-explorer"
      id="architecture"
      aria-labelledby="architecture-heading"
      data-running={running}
    >
      <div className="architecture-intro">
        <p className="eyebrow">SYSTEM DESIGN / INTERACTIVE HLD</p>
        <h2 id="architecture-heading">How {title} works.</h2>
        <p>{architecture.summary}</p>
      </div>
      <div className="architecture-toolbar">
        <div
          className="architecture-flows"
          role="group"
          aria-label="Choose architecture flow"
        >
          {architecture.flows.map((item, i) => (
            <button
              type="button"
              key={item.name}
              aria-pressed={flow === i}
              onClick={() => {
                setFlow(i)
                select(0)
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="architecture-play"
          disabled={reduced || paused}
          onClick={() => {
            setInspected(null)
            if (!playing && step === path.length - 1) setStep(0)
            setPlaying(!playing)
          }}
        >
          {reduced
            ? 'Reduced motion'
            : paused
            ? 'Animations paused'
            : playing
            ? 'Pause walkthrough'
            : 'Play walkthrough'}{' '}
          <span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span>
        </button>
      </div>
      <div className="architecture-canvas">
        <svg
          className="architecture-map"
          viewBox="0 0 900 475"
          role="group"
          aria-label={`${title} architecture. Select a component to inspect it.`}
        >
          <defs>
            <marker
              id={`hld-arrow-${projectId}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>
          {architecture.edges.map((edge, i) => {
            const from = architecture.nodes.find(
              (node) => node.id === edge.from
            )
            const to = architecture.nodes.find((node) => node.id === edge.to)
            const paired = architecture.edges.some(
              (other) => other.from === edge.to && other.to === edge.from
            )
            const current =
              !inspected &&
              step > 0 &&
              ((path[step - 1] === edge.from && activeId === edge.to) ||
                (!paired &&
                  path[step - 1] === edge.to &&
                  activeId === edge.from))
            const reverse = current && activeId === edge.from
            return (
              <g
                key={`${edge.from}-${edge.to}-${i}`}
                className={`architecture-edge ${current ? 'is-active' : ''}`}
              >
                <path
                  d={connection(from, to, paired)}
                  fill="none"
                  markerEnd={`url(#hld-arrow-${projectId})`}
                />
                {current && (
                  <path
                    className="architecture-packet"
                    d={connection(from, to, paired)}
                    pathLength={1}
                    style={{
                      animationDirection: reverse ? 'reverse' : 'normal',
                    }}
                  />
                )}
                <text
                  x={(from.position[0] + to.position[0]) / 2}
                  y={
                    from.position[1] === to.position[1] &&
                    Math.abs(from.position[0] - to.position[0]) > 400
                      ? from.position[1] + 100
                      : (from.position[1] + to.position[1]) / 2 -
                        (paired && from.position[0] > to.position[0] ? -32 : 22)
                  }
                  textAnchor="middle"
                >
                  {current ? edge.label : ''}
                </text>
              </g>
            )
          })}
          {architecture.nodes.map((node, i) => (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${node.title}`}
              aria-pressed={activeId === node.id}
              className={`architecture-node ${
                activeId === node.id ? 'is-active' : ''
              }`}
              transform={`translate(${node.position[0] - 115} ${
                node.position[1] - 44
              })`}
              onClick={() => inspect(node.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  inspect(node.id)
                }
              }}
            >
              <rect width="230" height="88" rx="10" />
              <text className="architecture-node-number" x="16" y="26">
                0{i + 1}
              </text>
              <text className="architecture-node-title" x="16" y="49">
                {node.title}
              </text>
              <text className="architecture-node-tech" x="16" y="69">
                {node.tech}
              </text>
              <circle cx="211" cy="21" r="3" />
            </g>
          ))}
        </svg>
        <div
          className="architecture-mobile-map"
          aria-label="Architecture components"
        >
          {architecture.nodes.map((node, i) => (
            <button
              type="button"
              key={node.id}
              aria-pressed={activeId === node.id}
              onClick={() => inspect(node.id)}
            >
              <span>0{i + 1}</span>
              <span>
                <strong>{node.title}</strong>
                <small>{node.tech}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
        <div className="architecture-legend">
          <span>
            <i /> Selected component
          </span>
          <span>
            Arrows show communication · animation illustrates the selected flow
          </span>
        </div>
      </div>
      <div className="architecture-reader">
        <div
          className="architecture-stage-copy"
          aria-live={playing ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <span className="eyebrow">
            {inspected
              ? 'COMPONENT DETAILS'
              : `STEP ${String(step + 1).padStart(2, '0')} / ${String(
                  path.length
                ).padStart(2, '0')}`}
          </span>
          <h3>{active.title}</h3>
          <p>{active.detail}</p>
        </div>
        <div
          className="architecture-steps"
          role="group"
          aria-label="Architecture walkthrough steps"
        >
          {path.map((id, i) => (
            <button
              type="button"
              key={`${id}-${i}`}
              aria-label={`Step ${i + 1}: ${
                architecture.nodes.find((node) => node.id === id).title
              }`}
              aria-pressed={!inspected && step === i}
              onClick={() => select(i)}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
          <div className="architecture-step-actions">
            <button
              type="button"
              onClick={() => select(Math.max(0, step - 1))}
              disabled={step === 0 && !inspected}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => select((step + 1) % path.length)}
            >
              {step === path.length - 1 ? 'Restart' : 'Next step'} →
            </button>
          </div>
        </div>
      </div>
      <p className="architecture-basis">
        {architecture.basis}. Animation explains the design; it is not live
        traffic.
      </p>
    </section>
  )
}
