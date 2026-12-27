export type TeamType = 'red' | 'white' | 'special'

export type AspectRatio = '4:5' | '1:1' | '9:16'

export type CountMode = 'plusOne' | 'past'

export type SortMode = 'kana' | 'appearances' | 'order'

export type GojuonRow =
  | 'all'
  | 'あ'
  | 'か'
  | 'さ'
  | 'た'
  | 'な'
  | 'は'
  | 'ま'
  | 'や'
  | 'ら'
  | 'わ'

export type GenreTag =
  | 'J-POP'
  | '演歌・歌謡曲'
  | 'アイドル'
  | 'バンド'
  | 'K-POP'
  | 'アニソン'

export type EraTag = '昭和' | '平成' | '令和'

export type TrendFilter = 'all' | 'debut' | 'regular' | 'veteran'

export interface ArtistMaster {
  id: string
  name: string
  kana: string
  aliases?: string[]
  defaultTeam: TeamType
  /** 2025年（第76回）終了時点の紅白出場回数（未出場は0） */
  pastAppearances: number
  genres: GenreTag[]
  eras: EraTag[]
  /** 特別企画や男女混成などの補足メモ（任意） */
  note?: string
}

export interface SongMaster {
  id: string
  title: string
  kana: string
  aliases?: string[]
  artistId: string
  artistName: string
  genres: GenreTag[]
  eras: EraTag[]
}

export interface SelectedEntry {
  /** スロット固有ID */
  entryId: string
  /** マスターのartistId（自由入力の場合はnull） */
  artistId: string | null
  artistName: string
  artistKana: string
  team: TeamType
  /** 過去出場回数（0 = 初出場扱い） */
  pastAppearances: number
  /** 選択曲名（空文字なら歌手のみ表示） */
  songTitle: string
  /** カバー曲の場合の原曲歌手名（空文字ならオリジナル曲） */
  coverOriginalArtist: string
  /** 自由入力歌手かどうか */
  isCustomArtist?: boolean
  /** 登録順連番 */
  addedOrder: number
}

export interface PosterSettings {
  title: string
  authorName: string
  snsId: string
  showSongs: boolean
  countMode: CountMode
  sortMode: SortMode
  aspectRatio: AspectRatio
  createdYearMonth: string
}

export interface GasTeamItem {
  artistName: string
  displayCount: string
  pastAppearances: number
  songTitle: string
  coverOriginalArtist: string
  isCustomArtist: boolean
}

export interface GasSubmissionPayload {
  submittedAt: string
  title: string
  authorName: string
  snsId: string
  showSongs: boolean
  countMode: CountMode
  aspectRatio: AspectRatio
  redTeam: GasTeamItem[]
  whiteTeam: GasTeamItem[]
  specialTeam: GasTeamItem[]
  totalCount: number
}

export interface GasSubmitResult {
  status: 'sent' | 'skipped_no_endpoint' | 'skipped_cooldown' | 'skipped_duplicate' | 'error'
  message: string
}
