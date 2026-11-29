import { HudClock } from '@/components/site/hud-clock'
import { HudSegments } from '@/components/site/hud-segments'
import { buildInfo } from '@/lib/build-info'
import { useContent } from '@/lib/i18n'

/** The band at the bottom of the desktop. Its values are true data, hence the HUD style. */
export function Taskbar() {
  const { os, hud } = useContent()
  return (
    <nav className="os-taskbar" aria-label={os.taskbar.label}>
      <p className="os-taskbar__values hud">
        <HudSegments
          segments={[
            ...(buildInfo.version ? [`${hud.version} ${buildInfo.version}`] : []),
            <HudClock key="clock" />,
          ]}
          separator={hud.separatorNight}
        />
      </p>
    </nav>
  )
}
