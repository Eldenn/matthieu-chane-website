import { ExternalLink } from '@/components/site/external-link'
import { Streaks } from '@/components/site/streaks'
import { useContent } from '@/lib/i18n'
import { observeInView } from '@/lib/motion'

/** 1.5px stroke, square caps, sharp angles (BRAND §11 icons). */
function ArrowIcon() {
  return (
    <svg className="out-link__arrow" viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12V10.5" />
    </svg>
  )
}

export function ContactLinks({ className = '' }: { className?: string }) {
  const { contact } = useContent()
  return (
    <ul className={`contact__links ${className}`} aria-label={contact.listLabel} role="list">
      {contact.links.map((link) => (
        <li key={link.name}>
          <ExternalLink href={link.href} rel="me" className="out-link">
            <span className="out-link__name">{link.name}</span>
            <span className="out-link__address">{link.address}</span>
            <ArrowIcon />
          </ExternalLink>
        </li>
      ))}
    </ul>
  )
}

export function Contact() {
  const { contact } = useContent()
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section section--petrole contact"
    >
      <div className="contact__inner container">
        <h2 id="contact-title" className="section-title">
          {contact.title}
        </h2>
        <p className="contact__status">{contact.status}</p>
        <span className="rule" aria-hidden="true" ref={observeInView}>
          <span className="rule__line" />
        </span>
        <ContactLinks className="reveal" />
      </div>
      <Streaks tone="night" />
    </section>
  )
}
