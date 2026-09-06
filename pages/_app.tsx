import '@mantine/core/styles.css'
import '@/styles/theme.css'
import type { AppProps } from 'next/app'
import { MantineProvider, createTheme } from '@mantine/core'
import dynamic from 'next/dynamic'
import NoSsr from '@/components/NoSsr'
import HoshiumiBackground from '@/components/HoshiumiBackground'
import HoshiumiBackLink from '@/components/HoshiumiBackLink'
import '@/util/i18n'

/**
 * 主题切换按钮依赖 Mantine 的 useMantineColorScheme context，
 * 该 context 在 NoSsr 外层是 undefined。为了避免在 404/500 预渲染
 * 阶段崩 jsxDEV runtime，这里也用 dynamic ssr:false 让它只在客户端挂载。
 */
const HoshiumiThemeToggle = dynamic(
  () => import('@/components/HoshiumiThemeToggle'),
  { ssr: false }
)

/**
 * shoka theme —— Hoshiumi 统一调色板
 * 主色用 #7f9df2 / #9fb6ff，与 hoshiumi_home / hoshiumi_drive / hoshiumi_stats 一致
 */
const shokaTheme = createTheme({
  primaryColor: 'shoka',
  primaryShade: { light: 5, dark: 4 },
  defaultRadius: 'md',
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif',
  fontFamilyMonospace:
    '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  headings: {
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif',
    fontWeight: '600',
  },
  colors: {
    shoka: [
      '#eef2ff',  // 0
      '#dce6fe',  // 1
      '#c2d2fd',  // 2
      '#9eb1fa',  // 3
      '#7f9df2',  // 4  (light primary 浅色)
      '#7593ed',  // 5
      '#6c89e8',  // 6
      '#5d7ad9',  // 7
      '#4c66c4',  // 8
      '#3a52a0',  // 9
    ],
  },
  components: {
    Card: {
      defaultProps: { radius: 'md' },
    },
    Paper: {
      defaultProps: { radius: 'md' },
    },
    Button: {
      defaultProps: { radius: 'md' },
    },
  },
})

export default function App({ Component, pageProps }: AppProps) {
  return (
    <NoSsr>
      <MantineProvider defaultColorScheme="auto" theme={shokaTheme}>
        <HoshiumiBackground />
        <HoshiumiBackLink />
        <HoshiumiThemeToggle />
        <Component {...pageProps} />
      </MantineProvider>
    </NoSsr>
  )
}
