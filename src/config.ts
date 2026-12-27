import type { AspectRatio, TeamType } from './types/kohaku'

/**
 * 枠数の上限仕様（添付画像18246.jpg準拠）
 */
export const TEAM_LIMITS: Record<TeamType, number> = {
  red: 21,
  white: 22,
  special: 4,
} as const

export const MAX_TOTAL_ENTRIES =
  TEAM_LIMITS.red + TEAM_LIMITS.white + TEAM_LIMITS.special // 47

export const TEAM_LABELS: Record<TeamType, string> = {
  red: '紅組',
  white: '白組',
  special: '特別企画',
} as const

/**
 * 過去出場回数データの基準時点
 */
export const APPEARANCE_DATA_BASELINE = '2025年（第76回）終了時点基準'

/**
 * Google Apps Script WebアプリURL
 * 環境変数 VITE_GAS_ENDPOINT を優先し、未設定の場合は下のフォールバック定数を使用します。
 */
const FALLBACK_GAS_ENDPOINT = ''

export const GAS_ENDPOINT: string =
  (import.meta.env.VITE_GAS_ENDPOINT as string | undefined)?.trim() ||
  FALLBACK_GAS_ENDPOINT

/**
 * スパム防止クールダウン（ミリ秒）
 */
export const GAS_COOLDOWN_MS = 10_000

/**
 * 入力文字数制限
 */
export const INPUT_LIMITS = {
  title: 40,
  authorName: 20,
  snsId: 20,
  artistName: 36,
  songTitle: 50,
  coverOriginalArtist: 36,
} as const

/**
 * 比率別の仮想キャンバスサイズ（px）
 * html-to-image の pixelRatio: 2.5 で出力すると 1800px〜3200px クラスの高画質PNGになります。
 */
export const ASPECT_RATIO_DIMENSIONS: Record<
  AspectRatio,
  { width: number; height: number; label: string; sublabel: string }
> = {
  '4:5': {
    width: 800,
    height: 1000,
    label: '4:5',
    sublabel: 'X・Bluesky最適',
  },
  '1:1': {
    width: 900,
    height: 900,
    label: '1:1',
    sublabel: '正方形',
  },
  '9:16': {
    width: 720,
    height: 1280,
    label: '9:16',
    sublabel: 'ストーリー・壁紙',
  },
}

export const DEFAULT_TITLE = '第77回 NHK 紅 白 歌合戦'
export const DEFAULT_SUBTITLE = '出場歌手一覧'
export const HASHTAG_BADGE = '#マイ紅白メーカー'
export const SHARE_HASHTAGS = '#マイ紅白メーカー #紅白歌合戦2026'
