import React, { useMemo, useState } from 'react'
import { Disc3, Music, Search, Sparkles, X } from 'lucide-react'
import { INPUT_LIMITS } from '../config'
import type { GojuonRow, SongMaster } from '../types/kohaku'
import { sanitizeText } from '../utils/kohaku'
import { GOJUON_TABS, getGojuonRow, songMatchesQuery } from '../utils/normalize'

interface SongPickerModalProps {
  isOpen: boolean
  artistId: string | null
  artistName: string
  initialSongTitle: string
  initialCoverOriginalArtist: string
  allSongs: SongMaster[]
  onSelect: (songTitle: string, coverOriginalArtist: string) => void
  onClose: () => void
}

export const SongPickerModal: React.FC<SongPickerModalProps> = ({
  isOpen,
  artistId,
  artistName,
  initialSongTitle,
  initialCoverOriginalArtist,
  allSongs,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('')
  const [gojuon, setGojuon] = useState<GojuonRow>('all')
  const [customTitle, setCustomTitle] = useState(initialSongTitle)
  const [customCover, setCustomCover] = useState(initialCoverOriginalArtist)

  const artistSongs = useMemo(() => {
    return allSongs.filter(
      (s) =>
        (artistId && s.artistId === artistId) ||
        s.artistName.toLowerCase() === artistName.toLowerCase()
    )
  }, [allSongs, artistId, artistName])

  const filteredAllSongs = useMemo(() => {
    return allSongs.filter((song) => {
      if (gojuon !== 'all' && getGojuonRow(song.kana || song.title) !== gojuon) {
        return false
      }
      return songMatchesQuery(song, query)
    })
  }, [allSongs, gojuon, query])

  if (!isOpen) return null

  const handlePickSong = (song: SongMaster) => {
    const isOwnSong =
      (artistId && song.artistId === artistId) ||
      song.artistName.toLowerCase() === artistName.toLowerCase()
    onSelect(song.title, isOwnSong ? '' : song.artistName)
  }

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = sanitizeText(customTitle, INPUT_LIMITS.songTitle)
    const cleanCover = sanitizeText(customCover, INPUT_LIMITS.coverOriginalArtist)
    onSelect(cleanTitle, cleanTitle ? cleanCover : '')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${artistName}の楽曲選択`}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-200/80 bg-[#fffdf8] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/70 bg-gradient-to-r from-[#fdf7e7] to-[#faf0d7] px-5 py-3.5">
          <div>
            <p className="text-xs font-semibold text-amber-800/90">楽曲・カバー曲の設定</p>
            <h3 className="text-base font-bold text-stone-900 sm:text-lg">
              {artistName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 transition hover:bg-amber-200/50 hover:text-stone-900"
            aria-label="閉じる"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="kohaku-scroll flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* 曲名ナシで登録 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5">
            <span className="text-xs text-stone-600">
              曲名を決めずに「歌手名のみ」で登録・出力することもできます。
            </span>
            <button
              type="button"
              onClick={() => onSelect('', '')}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              曲名ナシ（歌手のみ）にする
            </button>
          </div>

          {/* この歌手の代表曲サジェスト */}
          {artistSongs.length > 0 && (
            <section>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{artistName} の代表曲・人気曲（おすすめ）</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {artistSongs.map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handlePickSong(song)}
                    className="flex items-center justify-between rounded-xl border border-rose-200/80 bg-rose-50/50 px-3.5 py-2.5 text-left transition hover:border-rose-400 hover:bg-rose-50"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-stone-900">
                        {song.title}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {song.genres.join(' / ')}
                      </div>
                    </div>
                    <Music className="ml-2 h-4 w-4 shrink-0 text-rose-500" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 自由入力（オリジナル曲・任意のカバー曲） */}
          <section className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <Disc3 className="h-3.5 w-3.5" />
              <span>自由入力で曲名・カバー表記を設定</span>
            </div>
            <form onSubmit={handleCustomSubmit} className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                    曲名（最大{INPUT_LIMITS.songTitle}文字）
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    maxLength={INPUT_LIMITS.songTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="例：新曲タイトル / 紅白スペシャルメドレー"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                    原曲歌手名（カバー曲の場合のみ・任意）
                  </label>
                  <input
                    type="text"
                    value={customCover}
                    maxLength={INPUT_LIMITS.coverOriginalArtist}
                    onChange={(e) => setCustomCover(e.target.value)}
                    placeholder="例：松田聖子（自動で「原曲：〇〇」と表記）"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700"
                >
                  この内容で決定
                </button>
              </div>
            </form>
          </section>

          {/* 全楽曲検索（カバー曲として選択可能） */}
          <section>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-stone-700">
                全楽曲から探す（別歌手の曲を選ぶとカバー曲として原曲歌手名を自動付与）
              </div>
              <span className="text-[11px] text-stone-500">
                {filteredAllSongs.length}曲
              </span>
            </div>

            <div className="relative mb-2.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="曲名・よみ・原曲歌手で検索（例：まりーごーるど / 糸 / Lemon）"
                className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>

            {/* 五十音タブ */}
            <div className="mb-2.5 flex flex-wrap gap-1">
              {GOJUON_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setGojuon(tab.key)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                    gojuon === tab.key
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="kohaku-scroll max-h-56 divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200 bg-white">
              {filteredAllSongs.length > 0 ? (
                filteredAllSongs.map((song) => {
                  const isOwn =
                    (artistId && song.artistId === artistId) ||
                    song.artistName.toLowerCase() === artistName.toLowerCase()
                  return (
                    <button
                      key={song.id}
                      type="button"
                      onClick={() => handlePickSong(song)}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition hover:bg-amber-50/70"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-stone-900">
                          {song.title}
                        </div>
                        <div className="truncate text-[11px] text-stone-500">
                          原曲：{song.artistName}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isOwn
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isOwn ? '本人の曲' : 'カバーで選択'}
                      </span>
                    </button>
                  )
                })
              ) : (
                <div className="p-6 text-center text-xs text-stone-500">
                  該当する楽曲がありません。上の「自由入力」から任意の曲名を設定できます。
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
