import { APP_BODIES } from '@/components/os/apps'
import { OsIcon } from '@/components/os/icons'
import { OsWindow } from '@/components/os/os-window'
import { Taskbar } from '@/components/os/taskbar'
import { useContent } from '@/lib/i18n'

/** The desktop at /os: icons, one window per app, the taskbar (docs/design/os/design.md §6.3). */
export function Desktop() {
  const { os } = useContent()
  const apps = os.apps.filter((app) => app.id in APP_BODIES)
  return (
    <main id="contenu" className="os" data-os>
      <h1 className="sr-only">{os.meta.title}</h1>
      <div className="os-desk">
        <nav className="os-icons" aria-label={os.iconsLabel}>
          <ul role="list">
            {apps.map((app) => (
              <li key={app.id}>
                <a className="os-icon" href={`#${app.id}`} data-app={app.id}>
                  <OsIcon name={app.id} />
                  <span>{app.label}</span>
                </a>
              </li>
            ))}
            <li>
              <a className="os-icon" href="/" data-app="site">
                <OsIcon name="site" />
                <span>{os.site}</span>
              </a>
            </li>
          </ul>
        </nav>
        {apps.map((app, index) => {
          const Body = APP_BODIES[app.id]
          return (
            <OsWindow key={app.id} id={app.id} rank={index + 1} title={app.title}>
              <Body />
            </OsWindow>
          )
        })}
      </div>
      <Taskbar />
    </main>
  )
}
