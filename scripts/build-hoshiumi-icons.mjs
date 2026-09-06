// Temporary icon build script — regenerates Hoshiumi star logo PNG/ICO
// into Sink/public and UptimeFlare/public from a shared SVG source.
// Run with: node UptimeFlare/scripts/build-hoshiumi-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import sharp from '../node_modules/sharp/lib/index.js'

const ROOT = 'F:/博客文件'

/**
 * Hoshiumi star logo —— 与 hoshiumi_home/src/public/favicon.svg 同款：
 * 蓝紫渐变圆角矩形 + 中央白星 + 三颗装饰小星。
 * 第三方站统一使用这份资源，整套生态视觉一致。
 */
const SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Hoshiumi star">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a9bdf2"/>
      <stop offset="0.55" stop-color="#b9a7e8"/>
      <stop offset="1" stop-color="#e6a6cb"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="17" fill="url(#g)"/>
  <rect x="2" y="2" width="60" height="60" rx="17" fill="none" stroke="#ffffff" stroke-opacity="0.35"/>
  <path d="M32 13c1.9 10.2 8.2 16.5 19 19-10.8 2.5-17.1 8.8-19 19-1.9-10.2-8.2-16.5-19-19 10.8-2.5 17.1-8.8 19-19z" fill="#ffffff"/>
  <circle cx="18" cy="18" r="1.6" fill="#ffffff" opacity="0.9"/>
  <circle cx="46" cy="46" r="1.4" fill="#ffffff" opacity="0.75"/>
  <circle cx="47" cy="17" r="1.1" fill="#ffffff" opacity="0.55"/>
</svg>
`

async function render(svg, size) {
  return sharp(Buffer.from(svg))
    .resize(size, size, { fit: 'cover' })
    .png()
    .toBuffer()
}

/**
 * 构造一个包含 16+32 PNG 的真正 .ico 文件。
 * .ico 头：6 字节 + N 个 16 字节目录项 + N 张 PNG 字节。
 */
function buildIco(buffers) {
  // buffers: [{ size: 16, data: Buffer }, { size: 32, data: Buffer }]
  const count = buffers.length
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: 1 = icon
  header.writeUInt16LE(count, 4)

  let offset = 6 + 16 * count
  const dirEntries = []
  for (const { size, data } of buffers) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size === 256 ? 0 : size, 0) // width
    entry.writeUInt8(size === 256 ? 0 : size, 1) // height
    entry.writeUInt8(0, 2) // colors
    entry.writeUInt8(0, 3) // reserved
    entry.writeUInt16LE(1, 4) // planes
    entry.writeUInt16LE(32, 6) // bit count
    entry.writeUInt32LE(data.length, 8) // bytes
    entry.writeUInt32LE(offset, 12) // offset
    offset += data.length
    dirEntries.push(entry)
  }
  return Buffer.concat([header, ...dirEntries, ...buffers.map((b) => b.data)])
}

async function main() {
  // 预渲染所有尺寸
  const sizes = {
    '16': await render(SVG, 16),
    '32': await render(SVG, 32),
    '180': await render(SVG, 180),
    '192': await render(SVG, 192),
  }

  // 拼装 .ico（16 + 32 嵌入）
  const ico = buildIco([
    { size: 16, data: sizes['16'] },
    { size: 32, data: sizes['32'] },
  ])

  // 写到 Sink/public 和 UptimeFlare/public
  const targets = [
    {
      base: resolve(ROOT, 'Sink/public'),
      files: {
        'favicon.ico': ico,
        'favicon.svg': Buffer.from(SVG, 'utf-8'),
        'icon.png': sizes['32'],
        'icon-192.png': sizes['192'],
        'apple-touch-icon.png': sizes['180'],
        'sink.png': sizes['32'],
      },
    },
    {
      base: resolve(ROOT, 'UptimeFlare/public'),
      files: {
        'favicon.png': sizes['32'],
        'logo.svg': Buffer.from(SVG, 'utf-8'),
      },
    },
  ]

  for (const { base, files } of targets) {
    mkdirSync(base, { recursive: true })
    for (const [name, buf] of Object.entries(files)) {
      const p = resolve(base, name)
      writeFileSync(p, buf)
      console.log(`wrote ${p} (${buf.length} bytes)`)
    }
  }

  console.log('done.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
