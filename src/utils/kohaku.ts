import {
  INPUT_LIMITS,
  SHARE_HASHTAGS,
  TEAM_LIMITS,
} from '../config'
import type {
  CountMode,
  PosterSettings,
  SelectedEntry,
  SortMode,
} from '../types/kohaku'
import { normalizeForSort } from './normalize'

function stripControlChars(input: string): string {
  let out = ''
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i)
    if (code >= 0x20 && code !== 0x7f) {
      out += input[i]
    }
  }
  return out
}

/**
 * 制御文字・不要な改行を除去して安全にサニタイズ
 */
export function sanitizeText(value: string, maxLength: number): string {
  return stripControlChars(value)
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

/**
 * X（Twitter）ID を正規化（@なしでも自動付与、許可文字のみ）
 */
export function formatSnsId(raw: string): string {
  const stripped = stripControlChars(raw)
    .replace(/[\s@＠<>]/g, '')
    .replace(/[^a-zA-Z0-9_.-]/g, '')
    .slice(0, INPUT_LIMITS.snsId)
  return stripped ? `@${stripped}` : ''
}

/**
 * 出場回数ラベルを算出
 * - pastAppearances === 0: 初出場なのでどちらのモードでも "初"
 * - countMode === 'past': 過去実績の回数をそのまま表示（例: 3 → "3"）
 * - countMode === 'plusOne': 今回出場として+1回（例: 3 → "4"）
 */
export function formatAppearanceCount(
  pastAppearances: number,
  countMode: CountMode
): string {
  const safePast = Math.max(0, Math.floor(Number.isFinite(pastAppearances) ? pastAppearances : 0))
  if (safePast === 0) return '初'
  const displayed = countMode === 'plusOne' ? safePast + 1 : safePast
  return String(displayed)
}

/**
 * 並び替えモードに応じてエントリーをソート
 */
export function sortEntries(
  entries: SelectedEntry[],
  sortMode: SortMode
): SelectedEntry[] {
  const list = [...entries]
  if (sortMode === 'order') {
    return list.sort((a, b) => a.addedOrder - b.addedOrder)
  }
  if (sortMode === 'appearances') {
    return list.sort((a, b) => {
      if (b.pastAppearances !== a.pastAppearances) {
        return b.pastAppearances - a.pastAppearances
      }
      return normalizeForSort(a.artistKana, a.artistName).localeCompare(
        normalizeForSort(b.artistKana, b.artistName),
        'ja'
      )
    })
  }
  // 五十音順
  return list.sort((a, b) =>
    normalizeForSort(a.artistKana, a.artistName).localeCompare(
      normalizeForSort(b.artistKana, b.artistName),
      'ja'
    )
  )
}

/**
 * ポスターヘッダーの注記文言（並び順連動）
 */
export function getSortNoteLabel(sortMode: SortMode): string {
  switch (sortMode) {
    case 'kana':
      return '※五十音順。()内は出場回数'
    case 'appearances':
      return '※出場回数順。()内は出場回数'
    case 'order':
      return '※登録順。()内は出場回数'
  }
}

/**
 * 現在の年月（例: "2026年12月"）を返す
 */
export function getCurrentYearMonthJa(): string {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月`
}

/**
 * X（Twitter）シェア用のテキスト生成
 */
export function buildXShareText(
  red: SelectedEntry[],
  white: SelectedEntry[],
  special: SelectedEntry[],
  settings: PosterSettings
): string {
  const title = sanitizeText(settings.title, INPUT_LIMITS.title) || '第77回 NHK紅白歌合戦'
  const sortedRed = sortEntries(red, settings.sortMode)
  const sortedWhite = sortEntries(white, settings.sortMode)
  const sortedSpecial = sortEntries(special, settings.sortMode)

  const pickRed = sortedRed.slice(0, 3).map((e) => e.artistName).join('、')
  const pickWhite = sortedWhite.slice(0, 3).map((e) => e.artistName).join('、')

  const lines: string[] = [
    `「${title}」出場歌手リストを作成しました！`,
    `紅組 ${sortedRed.length}/${TEAM_LIMITS.red}組・白組 ${sortedWhite.length}/${TEAM_LIMITS.white}組` +
      (sortedSpecial.length > 0 ? `・特別企画 ${sortedSpecial.length}/${TEAM_LIMITS.special}組` : ''),
  ]

  if (pickRed) {
    lines.push(`🔴 紅組：${pickRed}${sortedRed.length > 3 ? ' ほか' : ''}`)
  }
  if (pickWhite) {
    lines.push(`⚪ 白組：${pickWhite}${sortedWhite.length > 3 ? ' ほか' : ''}`)
  }
  lines.push('')
  lines.push(SHARE_HASHTAGS)

  return lines.join('\n')
}

/**
 * スレッド投稿・Bluesky等向けの全リストテキストコピー用文字列生成
 */
export function buildCopyListText(
  red: SelectedEntry[],
  white: SelectedEntry[],
  special: SelectedEntry[],
  settings: PosterSettings
): string {
  const sortedRed = sortEntries(red, settings.sortMode)
  const sortedWhite = sortEntries(white, settings.sortMode)
  const sortedSpecial = sortEntries(special, settings.sortMode)

  const formatEntry = (entry: SelectedEntry) => {
    const count = formatAppearanceCount(entry.pastAppearances, settings.countMode)
    const base = `・${entry.artistName}（${count}）`
    if (!settings.showSongs || !entry.songTitle) return base
    const cover = entry.coverOriginalArtist
      ? `（原曲：${entry.coverOriginalArtist}）`
      : ''
    return `${base} / ${entry.songTitle}${cover}`
  }

  const sections: string[] = [
    `【${sanitizeText(settings.title, INPUT_LIMITS.title) || '第77回 NHK紅白歌合戦'} 出場歌手一覧】`,
    getSortNoteLabel(settings.sortMode),
    '',
    `■ 紅組（${sortedRed.length}/${TEAM_LIMITS.red}組）`,
    ...(sortedRed.length > 0 ? sortedRed.map(formatEntry) : ['（未選択）']),
    '',
    `■ 白組（${sortedWhite.length}/${TEAM_LIMITS.white}組）`,
    ...(sortedWhite.length > 0 ? sortedWhite.map(formatEntry) : ['（未選択）']),
  ]

  if (sortedSpecial.length > 0) {
    sections.push(
      '',
      `■ 特別企画（${sortedSpecial.length}/${TEAM_LIMITS.special}組）`,
      ...sortedSpecial.map(formatEntry)
    )
  }

  const author = sanitizeText(settings.authorName, INPUT_LIMITS.authorName)
  const sns = formatSnsId(settings.snsId)
  if (author || sns) {
    const credit = [author, sns ? `(${sns})` : ''].filter(Boolean).join(' ')
    sections.push('', `制作：${credit} / ${settings.createdYearMonth}制作`)
  }
  sections.push(SHARE_HASHTAGS)

  return sections.join('\n')
}
