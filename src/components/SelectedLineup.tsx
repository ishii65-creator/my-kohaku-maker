import React from 'react'
import { ArrowDown, ArrowUp, Music, Trash2 } from 'lucide-react'
import { TEAM_LABELS, TEAM_LIMITS } from '../config'
import type {
  CountMode,
  SelectedEntry,
  SortMode,
  TeamType,
} from '../types/kohaku'
import { formatAppearanceCount, sortEntries } from '../utils/kohaku'

interface SelectedLineupProps {
  activeTeam: TeamType
  entries: SelectedEntry[]
  countMode: CountMode
  sortMode: SortMode
  onEditSong: (entry: SelectedEntry) => void
  onRemove: (entryId: string) => void
  onMove: (entryId: string, direction: 'up' | 'down') => void
}

export const SelectedLineup: React.FC<SelectedLineupProps> = ({
  activeTeam,
  entries,
  countMode,
  sortMode,
  onEditSong,
  onRemove,
  onMove,
}) => {
  const limit = TEAM_LIMITS[activeTeam]
  const displayed = sortEntries(entries, sortMode)

  const badgeClass =
    activeTeam === 'red'
      ? 'bg-rose-100 text-rose-800'
      : activeTeam === 'white'
        ? 'bg-slate-200 text-slate-800'
        : 'bg-amber-100 text-amber-900'

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-stone-100 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-bold text-stone-800">
            登録済みの{TEAM_LABELS[activeTeam]}
          </h3>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}>
            {entries.length}/{limit}組
          </span>
        </div>
        {sortMode !== 'order' && entries.length > 1 && (
          <span className="text-[10px] text-stone-400">
            ↑↓で並び替えると自動で「登録順」表示になります
          </span>
        )}
      </div>

      {displayed.length === 0 ? (
        <div className="px-4 py-6 text-center text-xs text-stone-400">
          まだ{TEAM_LABELS[activeTeam]}が登録されていません。下の検索から追加してください。
        </div>
      ) : (
        <ul className="kohaku-scroll max-h-60 divide-y divide-stone-100 overflow-y-auto">
          {displayed.map((entry, idx) => {
            const countLabel = formatAppearanceCount(
              entry.pastAppearances,
              countMode
            )
            return (
              <li
                key={entry.entryId}
                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-stone-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 shrink-0 text-center text-[10px] font-bold text-stone-400">
                      {idx + 1}
                    </span>
                    <span className="truncate text-xs font-bold text-stone-900">
                      {entry.artistName}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-stone-500">
                      ({countLabel})
                    </span>
                  </div>
                  <div className="mt-0.5 pl-5 text-[11px] text-stone-500">
                    {entry.songTitle ? (
                      <span className="truncate">
                        ♪ {entry.songTitle}
                        {entry.coverOriginalArtist
                          ? `（原曲：${entry.coverOriginalArtist}）`
                          : ''}
                      </span>
                    ) : (
                      <span className="text-stone-400">曲名未設定（歌手のみ）</span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditSong(entry)}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[10px] font-bold text-stone-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-900"
                    title="曲名・カバー曲を変更"
                  >
                    <Music className="h-3 w-3" />
                    <span>{entry.songTitle ? '曲変更' : '曲設定'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMove(entry.entryId, 'up')}
                    className="rounded p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30"
                    aria-label={`${entry.artistName}を上に移動`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === displayed.length - 1}
                    onClick={() => onMove(entry.entryId, 'down')}
                    className="rounded p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30"
                    aria-label={`${entry.artistName}を下に移動`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(entry.entryId)}
                    className="rounded p-1 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`${entry.artistName}を削除`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
