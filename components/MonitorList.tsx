import { MonitorState, MonitorTarget } from '@/types/config'
import { Accordion, Card, Box } from '@mantine/core'
import MonitorDetail from './MonitorDetail'
import { pageConfig } from '@/uptime.config'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

function countDownCount(state: MonitorState, ids: string[]) {
  let downCount = 0
  for (const id of ids) {
    if (state.incident[id] === undefined || state.incident[id].length === 0) {
      continue
    }
    if (state.incident[id].slice(-1)[0].end === null) {
      downCount++
    }
  }
  return downCount
}

function getStatusTone(state: MonitorState, ids: string[]): 'up' | 'warn' | 'down' {
  const downCount = countDownCount(state, ids)
  if (downCount === 0) return 'up'
  if (downCount === ids.length) return 'down'
  return 'warn'
}

export default function MonitorList({
  monitors,
  state,
}: {
  monitors: MonitorTarget[]
  state: MonitorState
}) {
  const { t } = useTranslation('common')
  const group = pageConfig.group
  const groupedMonitor = group && Object.keys(group).length > 0
  let content

  // Load expanded groups from localStorage
  const savedExpandedGroups = localStorage.getItem('expandedGroups')
  const expandedInitial = savedExpandedGroups
    ? JSON.parse(savedExpandedGroups)
    : Object.keys(group || {})
  const [expandedGroups, setExpandedGroups] = useState<string[]>(expandedInitial)
  useEffect(() => {
    localStorage.setItem('expandedGroups', JSON.stringify(expandedGroups))
  }, [expandedGroups])

  if (groupedMonitor) {
    content = (
      <Accordion
        multiple
        defaultValue={Object.keys(group)}
        variant="default"
        radius="md"
        value={expandedGroups}
        onChange={(values) => setExpandedGroups(values)}
        chevronPosition="right"
      >
        {Object.keys(group).map((groupName) => {
          const ids = group[groupName]
          const down = countDownCount(state, ids)
          const total = ids.length
          const up = total - down
          const tone = getStatusTone(state, ids)
          return (
            <Accordion.Item key={groupName} value={groupName}>
              <Accordion.Control>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    width: '100%',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{groupName}</div>
                  <span className="hoshiumi-pill" data-tone={tone}>
                    <span className="hoshiumi-pill__dot" />
                    {up}/{total} {t('Operational')}
                  </span>
                </div>
              </Accordion.Control>
              <Accordion.Panel>
                {monitors
                  .filter((monitor) => ids.includes(monitor.id))
                  .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
                  .map((monitor, gIdx) => (
                    <MonitorDetail
                      key={monitor.id}
                      monitor={monitor}
                      state={state}
                      embedded
                      first={gIdx === 0}
                    />
                  ))}
              </Accordion.Panel>
            </Accordion.Item>
          )
        })}
      </Accordion>
    )
  } else {
    content = (
      <Box>
        {monitors.map((monitor, idx) => (
          <MonitorDetail
            key={monitor.id}
            monitor={monitor}
            state={state}
            first={idx === 0}
          />
        ))}
      </Box>
    )
  }

  return (
    <Card
      padding="lg"
      radius="md"
      withBorder
      className="hoshiumi-rise"
      data-delay="3"
      style={{
        width: 'calc(100% - 32px)',
        maxWidth: 980,
        margin: '24px auto 0',
      }}
    >
      {content}
    </Card>
  )
}
