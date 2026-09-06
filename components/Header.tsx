import { Container } from '@mantine/core'
import classes from '@/styles/Header.module.css'

/**
 * Header —— 已精简到只剩一个占位 container。
 *
 * 原本这里有：hoshiumi 品牌 logo / 文字、"历史故障" 链接、GitHub / Blog / Email Me 链接。
 * 按用户要求"页面其他无用和无关信息全删"，全部移除。
 * 左上角「← 返回 Hoshiumi 主页」由 _app.tsx 的 HoshiumiBackLink 提供。
 * 右上角主题切换由 Mantine ColorSchemeScript 原生组件继续工作。
 */
export default function Header() {
  return (
    <header className={classes.header} style={{ display: 'none' }}>
      <Container size="md" className={classes.inner} />
    </header>
  )
}
