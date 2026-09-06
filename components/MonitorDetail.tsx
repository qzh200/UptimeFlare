import { Tooltip } from '@mantine/core'
import { MonitorState, MonitorTarget } from '@/types/config'
import { IconAlertCircle, IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react'
import DetailChart from './DetailChart'
import DetailBar from './DetailBar'
import { getColor } from '@/util/color'
import { maintenances } from '@/uptime.config'
import { useTranslation } from 'react-i18next'

export default function MonitorDetail({
  monitor,
  state,
  first = false,
}: {
  monitor: MonitorTarget
  state: MonitorState
  embedded?: boolean
  first?: boolean
}) {
  const { t } = useTranslation('common')

  if (!state.latency[monitor.id]) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '20px 4px',
          borderTop: first ? 'none' : '1px solid rgb(var(--line) / 0.32)',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 30,
            height: 30,
            borderRadius: '50%',
            color: 'hsl(var(--muted-foreground))',
            background: 'hsl(var(--muted) / 0.5)',
            flexShrink: 0,
          }}
        >
          <IconAlertCircle size={18} />
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: '1.02rem',
              fontWeight: 700,
              color: 'hsl(var(--foreground))',
              letterSpacing: '0.01em',
            }}
          >
            {monitor.name}
          </div>
          <div
            style={{
              fontSize: '0.9rem',
              color: 'hsl(var(--muted-foreground))',
              marginTop: 2,
              letterSpacing: '0.02em',
            }}
          >
            {t('No data available')}
          </div>
        </div>
      </div>
    )
  }

  const isDown = state.incident[monitor.id].slice(-1)[0].end === null

  // Hide real status icon if monitor is in maintenance
  const now = new Date()
  const hasMaintenance = maintenances
    .filter((m) => now >= new Date(m.start) && (!m.end || now <= new Date(m.end)))
    .find((maintenance) => maintenance.monitors?.includes(monitor.id))

  let statusIcon: React.ReactNode
  let statusTone: 'up' | 'down' | 'maintenance' = 'up'
  if (hasMaintenance) {
    statusTone = 'maintenance'
    statusIcon = <IconAlertTriangle size={18} />
  } else if (isDown) {
    statusTone = 'down'
    statusIcon = <IconAlertCircle size={18} />
  } else {
    statusTone = 'up'
    statusIcon = <IconCircleCheck size={18} />
  }

  const toneColor =
    statusTone === 'up'
      ? 'hsl(var(--success))'
      : statusTone === 'down'
        ? 'hsl(var(--destructive))'
        : 'hsl(var(--warning))'
  const toneBg =
    statusTone === 'up'
      ? 'hsl(var(--success) / 0.14)'
      : statusTone === 'down'
        ? 'hsl(var(--destructive) / 0.14)'
        : 'hsl(var(--warning) / 0.14)'

  let totalTime = Date.now() / 1000 - state.incident[monitor.id][0].start[0]
  let downTime = 0
  for (const incident of state.incident[monitor.id]) {
    downTime += (incident.end ?? Date.now() / 1000) - incident.start[0]
  }
  const uptimePercent = (((totalTime - downTime) / totalTime) * 100).toPrecision(4)

  const nameInner = monitor.statusPageLink ? (
    <a
      href={monitor.statusPageLink}
      target="_blank"
      rel="noreferrer noopener"
      style={{ color: 'inherit', textDecoration: 'none' }}
    >
      {monitor.name}
    </a>
  ) : (
    monitor.name
  )

  return (
    <div
      style={{
        padding: '20px 4px',
        borderTop: first ? 'none' : '1px solid rgb(var(--line) / 0.32)',
      }}
    >
      <div className="hoshiumi-monitor-head">
        {/* 左侧：状态图标（带圆形/方形底），上下居中 */}
        <span
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 30,
            height: 30,
            borderRadius: '50%',
            color: toneColor,
            background: toneBg,
            flexShrink: 0,
            alignSelf: 'center',
          }}
        >
          {statusIcon}
        </span>

        {/* 中间：名称 + tooltip，名称和 tooltip 都在右半区垂直居中 */}
        <div
          style={{
            minWidth: 0,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div className="hoshiumi-monitor-head__name">
            {monitor.tooltip ? (
              <Tooltip label={monitor.tooltip} withinPortal={false}>
                {nameInner}
              </Tooltip>
            ) : (
              nameInner
            )}
          </div>
          {monitor.tooltip && (
            <div className="hoshiumi-monitor-head__meta">{monitor.tooltip}</div>
          )}
        </div>

        {/* 右侧：uptime 数字，上下居中 */}
        <span
          className="hoshiumi-monitor-head__uptime"
          style={{ color: getColor(uptimePercent, true), alignSelf: 'center' }}
        >
          {t('Overall', { percent: uptimePercent })}
        </span>
      </div>

      <DetailBar monitor={monitor} state={state} />
      {!monitor.hideLatencyChart && <DetailChart monitor={monitor} state={state} />}
    </div>
  )
}
