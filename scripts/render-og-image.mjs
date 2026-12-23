// Renders design/og-image.svg into public/og-image.png (1200x630), the link preview card.
// Run it after changing the SVG:   node scripts/render-og-image.mjs
// It uses the Chrome already installed on this computer (headless), so it needs no extra npm package.
// Set CHROME to Chrome's path if it isn't in the usual place.
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const svg = fileURLToPath(new URL('../design/og-image.svg', import.meta.url))
const png = fileURLToPath(new URL('../public/og-image.png', import.meta.url))
const MAX_BYTES = 300 * 1024 // some apps skip bigger preview images

const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path))
if (!chrome) throw new Error('Chrome not found: set CHROME to its path')

execFileSync(chrome, [
  '--headless',
  '--disable-gpu',
  '--hide-scrollbars',
  '--allow-file-access-from-files', // lets the SVG load the Geist font from node_modules
  '--force-device-scale-factor=1',
  '--window-size=1200,630',
  '--virtual-time-budget=2000', // wait for the font before taking the picture
  `--screenshot=${png}`,
  pathToFileURL(svg).href,
])

const bytes = statSync(png).size
console.log(`public/og-image.png: ${Math.round(bytes / 1024)} KB`)
if (bytes > MAX_BYTES) {
  console.error('Too big: keep it under 300 KB (fewer details or colours in the SVG)')
  process.exit(1)
}
