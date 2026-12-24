import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const notices = ['node_modules/three/LICENSE', 'art/Huninn-LICENSE.txt']
  .map((path) => readFileSync(path, 'utf8'))
  .join('\n')

export default defineConfig(({ command, mode }) => {
  const standalone = command === 'build' && mode !== 'pages'
  return {
    // GitHub Pages serves the site from /santa-egg-city/, so paths stay relative.
    base: './',
    publicDir: standalone ? false : 'public',
    plugins: [
      standalone && {
        name: 'embed-offline-icon',
        transformIndexHtml: {
          order: 'pre',
          handler(html) {
            const png = readFileSync('public/favicon.png').toString('base64')
            return html
              .replace(/ *<link rel="(?:icon|apple-touch-icon)"[^>]*>\n/g, '')
              .replace('</head>', `<link rel="icon" href="data:image/png;base64,${png}" /></head>`)
          },
        },
      },
      standalone && viteSingleFile(),
      {
        name: 'offline-licenses',
        transformIndexHtml(html) {
          return html.replace(
            '</body>',
            '<script type="text/plain" id="licenses">' + notices + '</script></body>',
          )
        },
      },
    ],
    build: { target: 'es2022', modulePreload: false },
  }
})
