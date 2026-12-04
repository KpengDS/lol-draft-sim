import { useState } from 'react'
import { DDRAGON_VERSION } from '../data/ddragonVersion.js'

const SIZE_CLASSES = {
  xs: 'h-8 w-8 text-[10px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-sm',
}

function getInitials(name) {
  const words = name.replace(/['.]/g, ' ').trim().split(/\s+/)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

export default function ChampionAvatar({
  champion,
  size = 'md',
  className = '',
  dimmed = false,
}) {
  const [failedId, setFailedId] = useState(null)

  if (!champion) return null

  const showFallback = failedId === champion.id
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md
  const iconUrl = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${champion.id}.png`

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-md border border-slate-700/80 bg-slate-800 flex items-center justify-center font-bold tracking-tight text-slate-200 select-none ${sizeClass} ${dimmed ? 'opacity-35 grayscale' : ''} ${className}`}
    >
      {showFallback ? (
        <span>{getInitials(champion.name)}</span>
      ) : (
        <img
          src={iconUrl}
          alt={champion.name}
          loading="lazy"
          className="h-full w-full object-cover scale-105"
          onError={() => setFailedId(champion.id)}
        />
      )}
    </div>
  )
}
