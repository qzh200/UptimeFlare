import { useMantineColorScheme } from '@mantine/core'

/**
 * HoshiumiThemeToggle —— 右上角三态切换按钮（浅色 / 深色 / 跟随系统）
 *
 * 与 hoshiumi_home / hoshiumi_drive / hoshiumi_stats 的 ThemeToggle 视觉一致：
 * 40px 玻璃圆 + sun/moon/monitor 三个 lucide 内联 SVG。
 *
 * UptimeFlare 使用 Mantine 的 useMantineColorScheme（light / dark / auto），
 * 三态循环：light → dark → auto → light …
 * 图标显示由 :root[data-mantine-color-scheme] 驱动（Mantine 自身管理该 attribute）。
 */
const ORDER = ['light', 'dark', 'auto'] as const

export default function HoshiumiThemeToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme()

  const cycle = () => {
    const idx = ORDER.indexOf(colorScheme as (typeof ORDER)[number])
    setColorScheme(ORDER[(idx + 1) % ORDER.length]!)
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={cycle}
      aria-label={`切换主题（当前：${colorScheme}）`}
      title="切换主题"
    >
      <span className="theme-toggle__icon theme-toggle__icon--light" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      </span>
      <span className="theme-toggle__icon theme-toggle__icon--dark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
      <span className="theme-toggle__icon theme-toggle__icon--auto" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M8 20h8M12 18v2" />
        </svg>
      </span>
    </button>
  )
}
