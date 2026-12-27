import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export type Song = { title: string; artist?: string; src: string }

const folder = join(process.cwd(), 'public/songs')

/** "01 - Artista - Título.mp3": o artista e o número, que só define a ordem, são opcionais. */
const fileName = /^(?:\d+(?:\.| -) *)?(?:(.+?) - )?(.+)\.(?:mp3|m4a|aac|ogg|opus|flac|wav)$/i

/** As músicas de `public/songs`, na ordem dos nomes dos arquivos. */
export function getSongs(): Song[] {
  if (!existsSync(folder)) return []

  return readdirSync(folder)
    .sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }))
    .flatMap((file) => {
      const [, artist, title] = file.match(fileName) ?? []
      return title ? [{ title, artist, src: `/songs/${encodeURIComponent(file)}` }] : []
    })
}
