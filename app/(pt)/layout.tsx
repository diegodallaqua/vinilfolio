import type { ReactNode } from 'react'
import { RootDocument } from '@/components/RootDocument'
import { getDictionary } from '@/content/dictionary'
import { getSongs } from '@/lib/songs'
import { themeViewport } from '@/lib/theme'
import '../globals.css'
// Depois do CSS global, para o da barra prevalecer.
import { Player } from '@/components/Player'

export const viewport = themeViewport

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RootDocument locale="pt">
      {children}
      <Player labels={getDictionary('pt').player} songs={getSongs()} />
    </RootDocument>
  )
}
