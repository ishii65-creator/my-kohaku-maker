import React, { useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  Music,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react'
import {
  APPEARANCE_DATA_BASELINE,
  INPUT_LIMITS,
  TEAM_LABELS,
  TEAM_LIMITS,
} from '../config'
import type {
  ArtistMaster,
  CountMode,
  EraTag,
  GenreTag,
  GojuonRow,
  SelectedEntry,
  TeamType,
  TrendFilter,
} from '../types/kohaku'
import { formatAppearanceCount, sanitizeText } from '../utils/kohaku'
import {
  GOJUON_TABS,
  artistMatchesQuery,
  getGojuonRow,
  normalizeForSort,
} from '../utils/normalize'

interface ArtistPickerProps {
  activeTeam: TeamType
  currentTeamCount: number
  allSelectedEntries: SelectedEntry[]
  artists: ArtistMaster[]
  countMode: CountMode
  onQuickAddArtist: (artist: ArtistMaster) => void
  onAddArtistWithSong: (artist: ArtistMaster) => void
  onAddCustomArtist: (params: {
    artistName: string
    artistKana: string
    pastAppearances: number
    songTitle: string
    coverOriginalArtist: string
  }) => void
}

const GENRE_OPTIONS: GenreTag[] = [
  'J-POP',
  '演歌・歌謡曲',
  'アイドル',
  'バンド',
  'K-POP',
  'アニソン',
]

const ERA_OPTIONS: EraTag[] = ['昭和', '平成', '令和']

const TREND_OPTIONS: { key: TrendFilter; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'debut', label: '初出場候補' },
  { key: 'regular', label: '常連 (3〜9回)' },
  { key: 'veteran', label: '10回以上' },
]

