// Packs everything, fonts included, into one file that can be opened or sent on its own.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (f) => readFileSync(new URL(`src/${f}`, import.meta.url), 'utf8')
const font = (n) => `data:font/woff2;base64,${readFileSync(new URL(`fonts/lalezar-${n}-400-normal.woff2`, import.meta.url)).toString('base64')}`
const script = ['art.js', 'logic.js', 'game.js'].map(read).join('\n').replace(/^import .*$/gm, '').replace(/^export /gm, '')
new Function(script) // stops here if the joined files clash
const style = read('style.css').replace('/*FONT-LATIN*/', () => font('latin')).replace('/*FONT-ARABIC*/', () => font('arabic'))
const page = read('index.html').replace('/*STYLE*/', () => style).replace('/*SCRIPT*/', () => script)
writeFileSync(new URL('index.html', import.meta.url), page)
console.log(`index.html: ${Math.round(page.length / 1024)} KB`)
