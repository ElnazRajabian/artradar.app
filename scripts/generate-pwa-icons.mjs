#!/usr/bin/env node
/**
 * Build PWA icons from the existing Art Radar logo.
 * The logo artwork is not redrawn: black mark pixels stay as they are,
 * placed on the brand cream background.
 */
import { mkdirSync } from 'fs'
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const logoPath = resolve(root, 'public/logo.png')
const outDir = resolve(root, 'public/icons')

const CREAM = { r: 236, g: 227, b: 213, alpha: 1 }

mkdirSync(outDir, { recursive: true })

async function makeIcon(size, filename, { padRatio = 0.18, maskable = false } = {}) {
  const pad = Math.round(size * (maskable ? 0.22 : padRatio))
  const inner = size - pad * 2
  const mark = await sharp(logoPath)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: CREAM,
    },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .png()
    .toFile(resolve(outDir, filename))
}

await makeIcon(180, 'apple-touch-icon.png', { padRatio: 0.16 })
await makeIcon(192, 'icon-192.png')
await makeIcon(512, 'icon-512.png')
await makeIcon(512, 'icon-maskable-512.png', { maskable: true })
await makeIcon(32, 'favicon-32.png', { padRatio: 0.12 })

console.log('Wrote PWA icons to public/icons')
