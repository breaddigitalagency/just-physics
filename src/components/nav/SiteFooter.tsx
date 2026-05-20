import { Link } from 'react-router-dom'
import Wordmark from '@/components/brand/Wordmark'

const LINKS = [
  { label: 'Why',          to: '/why'      },
  { label: 'How it works', to: '/how'      },
  { label: 'Concepts',     to: '/concepts' },
  { label: 'About',        to: '/about'    },
]

export default function SiteFooter() {
  return (
    <footer style={{ background: '#1B2845', borderTop: '1px solid rgba(245,239,224,0.10)', marginTop: '6rem' }}>
      <div className="max-w-5xl mx-auto px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-12">
          <Wordmark size="small" variant="nav" />
          <nav className="flex gap-6 flex-wrap" aria-label="Footer navigation">
            {LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="transition-colors"
                style={{
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontSize: '13px',
                  color: 'rgba(245,239,224,0.50)',
                }}
                onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = 'rgba(245,239,224,0.85)')}
                onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = 'rgba(245,239,224,0.50)')}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div style={{ borderTop: '1px solid rgba(245,239,224,0.10)', paddingTop: '2rem' }} className="space-y-2">
          <p style={{ color: 'rgba(245,239,224,0.45)', fontSize: '13px', fontFamily: 'Newsreader, Georgia, serif', lineHeight: 1.7 }}>
            Built by an HSC student who couldn't find a tool that actually taught the theory.
          </p>
          <p style={{ color: 'rgba(245,239,224,0.25)', fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            © 2025 Just Physics. All work belongs to its students.
          </p>
        </div>
      </div>
    </footer>
  )
}
