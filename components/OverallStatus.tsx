import { MaintenanceConfig, MonitorTarget } from '@/types/config'
import { Collapse } from '@mantine/core'
import { IconCircleCheck, IconAlertCircle, IconClock, IconAlertTriangle } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import MaintenanceAlert from './MaintenanceAlert'
import { pageConfig } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

function useWindowVisibility() {
  const [isVisible, setIsVisible] = useState(true)
  useEffect(() => {
    const handleVisibilityChange = () => setIsVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])
  return isVisible
}

type OverallTone = 'up' | 'down' | 'warn' | 'muted'

export default function OverallStatus({
  state,
  maintenances,
  monitors,
}: {
  state: { overallUp: number; overallDown: number; lastUpdate: number }
  maintenances: MaintenanceConfig[]
  monitors: MonitorTarget[]
}) {
  const { t } = useTranslation('common')
  const group = pageConfig.group
  const groupedMonitor = (group && Object.keys(group).length > 0) || false

  let statusString = ''
  let tone: OverallTone = 'muted'
  let icon = <IconClock size={32} stroke={1.6} />
  if (state.overallUp === 0 && state.overallDown === 0) {
    statusString = t('No data yet')
    tone = 'muted'
    icon = <IconClock size={32} stroke={1.6} />
  } else if (state.overallUp === 0) {
    statusString = t('All systems not operational')
    tone = 'down'
    icon = <IconAlertCircle size={32} stroke={1.6} />
  } else if (state.overallDown === 0) {
    statusString = t('All systems operational')
    tone = 'up'
    icon = <IconCircleCheck size={32} stroke={1.6} />
  } else {
    statusString = t('Some systems not operational', {
      down: state.overallDown,
      total: state.overallUp + state.overallDown,
    })
    tone = 'warn'
    icon = <IconAlertTriangle size={32} stroke={1.6} />
  }

  const [openTime] = useState(Math.round(Date.now() / 1000))
  const [currentTime, setCurrentTime] = useState(Math.round(Date.now() / 1000))
  const isWindowVisible = useWindowVisibility()
  const [expandUpcoming, setExpandUpcoming] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isWindowVisible) return
      if (currentTime - state.lastUpdate > 300 && currentTime - openTime > 30) {
        window.location.reload()
      }
      setCurrentTime(Math.round(Date.now() / 1000))
    }, 1000)
    return () => clearInterval(interval)
  })

  const now = new Date()

  const activeMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: MonitorTarget[]
  })[] = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map(
        (monitorId) => monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  const upcomingMaintenances: (Omit<MaintenanceConfig, 'monitors'> & {
    monitors?: (MonitorTarget | undefined)[]
  })[] = maintenances
    .filter((m) => now < new Date(m.start))
    .map((maintenance) => ({
      ...maintenance,
      monitors: maintenance.monitors?.map(
        (monitorId) => monitors.find((mon) => monitorId === mon.id)!
      ),
    }))

  return (
    <div
      className="hoshiumi-rise"
      data-delay="2"
      style={{ width: '100%', maxWidth: 980, margin: '0 auto', padding: '0 24px' }}
    >
      <div className="hoshiumi-hero">
        <span className="hoshiumi-hero__icon" data-tone={tone} aria-hidden="true">
          {icon}
        </span>
        <h2 className="hoshiumi-hero__title">{statusString}</h2>
        <p className="hoshiumi-hero__subtitle">
          {t('Last updated on', {
            date: new Date(state.lastUpdate * 1000).toLocaleString(),
            seconds: currentTime - state.lastUpdate,
          })}
        </p>
      </div>

      {upcomingMaintenances.length > 0 && (
        <>
          <p
            style={{
              margin: '8px auto 0',
              textAlign: 'center',
              color: 'hsl(var(--muted-foreground))',
              fontSize: '0.88rem',
              letterSpacing: '0.04em',
            }}
          >
            {t('upcoming maintenance', { count: upcomingMaintenances.length })}{' '}
            <span
              onClick={() => setExpandUpcoming(!expandUpcoming)}
              style={{
                textDecoration: 'underline',
                cursor: 'pointer',
                color: 'hsl(var(--primary))',
                fontWeight: 600,
              }}
            >
              {expandUpcoming ? t('Hide') : t('Show')}
            </span>
          </p>

          <Collapse in={expandUpcoming}>
            {upcomingMaintenances.map((maintenance, idx) => (
              <MaintenanceAlert
                key={`upcoming-${idx}`}
                maintenance={maintenance}
                style={{ maxWidth: groupedMonitor ? '897px' : '865px' }}
                upcoming
              />
            ))}
          </Collapse>
        </>
      )}

      {activeMaintenances.map((maintenance, idx) => (
        <MaintenanceAlert
          key={`active-${idx}`}
          maintenance={maintenance}
          style={{ maxWidth: groupedMonitor ? '897px' : '865px' }}
        />
      ))}
    </div>
  )
}
