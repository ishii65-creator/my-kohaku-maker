import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Eye,
  PenLine,
  RotateCcw,
  Settings,
  Sparkles,
  Wand2,
} from 'lucide-react'
import {
  DEFAULT_TITLE,
  MAX_TOTAL_ENTRIES,
  TEAM_LABELS,
  TEAM_LIMITS,
} from './config'
import artistsJson from './data/artists.json'
import songsJson from './data/songs.json'
import { ArtistPicker } from './components/ArtistPicker'
import { KohakuPoster } from './components/KohakuPoster'
import { PosterPreviewPane } from './components/PosterPreviewPane'
import { SelectedLineup } from './components/SelectedLineup'
import { SettingsPanel } from './components/SettingsPanel'
import { SongPickerModal } from './components/SongPickerModal'
import type {
  ArtistMaster,
  PosterSettings,
  SelectedEntry,
  SongMaster,
  TeamType,
} from './types/kohaku'
import { getCurrentYearMonthJa, sortEntries } from './utils/kohaku'

const STORAGE_KEY = 'my-kohaku-maker-77th-v1'

const ARTISTS = artistsJson as ArtistMaster[]
const SONGS = songsJson as SongMaster[]

type EditorTab = TeamType | 'settings'

interface ToastState {
  id: number
  message: string
  tone: 'success' | 'info' | 'error'
}

interface SongModalTarget {
  mode: 'add' | 'edit'
  artistId: string | null
  artistName: string
  artistKana: string
  pastAppearances: number
  team: TeamType
  entryId?: string
  initialSongTitle: string
  initialCoverOriginalArtist: string
}

function createDefaultSettings(): PosterSettings {
  return {
    title: DEFAULT_TITLE,
    authorName: '',
    snsId: '',
    showSongs: true,
    countMode: 'plusOne',
    sortMode: 'kana',
    aspectRatio: '4:5',
    createdYearMonth: getCurrentYearMonthJa(),
  }
}

function loadSavedState(): {
  entries: SelectedEntry[]
  settings: PosterSettings
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { entries: [], settings: createDefaultSettings() }
    }
    const parsed = JSON.parse(raw) as {
      entries?: SelectedEntry[]
      settings?: Partial<PosterSettings>
    }
    return {
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      settings: { ...createDefaultSettings(), ...(parsed.settings ?? {}) },
    }
  } catch {
    return { entries: [], settings: createDefaultSettings() }
  }
}

/**
 * 動作確認・初期イメージ体験用のサンプルラインナップ（紅21・白22・特4のフル枠構成）
 */
function buildSampleEntries(): SelectedEntry[] {
  const sampleRedIds = [
    'aiko',
    'aimyon',
    'illit',
    'ado',
    'ikura-lilas',
    'ishikawa-sayuri',
    'akb48',
    'aespa',
    'candy-tune',
    'sakamoto-fuyumi',
    'sakurazaka46',
    'shiina-ringo',
    'superfly',
    'suisou-tuki',
    'chanmina',
    'tendo-yoshimi',
    'nogizaka46',
    'hana',
    'fruits-zipper',
    'misia',
    'yoasobi',
  ]
  const sampleWhiteIds = [
    'andteam',
    'official-higedandism',
    'omoinotake',
    'king-gnu',
    'king-and-prince',
    'creepy-nuts',
    'go-hiromi',
    'kocchi-no-kento',
    'sakanaction',
    'junretsu',
    'sixtones',
    'snow-man',
    'da-ice',
    'number-i',
    'niihama-leon',
    'vaundy',
    'be-first',
    'fukuyama-masaharu',
    'fujii-kaze',
    'hoshino-gen',
    'mrs-green-apple',
    'yonezu-kenshi',
  ]
  const sampleSpecialIds = [
    'southern-all-stars',
    'bz',
    'hikawa-kiyoshi',
    'yuming',
  ]

  const artistById = new Map(ARTISTS.map((a) => [a.id, a]))
  const songByArtistId = new Map<string, SongMaster>()
  SONGS.forEach((s) => {
    if (!songByArtistId.has(s.artistId)) {
      songByArtistId.set(s.artistId, s)
    }
  })

  const entries: SelectedEntry[] = []
  let order = 1

  const pushTeam = (ids: string[], team: TeamType) => {
    ids.slice(0, TEAM_LIMITS[team]).forEach((id) => {
      const artist = artistById.get(id)
      if (!artist) return
      const song = songByArtistId.get(id)
      entries.push({
        entryId: `sample-${team}-${id}-${order}`,
        artistId: artist.id,
        artistName: artist.name,
        artistKana: artist.kana,
        team,
        pastAppearances: artist.pastAppearances,
        songTitle: song ? song.title : '',
        coverOriginalArtist: '',
        isCustomArtist: false,
        addedOrder: order++,
      })
    })
  }

  pushTeam(sampleRedIds, 'red')
  pushTeam(sampleWhiteIds, 'white')
  pushTeam(sampleSpecialIds, 'special')
  return entries
}

