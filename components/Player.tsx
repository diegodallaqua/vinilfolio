'use client'

import Image from 'next/image'
import { useRef, useState, type ChangeEvent, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import type { Dictionary } from '@/content/dictionary'
import type { Song } from '@/lib/songs'
import coverArt from '@/public/images/curto-circuito.webp'
import { Dots, PauseIcon, PlayIcon, SkipIcon } from './Icons'
import { Record } from './Record'
import s from './Player.module.css'

type Props = { labels: Dictionary['player']; songs: Song[] }

/** 185 vira "3:05". */
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * Barra de música presa ao pé da janela: o disco do topo da página em miniatura
 * e, ao lado dele, a música como uma faixa das listas do site, com a posição na
 * linha de baixo. Fica no layout raiz, fora das páginas, para o som continuar ao
 * navegar. Nenhuma música é baixada antes do primeiro play.
 */
export function Player({ labels, songs }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const [index, setIndex] = useState(0)
  const [state, setState] = useState({ playing: false, failed: false, time: 0, duration: 0 })
  const { playing, failed, time, duration } = state
  const position = `${clock(time)} / ${clock(duration)}`

  const song = songs[index]
  if (!song) return null

  /** A barra só mostra o estado do elemento de áudio, que também muda por fora dela (fone, tela de bloqueio). */
  const sync = () => {
    const { paused, error, currentTime, duration } = audio.current!
    setState({ playing: !paused && !error, failed: !!error, time: currentTime, duration: duration || 0 })
  }

  // Trocar de música no meio do carregamento também rejeita a promessa; a falha de verdade chega ao `onError`.
  const play = () => audio.current!.play().catch(() => {})

  const toggle = () => {
    if (playing) {
      audio.current!.pause()
    } else {
      // Uma música que falhou só toca se for recarregada.
      if (failed) audio.current!.load()
      play()
    }
  }

  /** Avança ou volta na lista, que recomeça nas pontas. */
  const skip = (step: 1 | -1) => {
    // O navegador só aceita o play dentro do clique, então a troca de música não espera o próximo render.
    flushSync(() => setIndex((index + step + songs.length) % songs.length))
    // Com uma música só, ela volta ao começo.
    audio.current!.currentTime = 0
    play()
  }

  const seek = (event: ChangeEvent<HTMLInputElement>) => {
    audio.current!.currentTime = event.target.valueAsNumber
    sync()
  }

  return (
    <aside className={`page ${s.player}`} aria-label={labels.title} data-player={playing ? 'playing' : 'paused'}>
      <Record
        className={s.record}
        front={
          <>
            <Image src={coverArt} alt="" fill placeholder="blur" sizes="64px" />
            <Dots className={s.dots} />
          </>
        }
      />
      <div className={s.text} role="status">
        <p className={s.title}>{song.title}</p>
        <p className={s.artist}>{failed ? labels.error : (song.artist ?? labels.title)}</p>
      </div>
      {duration > 0 && <p className={s.time}>{position}</p>}
      <input
        type="range"
        className={s.seek}
        aria-label={labels.seek}
        aria-valuetext={position}
        max={duration}
        step="any"
        value={time}
        style={{ '--played': `${duration && (time / duration) * 100}%` } as CSSProperties}
        onChange={seek}
      />
      <div className={s.keys}>
        <button type="button" onClick={() => skip(-1)}>
          <SkipIcon back />
          <span className="visually-hidden">{labels.previous}</span>
        </button>
        <button type="button" data-tone="solid" onClick={toggle}>
          {playing ? <PauseIcon /> : <PlayIcon />}
          <span className="visually-hidden">{playing ? labels.pause : labels.play}</span>
        </button>
        <button type="button" onClick={() => skip(1)}>
          <SkipIcon />
          <span className="visually-hidden">{labels.next}</span>
        </button>
      </div>
      <audio
        ref={audio}
        src={song.src}
        preload="none"
        onPlay={sync}
        onPause={sync}
        onError={sync}
        onTimeUpdate={sync}
        onDurationChange={sync}
        onEnded={() => skip(1)}
      />
    </aside>
  )
}
