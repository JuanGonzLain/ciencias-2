import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const outputDirectory = resolve('dist')
const indexPath = resolve(outputDirectory, 'index.html')

let html = await readFile(indexPath, 'utf8')

const scriptMatch = html.match(/<script type="module" crossorigin src="\.\/(.*?)"><\/script>/)
const styleMatch = html.match(/<link rel="stylesheet" crossorigin href="\.\/(.*?)">/)

if (!scriptMatch || !styleMatch) {
  throw new Error('No se encontraron los recursos generados por Vite en dist/index.html.')
}

const [javascript, css, favicon] = await Promise.all([
  readFile(resolve(outputDirectory, scriptMatch[1]), 'utf8'),
  readFile(resolve(outputDirectory, styleMatch[1]), 'utf8'),
  readFile(resolve(outputDirectory, 'favicon.svg')),
])

// Un único archivo evita las restricciones CORS que algunos navegadores aplican
// a los módulos externos cuando una página se abre directamente con file://.
// El JavaScript se guarda en Base64 para impedir que textos como </script>
// incluidos por alguna dependencia cierren prematuramente la etiqueta HTML.
const encodedJavascript = Buffer.from(javascript, 'utf8').toString('base64')
const javascriptLoader = `import 'data:text/javascript;base64,${encodedJavascript}'`

html = html
  .replace(scriptMatch[0], `<script type="module">${javascriptLoader}</script>`)
  .replace(styleMatch[0], `<style>${css.replaceAll('</style', '<\\/style')}</style>`)
  .replace('./favicon.svg', `data:image/svg+xml;base64,${favicon.toString('base64')}`)
  .replace('<html lang="en">', '<html lang="es">')
  .replace('<title>frontend</title>', '<title>Visualizador de estructuras</title>')

const portablePath = resolve(outputDirectory, 'visualizador-estructuras-portable.html')
await writeFile(portablePath, html, 'utf8')

console.log(`Aplicación portable creada en: ${portablePath}`)