export function App() {
  const initial = useMemo(() => loadSavedState(), [])
  const [entries, setEntries] = useState<SelectedEntry[]>(initial.entries)
  const [settings, setSettings] = useState<PosterSettings>(initial.settings)
  const [activeTab, setActiveTab] = useState<EditorTab>('red')
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit')
  const [songModal, setSongModal] = useState<SongModalTarget | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ entries, settings })
      )
    } catch {
      // ignore storage quota errors
    }
  }, [entries, settings])

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'info') => {
      const id = Date.now()
      setToast({ id, message, tone })
      window.setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev))
      }, 3400)
    },
    []
  )

  const redEntries = useMemo(
    () => entries.filter((e) => e.team === 'red'),
    [entries]
  )
  const whiteEntries = useMemo(
    () => entries.filter((e) => e.team === 'white'),
    [entries]
  )
  const specialEntries = useMemo(
    () => entries.filter((e) => e.team === 'special'),
    [entries]
  )

  const getTeamEntries = (team: TeamType) =>
    team === 'red'
      ? redEntries
      : team === 'white'
        ? whiteEntries
        : specialEntries

  const nextAddedOrder = () =>
    entries.reduce((max, item) => Math.max(max, item.addedOrder), 0) + 1

  const addEntry = (newEntry: Omit<SelectedEntry, 'entryId' | 'addedOrder'>) => {
    const teamList = getTeamEntries(newEntry.team)
    const limit = TEAM_LIMITS[newEntry.team]
    if (teamList.length >= limit) {
      showToast(
        `${TEAM_LABELS[newEntry.team]}の上限（${limit}組）に達しています。先に削除してください。`,
        'error'
      )
      return false
    }

    const created: SelectedEntry = {
      ...newEntry,
      entryId: `${newEntry.team}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      addedOrder: nextAddedOrder(),
    }
    setEntries((prev) => [...prev, created])
    showToast(
      `${TEAM_LABELS[newEntry.team]}に「${newEntry.artistName}」を追加しました`,
      'success'
    )
    return true
  }

  const handleQuickAddArtist = (artist: ArtistMaster) => {
    if (activeTab === 'settings') return
    addEntry({
      artistId: artist.id,
      artistName: artist.name,
      artistKana: artist.kana,
      team: activeTab,
      pastAppearances: artist.pastAppearances,
      songTitle: '',
      coverOriginalArtist: '',
      isCustomArtist: false,
    })
  }

  const handleOpenAddWithSong = (artist: ArtistMaster) => {
    if (activeTab === 'settings') return
    setSongModal({
      mode: 'add',
      artistId: artist.id,
      artistName: artist.name,
      artistKana: artist.kana,
      pastAppearances: artist.pastAppearances,
      team: activeTab,
      initialSongTitle: '',
      initialCoverOriginalArtist: '',
    })
  }

  const handleOpenEditSong = (entry: SelectedEntry) => {
    setSongModal({
      mode: 'edit',
      artistId: entry.artistId,
      artistName: entry.artistName,
      artistKana: entry.artistKana,
      pastAppearances: entry.pastAppearances,
      team: entry.team,
      entryId: entry.entryId,
      initialSongTitle: entry.songTitle,
      initialCoverOriginalArtist: entry.coverOriginalArtist,
    })
  }

  const handleSongModalSelect = (
    songTitle: string,
    coverOriginalArtist: string
  ) => {
    if (!songModal) return
    if (songModal.mode === 'add') {
      addEntry({
        artistId: songModal.artistId,
        artistName: songModal.artistName,
        artistKana: songModal.artistKana,
        team: songModal.team,
        pastAppearances: songModal.pastAppearances,
        songTitle,
        coverOriginalArtist,
        isCustomArtist: songModal.artistId === null,
      })
    } else if (songModal.entryId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.entryId === songModal.entryId
            ? { ...item, songTitle, coverOriginalArtist }
            : item
        )
      )
      showToast(`「${songModal.artistName}」の曲名を更新しました`, 'success')
    }
    setSongModal(null)
  }

  const handleAddCustomArtist = (params: {
    artistName: string
    artistKana: string
    pastAppearances: number
    songTitle: string
    coverOriginalArtist: string
  }) => {
    if (activeTab === 'settings') return
    addEntry({
      artistId: null,
      artistName: params.artistName,
      artistKana: params.artistKana,
      team: activeTab,
      pastAppearances: params.pastAppearances,
      songTitle: params.songTitle,
      coverOriginalArtist: params.coverOriginalArtist,
      isCustomArtist: true,
    })
  }

  const handleRemoveEntry = (entryId: string) => {
    setEntries((prev) => prev.filter((item) => item.entryId !== entryId))
  }

  const handleMoveEntry = (entryId: string, direction: 'up' | 'down') => {
    const target = entries.find((e) => e.entryId === entryId)
    if (!target) return

    // 現在の表示順をそのまま登録順に固定した上で上下入れ替え
    const currentTeamSorted = sortEntries(
      getTeamEntries(target.team),
      settings.sortMode
    )
    const idx = currentTeamSorted.findIndex((e) => e.entryId === entryId)
    if (idx === -1) return
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= currentTeamSorted.length) return

    const reordered = [...currentTeamSorted]
    ;[reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]]

    const orderMap = new Map<string, number>()
    reordered.forEach((item, i) => orderMap.set(item.entryId, i + 1))

    setEntries((prev) =>
      prev.map((item) =>
        orderMap.has(item.entryId)
          ? { ...item, addedOrder: orderMap.get(item.entryId)! }
          : item
      )
    )

    if (settings.sortMode !== 'order') {
      setSettings((prev) => ({ ...prev, sortMode: 'order' }))
      showToast('並び順を「登録順」に切り替えました', 'info')
    }
  }

  const handleLoadSample = () => {
    setEntries(buildSampleEntries())
    showToast('フル枠（紅21・白22・特別4）のサンプルを読み込みました！', 'success')
  }

  const handleClearAll = () => {
    if (entries.length === 0) return
    if (!window.confirm('登録済みの歌手リストをすべてクリアしますか？')) return
    setEntries([])
    showToast('リストをクリアしました', 'info')
  }

  const handleUpdateSettings = (patch: Partial<PosterSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const totalCount = entries.length

  // A4印刷時（横幅約190mm = ~718px, 高さ277mm = ~1046px）に1枚へ収まる倍率
  const printScale =
    settings.aspectRatio === '9:16'
      ? 0.78
      : settings.aspectRatio === '1:1'
        ? 0.78
        : 0.88

  return (
    <div className="min-h-screen bg-[#f6f2e9] text-stone-900">
      {/* 画面UI（印刷時は非表示） */}
      <div className="no-print flex min-h-screen flex-col">
        {/* トップバー */}
        <header className="sticky top-0 z-30 border-b border-amber-200/80 bg-[#fffdf7]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#cf1e38] bg-[#fff3f5] font-serif-jp text-sm font-extrabold text-[#c81632]">
                  紅
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#96a1b0] bg-[#f4f6f9] font-serif-jp text-sm font-extrabold text-[#475365]">
                  白
                </span>
              </div>
              <div>
                <h1 className="font-serif-jp text-sm font-extrabold tracking-wide text-stone-900 sm:text-base">
                  マイ紅白メーカー
                </h1>
                <p className="hidden text-[11px] text-stone-500 sm:block">
                  自分だけの第77回 NHK紅白歌合戦 出場歌手一覧を作成・SNSシェア
                </p>
              </div>
            </div>

            {/* 常時表示の組数カウンター */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-800">
                紅組 {redEntries.length}/{TEAM_LIMITS.red}
              </span>
              <span className="rounded-full bg-slate-200 px-2.5 py-1 text-slate-800">
                白組 {whiteEntries.length}/{TEAM_LIMITS.white}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900">
                特別企画 {specialEntries.length}/{TEAM_LIMITS.special}
              </span>
              <span className="hidden rounded-full bg-stone-800 px-2.5 py-1 text-white md:inline-block">
                計 {totalCount}/{MAX_TOTAL_ENTRIES}組
              </span>
            </div>

            {/* 便利アクション */}
            <div className="flex items-center gap-1.5">
              <button
                id="btn-load-sample"
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>サンプル読込</span>
              </button>
              <button
                id="btn-clear-all"
                type="button"
                disabled={entries.length === 0}
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">クリア</span>
              </button>
            </div>
          </div>

          {/* モバイル用 編集／プレビュー切替タブ */}
          <div className="grid grid-cols-2 border-t border-stone-200 bg-stone-50 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView('edit')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition ${
                mobileView === 'edit'
                  ? 'border-b-2 border-rose-600 bg-white text-rose-700'
                  : 'text-stone-500'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>歌手・曲を選ぶ</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView('preview')}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold transition ${
                mobileView === 'preview'
                  ? 'border-b-2 border-rose-600 bg-white text-rose-700'
                  : 'text-stone-500'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>プレビュー・出力 ({totalCount})</span>
            </button>
          </div>
        </header>

        {/* メインコンテンツ（デスクトップ2ペイン／モバイル切替） */}
        <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-5 px-3 py-4 sm:px-5 lg:grid-cols-12">
          {/* 左ペイン：編集エリア */}
          <section
            className={`space-y-4 lg:col-span-6 xl:col-span-6 ${
              mobileView === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* 編集タブ（紅組 / 白組 / 特別企画 / タイトル・設定） */}
            <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('red')}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'red'
                    ? 'bg-gradient-to-r from-[#cf1f3a] to-[#e7425b] text-white shadow-xs'
                    : 'text-stone-600 hover:bg-rose-50/70'
                }`}
              >
                <span>紅組</span>
                <span className="mt-0.5 text-[10px] opacity-90">
                  {redEntries.length}/{TEAM_LIMITS.red}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('white')}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'white'
                    ? 'bg-gradient-to-r from-slate-600 to-slate-700 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-slate-100'
                }`}
              >
                <span>白組</span>
                <span className="mt-0.5 text-[10px] opacity-90">
                  {whiteEntries.length}/{TEAM_LIMITS.white}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('special')}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'special'
                    ? 'bg-gradient-to-r from-[#b88b35] to-[#d5ac56] text-white shadow-xs'
                    : 'text-stone-600 hover:bg-amber-50'
                }`}
              >
                <span>特別企画</span>
                <span className="mt-0.5 text-[10px] opacity-90">
                  {specialEntries.length}/{TEAM_LIMITS.special}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'settings'
                    ? 'bg-stone-800 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Settings className="h-3.5 w-3.5" />
                  <span>設定</span>
                </span>
                <span className="mt-0.5 text-[10px] opacity-80">タイトル等</span>
              </button>
            </div>

            {activeTab === 'settings' ? (
              <SettingsPanel
                settings={settings}
                onChange={handleUpdateSettings}
              />
            ) : (
              <div className="space-y-4">
                {/* 登録済みリスト（並び替え・曲編集・削除） */}
                <SelectedLineup
                  activeTeam={activeTab}
                  entries={getTeamEntries(activeTab)}
                  countMode={settings.countMode}
                  sortMode={settings.sortMode}
                  onEditSong={handleOpenEditSong}
                  onRemove={handleRemoveEntry}
                  onMove={handleMoveEntry}
                />

                {/* 歌手検索・選択・自由入力 */}
                <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-xs sm:p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
                      <Sparkles className="h-4 w-4 text-amber-600" />
                      <span>{TEAM_LABELS[activeTab]}の歌手を検索・追加</span>
                    </h2>
                    <span className="text-[11px] font-semibold text-stone-500">
                      残り {Math.max(0, TEAM_LIMITS[activeTab] - getTeamEntries(activeTab).length)} 枠
                    </span>
                  </div>

                  <ArtistPicker
                    activeTeam={activeTab}
                    currentTeamCount={getTeamEntries(activeTab).length}
                    allSelectedEntries={entries}
                    artists={ARTISTS}
                    countMode={settings.countMode}
                    onQuickAddArtist={handleQuickAddArtist}
                    onAddArtistWithSong={handleOpenAddWithSong}
                    onAddCustomArtist={handleAddCustomArtist}
                  />
                </div>
              </div>
            )}
          </section>

          {/* 右ペイン：リアルタイムプレビュー＆出力・シェア */}
          <aside
            className={`lg:col-span-6 xl:col-span-6 ${
              mobileView === 'edit' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="lg:sticky lg:top-[76px]">
              <PosterPreviewPane
                redEntries={redEntries}
                whiteEntries={whiteEntries}
                specialEntries={specialEntries}
                settings={settings}
                onChangeSettings={handleUpdateSettings}
                onToast={showToast}
              />
            </div>
          </aside>
        </main>

        {/* フッター */}
        <footer className="mt-6 border-t border-amber-200/70 bg-[#fffdf7] py-4 text-center text-[11px] text-stone-500">
          <p>
            マイ紅白メーカー — 自分だけの第77回 NHK紅白歌合戦 出場歌手一覧作成ツール（非公式ファンツール）
          </p>
        </footer>
      </div>

      {/* A4縦1枚 印刷・PDF出力専用レイヤー */}
      <div className="print-only-poster-wrapper hidden">
        <div
          className="print-only-poster-scale"
          style={{ transform: `scale(${printScale})` }}
        >
          <KohakuPoster
            redEntries={redEntries}
            whiteEntries={whiteEntries}
            specialEntries={specialEntries}
            settings={settings}
          />
        </div>
      </div>

      {/* 楽曲選択・カバー曲モーダル */}
      {songModal && (
        <SongPickerModal
          isOpen={true}
          artistId={songModal.artistId}
          artistName={songModal.artistName}
          initialSongTitle={songModal.initialSongTitle}
          initialCoverOriginalArtist={songModal.initialCoverOriginalArtist}
          allSongs={SONGS}
          onSelect={handleSongModalSelect}
          onClose={() => setSongModal(null)}
        />
      )}

      {/* トースト通知 */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2.5 text-xs font-bold shadow-lg ${
            toast.tone === 'success'
              ? 'bg-emerald-700 text-white'
              : toast.tone === 'error'
                ? 'bg-rose-700 text-white'
                : 'bg-stone-900 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
