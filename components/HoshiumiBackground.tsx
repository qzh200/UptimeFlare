/**
 * HoshiumiBackground —— 极光 + 渐变 + 星星 + 噪点背景
 * 与 hoshiumi_home / hoshiumi_drive / hoshiumi_stats 同款
 * 主题色由 styles/theme.css 里的 --primary / --secondary / --accent 驱动
 */
import { useMemo } from 'react'

const STAR_COUNT = 22

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

interface Star {
  left: string
  top: string
  animationDelay: string
  animationDuration: string
  kind: 'sm' | 'lg'
}

export default function HoshiumiBackground() {
  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(hashString('status.hoshiumi.xyz#stars'))
    const out: Star[] = []
    for (let i = 0; i < STAR_COUNT; i++) {
      out.push({
        left: `${Math.round(rand() * 98)}%`,
        top: `${Math.round(rand() * 96)}%`,
        animationDelay: `${(rand() * 6).toFixed(2)}s`,
        animationDuration: `${(4.5 + rand() * 4.5).toFixed(2)}s`,
        kind: rand() > 0.82 ? 'lg' : 'sm',
      })
    }
    return out
  }, [])

  return (
    <div className="bg-scene bg-scene--moving" aria-hidden="true">
      <div className="bg-scene__layer bg-scene__tint" />
      <div className="bg-scene__layer">
        <div className="orb orb--a" />
        <div className="orb orb--b" />
        <div className="orb orb--c" />
      </div>
      <div className="bg-scene__layer">
        {stars.map((s, i) => (
          <i
            key={i}
            className={`star ${s.kind === 'lg' ? 'star--lg' : 'star--sm'}`}
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.animationDelay,
              animationDuration: s.animationDuration,
            }}
          />
        ))}
      </div>
      <div className="bg-scene__layer bg-scene__noise" />
    </div>
  )
}
