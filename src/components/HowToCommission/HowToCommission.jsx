import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal'
import './HowToCommission.css'

// Passos tirados dos Termos de Serviço (src/pages/TosPage) — manter em sincronia.
const STEPS = [
  {
    title: 'Send your idea',
    text: 'Message me on Discord (ssnowlesss) with your idea, references and deadline.',
  },
  {
    title: 'Approve the draft',
    text: 'You get a draft for approval before the final payment, with up to 3 revisions included.',
  },
  {
    title: 'Get your art',
    text: 'Final delivery in PNG or JPG, usually within 2 to 7 business days.',
  },
]

export default function HowToCommission() {
  return (
    <section className="htc-section" aria-labelledby="htc-title">
      <div className="htc-inner">
        <div className="htc-head">
          <Reveal as="h2" variant="text" id="htc-title">How to commission</Reveal>
          <Reveal as="p" delay={120}>Three steps from idea to finished Minecraft art.</Reveal>
        </div>

        <ol className="htc-steps">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} className="htc-step" delay={i * 100}>
              <span className="htc-num" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>

        <Link to="/tos" className="cta-ghost cta-ghost--light htc-link">Read the full commission terms</Link>
      </div>
    </section>
  )
}
