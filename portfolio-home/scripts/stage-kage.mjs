import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('..', import.meta.url))
const siteRoot = fileURLToPath(new URL('../..', import.meta.url))
const packageRoot = dirname(fileURLToPath(import.meta.resolve('@designcodeio/threeui/package.json')))
const expected = JSON.parse(await readFile(join(here, 'scripts/kage-assets.json'), 'utf8'))

// Check all inputs before replacing public assets.
const assets = await Promise.all(Object.entries(expected).map(async ([path, hash]) => {
  const source = join(packageRoot, 'lib-dist/assets', path)
  const bytes = await readFile(source)
  const actual = createHash('sha256').update(bytes).digest('hex')
  if (actual !== hash) throw new Error(`ThreeUI Kage checksum mismatch for ${path}`)
  return { path, bytes }
}))

for (const { path, bytes } of assets) {
  const target = join(siteRoot, path)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, bytes)
}

for (const notice of ['LICENSE', 'ASSET-LICENSES.md', 'FONT-LICENSES.md', 'THIRD_PARTY_NOTICES.md']) {
  await copyFile(join(packageRoot, notice), join(siteRoot, 'landing-pages', 'THREEUI-' + notice))
}

await copyFile(join(here, 'dist-kage/kage.html'), join(siteRoot, 'kage.html'))
const bundled = await readFile(join(here, 'dist-kage/kage.html'), 'utf8')
for (const match of bundled.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)) {
  await copyFile(join(here, 'dist-kage', match[1]), join(siteRoot, match[1]))
}