export const ArtistPicker: React.FC<ArtistPickerProps> = ({
  activeTeam,
  currentTeamCount,
  allSelectedEntries,
  artists,
  countMode,
  onQuickAddArtist,
  onAddArtistWithSong,
  onAddCustomArtist,
}) => {
  const [query, setQuery] = useState('')
  const [gojuon, setGojuon] = useState<GojuonRow>('all')
  const [onlyTeamDefaults, setOnlyTeamDefaults] = useState(true)
  const [selectedGenre, setSelectedGenre] = useState<GenreTag | 'all'>('all')
  const [selectedEra, setSelectedEra] = useState<EraTag | 'all'>('all')
  const [trend, setTrend] = useState<TrendFilter>('all')
  const [pickerSort, setPickerSort] = useState<'kana' | 'appearances'>('kana')

  // 自由入力フォーム状態
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customKana, setCustomKana] = useState('')
  const [customCount, setCustomCount] = useState('')
  const [customSong, setCustomSong] = useState('')
  const [customCover, setCustomCover] = useState('')

  const teamLimit = TEAM_LIMITS[activeTeam]
  const isAtLimit = currentTeamCount >= teamLimit

  const selectedMap = useMemo(() => {
    const map = new Map<string, TeamType>()
    allSelectedEntries.forEach((e) => {
      if (e.artistId) map.set(e.artistId, e.team)
    })
    return map
  }, [allSelectedEntries])

  const filteredArtists = useMemo(() => {
    // 検索語がある場合は他組の歌手も見つかりやすくするため自動で全体検索もカバー
    const enforceTeamDefault = onlyTeamDefaults && !query.trim()

    const list = artists.filter((artist) => {
      if (enforceTeamDefault && artist.defaultTeam !== activeTeam) return false
      if (gojuon !== 'all' && getGojuonRow(artist.kana || artist.name) !== gojuon) {
        return false
      }
      if (selectedGenre !== 'all' && !artist.genres.includes(selectedGenre)) {
        return false
      }
      if (selectedEra !== 'all' && !artist.eras.includes(selectedEra)) {
        return false
      }
      if (trend === 'debut' && artist.pastAppearances !== 0) return false
      if (
        trend === 'regular' &&
        (artist.pastAppearances < 3 || artist.pastAppearances > 9)
      ) {
        return false
      }
      if (trend === 'veteran' && artist.pastAppearances < 10) return false

      return artistMatchesQuery(artist, query)
    })

    return list.sort((a, b) => {
      if (pickerSort === 'appearances' && b.pastAppearances !== a.pastAppearances) {
        return b.pastAppearances - a.pastAppearances
      }
      return normalizeForSort(a.kana, a.name).localeCompare(
        normalizeForSort(b.kana, b.name),
        'ja'
      )
    })
  }, [
    artists,
    activeTeam,
    onlyTeamDefaults,
    query,
    gojuon,
    selectedGenre,
    selectedEra,
    trend,
    pickerSort,
  ])

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isAtLimit) return
    const cleanName = sanitizeText(customName, INPUT_LIMITS.artistName)
    if (!cleanName) return

    const parsedCount =
      customCount.trim() === ''
        ? 0
        : Math.max(0, Math.min(99, parseInt(customCount, 10) || 0))

    onAddCustomArtist({
      artistName: cleanName,
      artistKana: sanitizeText(customKana, INPUT_LIMITS.artistName) || cleanName,
      pastAppearances: parsedCount,
      songTitle: sanitizeText(customSong, INPUT_LIMITS.songTitle),
      coverOriginalArtist: sanitizeText(
        customCover,
        INPUT_LIMITS.coverOriginalArtist
      ),
    })

    setCustomName('')
    setCustomKana('')
    setCustomCount('')
    setCustomSong('')
    setCustomCover('')
    setShowCustomForm(false)
  }

  return (
    <div className="space-y-3">
      {/* 上限到達時のわかりやすい警告メッセージ */}
      {isAtLimit && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>
            {TEAM_LABELS[activeTeam]}の上限の{teamLimit}
            組に達しました。入れ替えるには先に登録済みリストから削除してください。
          </span>
        </div>
      )}

      {/* 検索バー＆自由入力トグル */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            id="artist-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="歌手名・よみ・略称で検索（例：みせす / ひげだん / よあそび）"
            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-8 text-sm shadow-xs focus:border-rose-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700"
              aria-label="検索語をクリア"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowCustomForm((prev) => !prev)}
          disabled={isAtLimit}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          <span>自由入力で追加</span>
        </button>
      </div>

      {/* 自由入力フォーム */}
      {showCustomForm && (
        <form
          onSubmit={handleCustomSubmit}
          className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-amber-950">
              マスターにない歌手を「{TEAM_LABELS[activeTeam]}」へ自由入力で追加
            </h4>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="text-stone-400 hover:text-stone-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                歌手名 <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={INPUT_LIMITS.artistName}
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="例：藤井風 / 推しのアーティスト名"
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                過去出場回数（空欄なら初）
              </label>
              <input
                type="number"
                min={0}
                max={99}
                value={customCount}
                onChange={(e) => setCustomCount(e.target.value)}
                placeholder="0 (初)"
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                よみ（五十音順用・任意）
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.artistName}
                value={customKana}
                onChange={(e) => setCustomKana(e.target.value)}
                placeholder="例：ふじいかぜ"
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                曲名（任意）
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.songTitle}
                value={customSong}
                onChange={(e) => setCustomSong(e.target.value)}
                placeholder="空欄なら歌手のみ"
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                原曲歌手（カバー時のみ）
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.coverOriginalArtist}
                value={customCover}
                onChange={(e) => setCustomCover(e.target.value)}
                placeholder="例：中島みゆき"
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isAtLimit || !customName.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{TEAM_LABELS[activeTeam]}に追加</span>
            </button>
          </div>
        </form>
      )}

      {/* 五十音タブ */}
      <div className="flex flex-wrap gap-1">
        {GOJUON_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setGojuon(tab.key)}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
              gojuon === tab.key
                ? activeTeam === 'red'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : activeTeam === 'white'
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'bg-amber-600 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 絞り込みフィルタ行 */}
      <div className="space-y-2 rounded-xl border border-stone-200/80 bg-stone-50/80 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOnlyTeamDefaults((v) => !v)}
            className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
              onlyTeamDefaults
                ? 'border-stone-700 bg-stone-800 text-white'
                : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
          >
            {onlyTeamDefaults
              ? `${TEAM_LABELS[activeTeam]}の定番候補のみ`
              : '全組の歌手を表示中'}
          </button>

          <select
            aria-label="ジャンル絞り込み"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value as GenreTag | 'all')}
            className="rounded-md border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700"
          >
            <option value="all">ジャンル：すべて</option>
            {GENRE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            aria-label="世代絞り込み"
            value={selectedEra}
            onChange={(e) => setSelectedEra(e.target.value as EraTag | 'all')}
            className="rounded-md border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700"
          >
            <option value="all">世代：すべて</option>
            {ERA_OPTIONS.map((era) => (
              <option key={era} value={era}>
                {era}
              </option>
            ))}
          </select>

          <select
            aria-label="候補一覧の並び順"
            value={pickerSort}
            onChange={(e) => setPickerSort(e.target.value as 'kana' | 'appearances')}
            className="ml-auto rounded-md border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700"
          >
            <option value="kana">五十音順</option>
            <option value="appearances">出場回数が多い順</option>
          </select>
        </div>

        {/* 出場傾向タグ */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap gap-1">
            {TREND_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setTrend(opt.key)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  trend === opt.key
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-stone-500">
            {filteredArtists.length}組ヒット（{APPEARANCE_DATA_BASELINE}）
          </span>
        </div>
      </div>

      {/* 候補リスト */}
      <div className="kohaku-scroll max-h-[380px] divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-xs">
        {filteredArtists.length > 0 ? (
          filteredArtists.map((artist) => {
            const existingTeam = selectedMap.get(artist.id)
            const isSelected = Boolean(existingTeam)
            const displayCount = formatAppearanceCount(
              artist.pastAppearances,
              countMode
            )

            return (
              <div
                key={artist.id}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 transition ${
                  isSelected ? 'bg-stone-50/90' : 'hover:bg-amber-50/40'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-stone-900">
                      {artist.name}
                    </span>
                    <span className="shrink-0 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
                      ({displayCount})
                    </span>
                    {!onlyTeamDefaults && artist.defaultTeam !== activeTeam && (
                      <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        普段は{TEAM_LABELS[artist.defaultTeam]}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-stone-500">
                    <span>{artist.genres.join('・')}</span>
                    <span>/</span>
                    <span>{artist.eras.join('・')}</span>
                  </div>
                </div>

                {isSelected ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <Check className="h-3.5 w-3.5" />
                    {TEAM_LABELS[existingTeam!]}登録済
                  </span>
                ) : (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isAtLimit}
                      onClick={() => onAddArtistWithSong(artist)}
                      title="曲を選んで追加"
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-700 transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Music className="h-3.5 w-3.5 text-amber-600" />
                      <span className="hidden sm:inline">曲付き</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAtLimit}
                      onClick={() => onQuickAddArtist(artist)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition disabled:cursor-not-allowed disabled:opacity-45 ${
                        activeTeam === 'red'
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : activeTeam === 'white'
                            ? 'bg-slate-700 hover:bg-slate-800'
                            : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>追加</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })
        ) : (
          <div className="p-8 text-center">
            <p className="text-xs font-medium text-stone-500">
              条件に一致する歌手が見つかりませんでした。
            </p>
            <button
              type="button"
              onClick={() => {
                setOnlyTeamDefaults(false)
                setGojuon('all')
                setSelectedGenre('all')
                setSelectedEra('all')
                setTrend('all')
              }}
              className="mt-2 text-xs font-bold text-rose-600 underline hover:text-rose-700"
            >
              絞り込みをリセットして全組から探す
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
