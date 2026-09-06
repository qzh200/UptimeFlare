import { useEffect, useState } from 'react'
import { useMantineColorScheme } from '@mantine/core'

/**
 * HoshiumiThemeToggle —— 右上角三态切换按钮（浅色 / 深色 / 跟随系统）
 *
 * 与 hoshiumi_home / hoshiumi_drive / hoshiumi_stats 的 ThemeToggle 视觉一致：
 * 40px 玻璃圆 + sun/moon/monitor 三个 lucide 内联 SVG。
 *
 * UptimeFlare 使用 Mantine 的 useMantineColorScheme（light / dark / auto），
 * 三态循环：light → dark → auto → light …
 *
 * 图标显示：**直接由 React state 决定**（不靠 CSS 选择器）。这是因为
 * Mantine 会把 data-mantine-color-scheme 设成 *resolved* 值（light / dark），
 * 用户的"auto"选择写在 data-mantine-color-scheme-value，靠 CSS 很难精准选中。
 * 用组件级条件渲染最稳。
 *
 * 取值优先级：
 *  1) localStorage['mantine-color-scheme-value'] —— Mantine 自己存的「用户选择」
 *  2) useMantineColorScheme().colorScheme —— Mantine hook 返回值
 *  3) 'auto' 兜底
 */
const ORDER = ['light', 'dark', 'auto'] as const
type Choice = (typeof ORDER)[number]

const STORAGE_KEY = 'mantine-color-scheme-value'

function isChoice(v: string | null | undefined): v is Choice {
  return v === 'light' || v === 'dark' || v === 'auto'
}

function readStoredChoice(): Choice {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (isChoice(v)) return v
  } catch {
    /* noop */
  }
  return 'auto'
}

export default function HoshiumiThemeToggle() {
  const { setColorScheme } = useMantineColorScheme()
  // 客户端真正渲染时用 localStorage 里的「用户选择」来决定图标
  const [choice, setChoice] = useState<Choice>('auto')

  useEffect(() => {
    setChoice(readStoredChoice())
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && isChoice(e.newValue)) setChoice(e.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const cycle = () => {
    const idx = ORDER.indexOf(choice)
    const next = ORDER[(idx + 1) % ORDER.length]!
    setChoice(next)
    setColorScheme(next)
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={cycle}
      aria-label={`切换主题（当前：${choice}）`}
      title="切换主题"
    >
      {choice === 'light' && (
        <span className="theme-toggle__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        </span>
      )}
      {choice === 'dark' && (
        <span className="theme-toggle__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </span>
      )}
      {choice === 'auto' && (
        <span className="theme-toggle__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </span>
      )}
    </button>
  )
}
