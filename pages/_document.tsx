import { Html, Head, Main, NextScript } from 'next/document'
import { ColorSchemeScript } from '@mantine/core'

export default function Document() {
  return (
    <Html lang="zh-CN">
      <Head>
        <ColorSchemeScript defaultColorScheme="auto" />
        {/*
         * If you drop 寒蝉全圆体 (ChillRound) into /public/fonts/, uncomment:
         *
         *   <link rel="preload" href="/fonts/ChillRound.woff2" as="font"
         *         type="font/woff2" crossOrigin="" />
         *
         * Until then the global font-family in styles/theme.css falls back to
         * the system rounded fonts.
         */}
        <meta name="theme-color" content="#617ee8" />
        <meta name="color-scheme" content="light dark" />

        {/* Umami analytics：异步加载、不阻塞首屏 */}
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="e88928b4-1a8c-403a-ad3f-96a264e8165a"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
