import { Box, Text, Anchor, Group } from '@mantine/core'
import { pageConfig } from '@/uptime.config'

const defaultContent = (
  <Box
    style={{
      textAlign: 'center',
      fontSize: 12,
      padding: '24px 16px',
      color: 'hsl(var(--muted-foreground))',
    }}
  >
    <Text size="xs">
      由{' '}
      <Anchor
        href="https://github.com/lyc8503/UptimeFlare"
        target="_blank"
        c="shoka.5"
        fw={600}
      >
        UptimeFlare
      </Anchor>
      {' '}驱动 · Hoshiumi · 星海日和
    </Text>
    <Group justify="center" gap="xs" mt={6}>
      <Anchor
        href="https://stats.hoshiumi.xyz"
        target="_blank"
        c="shoka.5"
        fw={600}
        size="xs"
      >
        星海观测台 · 全站实时流量分析
      </Anchor>
    </Group>
  </Box>
)

export default function Footer() {
  if (pageConfig.customFooter) {
    return <footer dangerouslySetInnerHTML={{ __html: pageConfig.customFooter }} />
  }
  return <footer className="hoshiumi-rise" data-delay="4">{defaultContent}</footer>
}
